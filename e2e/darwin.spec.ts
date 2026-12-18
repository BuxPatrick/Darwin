import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const browserErrors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  browserErrors.set(page, errors);
  page.on("pageerror", (error) => errors.push(error.message));
});
test.afterEach(async ({ page }) => {
  expect(browserErrors.get(page)).toEqual([]);
});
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
    page.getByRole("heading", { name: /Welcome back, Patrick/ }),
  ).toBeVisible();
}

test("sign-in screen offers signup and recovery", async ({ page }) => {
  await firebase(page);
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Welcome to Darwin" }),
  ).toBeVisible();
  if (process.env.DARWIN_SCREENSHOT_DIR)
    await page.screenshot({
      path: `${process.env.DARWIN_SCREENSHOT_DIR}/darwin-education-signin.png`,
      fullPage: true,
    });
  await page
    .getByRole("button", { name: "Create an account", exact: true })
    .click();
  await expect(page.getByLabel("Your name")).toBeVisible();
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page
    .getByRole("button", { name: "Forgot password?", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Reset your password" }),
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
      path: `${process.env.DARWIN_SCREENSHOT_DIR}/darwin-education-dashboard-desktop.png`,
      fullPage: true,
    });
  await page.getByRole("button", { name: "AI tutor", exact: true }).click();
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
  await page.getByRole("button", { name: "AI tutor", exact: true }).click();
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
  await page.getByRole("button", { name: "AI tutor", exact: true }).click();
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
  await page.getByRole("button", { name: "AI tutor", exact: true }).click();
  await page.getByRole("button", { name: "Ask by voice", exact: true }).click();
  await expect(page.getByLabel("Your question", { exact: true })).toHaveValue(
    "How does gravity work?",
  );
  await page.getByRole("button", { name: "Ask Darwin", exact: true }).click();
  await expect(
    page.getByText("Gravity pulls objects together.", { exact: true }),
  ).toBeVisible();
});

