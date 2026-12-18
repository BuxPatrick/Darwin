import { lazy, Suspense } from "react";
import { useIdentity } from "./auth";
import { AuthPage } from "./components/AuthPage";
import { Brand } from "./components/Icon";
const Platform = lazy(() =>
  import("./Platform").then((m) => ({ default: m.Platform })),
);
import "./styles.css";
export default function App() {
  const { user, loading } = useIdentity();
  if (loading)
    return (
      <div className="loading-page" role="status">
        <Brand />
        <p>Getting your classroom ready…</p>
      </div>
    );
  return user ? (
    <Suspense
      fallback={
        <div className="loading-page" role="status">
          <Brand />
          <p>Getting your classroom ready…</p>
        </div>
      }
    >
      <Platform key={user.uid} user={user} />
    </Suspense>
  ) : (
    <AuthPage />
  );
}
