import { test, expect, type Page } from "@playwright/test";
const token =
  [
    { alg: "RS256", typ: "JWT" },
    {
      sub: "learner-1",
      user_id: "learner-1",
      aud: "darwin-test",
      iss: "https://securetoken.google.com/darwin-test",
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
      firebase: { sign_in_provider: "password" },
    },
  ]
    .map((x) => Buffer.from(JSON.stringify(x)).toString("base64url"))
    .join(".") + ".fixture";
async function firebase(page: Page) {
  await page.route("https://identitytoolkit.googleapis.com/**", (route) => {
    if (route.request().url().includes("accounts:lookup"))
      return route.fulfill({
        json: {
          users: [
            {
              localId: "learner-1",
              email: "patrick@example.com",
              displayName: "Patrick",
              emailVerified: true,
            },
          ],
        },
      });
    return route.fulfill({
      json: {
        localId: "learner-1",
        email: "patrick@example.com",
        displayName: "Patrick",
        idToken: token,
        refreshToken: "fixture-refresh",
        expiresIn: "3600",
        registered: true,
      },
    });
  });
  await page.route("https://securetoken.googleapis.com/**", (route) =>
    route.fulfill({
      json: {
        id_token: token,
        refresh_token: "fixture-refresh",
        expires_in: "3600",
        user_id: "learner-1",
        project_id: "darwin-test",
      },
    }),
  );
}
async function signIn(page: Page) {
  await firebase(page);
  await page.goto("/");
  await page.getByLabel("Email", { exact: true }).fill("patrick@example.com");
  await page
    .getByLabel("Password", { exact: true })
    .fill("a lengthy test password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: /something click/ }),
  ).toBeVisible();
}

test("sign-in screen offers signup and recovery", async ({ page }) => {
  await firebase(page);
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Welcome to Darwin" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Create an account", exact: true })
    .click();
  await expect(page.getByLabel("Your name")).toBeVisible();
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page
    .getByRole("button", { name: "Forgot password?", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Find your way back" }),
  ).toBeVisible();
});

test("learner settings and history reach the protected API", async ({
  page,
}) => {
  let calls = 0;
  await page.route("http://127.0.0.1:5174/api/explain", async (route) => {
    const body = route.request().postDataJSON();
    expect(route.request().headers().authorization).toBe(`Bearer ${token}`);
    expect(body.profile).toEqual({
      level: "intermediate",
      style: "steps",
      interest: "football",
    });
    if (calls === 1) expect(body.history).toHaveLength(2);
    calls++;
    return route.fulfill({
      json: {
        answer:
          "## A new connection\n\nA derivative tells us how quickly something changes.\n\nWhat happens when the speed increases?",
        remaining: 20 - calls,
        source: "gemini",
      },
    });
  });
  await signIn(page);
  if (process.env.DARWIN_SCREENSHOT_DIR)
    await page.screenshot({
      path: `${process.env.DARWIN_SCREENSHOT_DIR}/darwin-workspace-desktop.png`,
      fullPage: true,
    });
  await page.getByLabel("Where are you starting?").selectOption("intermediate");
  await page.getByLabel(/Step by step/).check();
  await page.getByLabel("Something you’re into").fill("football");
  await page
    .getByLabel("Your question", { exact: true })
    .fill("What is a derivative?");
  await page.getByRole("button", { name: "Ask Darwin", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "A new connection" }),
  ).toBeVisible();
  await page
    .getByLabel("Your question", { exact: true })
    .fill("Give me an example.");
  await page.getByRole("button", { name: "Ask Darwin", exact: true }).click();
  await expect(page.locator(".message.assistant")).toHaveCount(2);
});

test("provider errors preserve the question for retry", async ({ page }) => {
  await page.route("http://127.0.0.1:5174/api/explain", (route) =>
    route.fulfill({
      status: 503,
      json: {
        error: { code: "AI_UNAVAILABLE", message: "Please try again shortly." },
      },
    }),
  );
  await signIn(page);
  await page
    .getByLabel("Your question", { exact: true })
    .fill("Why is the sky blue?");
  await page.getByRole("button", { name: "Ask Darwin", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Please try again shortly",
  );
  await expect(page.getByLabel("Your question", { exact: true })).toHaveValue(
    "Why is the sky blue?",
  );
  await expect(
    page.getByRole("button", { name: "Ask Darwin", exact: true }),
  ).toBeEnabled();
});

test("untrusted model HTML and script links do not execute", async ({
  page,
}) => {
  await page.route("http://127.0.0.1:5174/api/explain", (route) =>
    route.fulfill({
      json: {
        answer:
          "<script>window.darwinInjected = true</script>\n\n[Click me](javascript:alert(1))\n\nA safe paragraph.",
        remaining: 19,
        source: "gemini",
      },
    }),
  );
  await signIn(page);
  await page
    .getByLabel("Your question", { exact: true })
    .fill("Explain something.");
  await page.getByRole("button", { name: "Ask Darwin", exact: true }).click();
  await expect(
    page.getByText("A safe paragraph.", { exact: true }),
  ).toBeVisible();
  expect(await page.evaluate(() => "darwinInjected" in window)).toBeFalsy();
  expect(await page.locator(".message.assistant script").count()).toBe(0);
  expect(
    await page.locator(".message.assistant a").getAttribute("href"),
  ).not.toContain("javascript:");
});

test("voice transcript goes through the same API and retains voice mode", async ({
  page,
}) => {
  await page.addInitScript(() => {
    class FakeRecognition {
      onresult: ((e: unknown) => void) | null = null;
      onend: (() => void) | null = null;
      start() {
        setTimeout(() => {
          this.onresult?.({
            results: [[{ transcript: "How does gravity work?" }]],
          });
          this.onend?.();
        }, 0);
      }
      stop() {
        this.onend?.();
      }
      abort() {}
    }
    Object.defineProperty(window, "SpeechRecognition", {
      value: FakeRecognition,
    });
  });
  await page.route("http://127.0.0.1:5174/api/explain", (route) => {
    expect(route.request().postDataJSON().mode).toBe("voice");
    return route.fulfill({
      json: {
        answer: "Gravity pulls objects together.",
        remaining: 19,
        source: "gemini",
      },
    });
  });
  await signIn(page);
  await page.getByRole("button", { name: "Ask by voice", exact: true }).click();
  await expect(page.getByLabel("Your question", { exact: true })).toHaveValue(
    "How does gravity work?",
  );
  await page.getByRole("button", { name: "Ask Darwin", exact: true }).click();
  await expect(
    page.getByText("Gravity pulls objects together.", { exact: true }),
  ).toBeVisible();
});

test("mobile layout, topic starters, and new thread controls work", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signIn(page);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  if (process.env.DARWIN_SCREENSHOT_DIR)
    await page.screenshot({
      path: `${process.env.DARWIN_SCREENSHOT_DIR}/darwin-workspace-mobile.png`,
      fullPage: true,
    });
  await page
    .getByRole("button", { name: "Learning profile", exact: true })
    .click();
  await expect(page.getByLabel("Where are you starting?")).toBeVisible();
  await page
    .getByRole("button", { name: "Learning profile", exact: true })
    .click();
  await page
    .getByRole("button", { name: /The science of everyday things/ })
    .click();
  await expect(page.getByLabel("Your question", { exact: true })).toHaveValue(
    "Why does the sky change color at sunset?",
  );
  await page.getByRole("button", { name: /A new question/ }).click();
  await expect(page.getByLabel("Your question", { exact: true })).toHaveValue(
    "",
  );
});