test("mobile dashboard, profile, topic starters, and new questions work", async ({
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
      path: `${process.env.DARWIN_SCREENSHOT_DIR}/darwin-education-dashboard-mobile.png`,
      fullPage: true,
    });
  await page.getByRole("button", { name: "AI tutor", exact: true }).click();
  await page
    .getByRole("button", { name: "Learning profile", exact: true })
    .click();
  await expect(page.getByLabel("Where are you starting?")).toBeVisible();
  await page
    .getByRole("button", { name: "Learning profile", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Explore how the world works", exact: true })
    .click();
  await expect(page.getByLabel("Your question", { exact: true })).toHaveValue(
    "How does gravity work?",
  );
  await page.getByRole("button", { name: "New question", exact: true }).click();
  await expect(page.getByLabel("Your question", { exact: true })).toHaveValue(
    "",
  );
});

test("subject navigation and lesson search show real catalog results", async ({
  page,
}) => {
  await signIn(page);
  await page
    .getByRole("button", { name: /^Mathematics 2 starter lessons/ })
    .click();
  await expect(page.locator(".lesson-card")).toHaveCount(2);
  await expect(
    page.getByRole("button", {
      name: "Making sense of functions",
      exact: true,
    }),
  ).toBeVisible();
  await page.getByLabel("Search lessons", { exact: true }).fill("atom");
  await expect(page.locator(".lesson-card")).toHaveCount(1);
  await expect(
    page.getByRole("button", { name: "Inside an atom", exact: true }),
  ).toBeVisible();
  await page
    .getByLabel("Search lessons", { exact: true })
    .fill("unmatched search");
  await expect(
    page.getByRole("heading", { name: "No lessons found" }),
  ).toBeVisible();
  await page.getByLabel("Search lessons", { exact: true }).fill("");
  await expect(page.locator(".lesson-card")).toHaveCount(8);
});

test("saved lessons persist and progress is earned by a correct practice answer", async ({
  page,
}) => {
  await signIn(page);
  await page.getByRole("button", { name: "Subjects", exact: true }).click();
  await page
    .getByRole("button", {
      name: "Save Your first programming variables",
      exact: true,
    })
    .click();
  await page.getByRole("button", { name: /^My learning/ }).click();
  await expect(
    page.getByRole("button", {
      name: "Your first programming variables",
      exact: true,
    }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: /Welcome back/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: /^My learning/ }).click();
  await page
    .getByRole("button", {
      name: "Your first programming variables",
      exact: true,
    })
    .click();
  await page.getByLabel("3", { exact: true }).check();
  await page.getByRole("button", { name: "Check answer", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Not quite");
  await page.getByLabel("6", { exact: true }).check();
  await page.getByRole("button", { name: "Check answer", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Lesson completed");
  if (process.env.DARWIN_SCREENSHOT_DIR)
    await page.screenshot({
      path: `${process.env.DARWIN_SCREENSHOT_DIR}/darwin-education-lesson.png`,
      fullPage: true,
    });
  await page.getByRole("button", { name: "Dashboard", exact: true }).click();
  await expect(
    page.getByText("You’ve completed 1 lesson. Keep building on it.", {
      exact: true,
    }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: /^My learning/ }).click();
  await page.getByRole("tab", { name: /Completed/ }).click();
  await expect(
    page.getByRole("button", {
      name: "Your first programming variables",
      exact: true,
    }),
  ).toBeVisible();
  await page.getByRole("tab", { name: /Saved lessons/ }).click();
  await page
    .getByRole("button", {
      name: "Unsave Your first programming variables",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("heading", { name: "Make room for your next idea" }),
  ).toBeVisible();
});

test("a lesson can be taken into the tutor without using quota automatically", async ({
  page,
}) => {
  let calls = 0;
  await page.route("**/api/explain", (route) => {
    calls++;
    return route.fulfill({
      json: {
        answer: "A function maps inputs to outputs.",
        remaining: 19,
        source: "gemini",
      },
    });
  });
  await signIn(page);
  await page
    .getByRole("button", { name: "Making sense of functions", exact: true })
    .click();
  await page.getByRole("button", { name: "Ask Darwin", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Your personal AI tutor" }),
  ).toBeVisible();
  await expect(page.getByLabel("Your question", { exact: true })).toHaveValue(
    /making sense of functions/,
  );
  expect(calls).toBe(0);
  await page.getByRole("button", { name: "Ask Darwin", exact: true }).click();
  await expect(
    page.getByText("A function maps inputs to outputs.", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Dashboard", exact: true }).click();
  await page.getByRole("button", { name: "AI tutor", exact: true }).click();
  await expect(
    page.getByText("A function maps inputs to outputs.", { exact: true }),
  ).toBeVisible();
  expect(calls).toBe(1);
  if (process.env.DARWIN_SCREENSHOT_DIR)
    await page.screenshot({
      path: `${process.env.DARWIN_SCREENSHOT_DIR}/darwin-education-tutor.png`,
      fullPage: true,
    });
});

for (const width of [320, 768, 1024, 1440])
  test(`education pages fit a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 980 });
    await signIn(page);
    const noOverflow = async () =>
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBeTruthy();
    await noOverflow();
    await page.getByRole("button", { name: "Subjects", exact: true }).click();
    await noOverflow();
    await page
      .getByRole("button", {
        name: "Your first programming variables",
        exact: true,
      })
      .click();
    await noOverflow();
    await page.getByRole("button", { name: "AI tutor", exact: true }).click();
    await noOverflow();
  });

test("the education interface passes WCAG accessibility checks", async ({
  page,
}) => {
  const violations: unknown[] = [];
  const check = async () => {
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    violations.push(
      ...result.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => ({
          target: n.target,
          summary: n.failureSummary,
        })),
      })),
    );
  };
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Welcome to Darwin" }),
  ).toBeVisible();
  await check();
  await signIn(page);
  await check();
  await page.getByRole("button", { name: "Subjects", exact: true }).click();
  await check();
  await page
    .getByRole("button", { name: "Making sense of functions", exact: true })
    .click();
  await check();
  await page.getByRole("button", { name: "AI tutor", exact: true }).click();
  await check();
  await page.getByRole("button", { name: /^My learning/ }).click();
  await check();
  await page.getByRole("tab", { name: /Saved lessons/ }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: /Completed/ })).toBeFocused();
  await expect(
    page.getByRole("heading", { name: "Your first milestone is ahead" }),
  ).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "AI tutor", exact: true }).click();
  await page
    .getByRole("button", { name: "Learning profile", exact: true })
    .click();
  await check();
  expect(violations).toEqual([]);
});
