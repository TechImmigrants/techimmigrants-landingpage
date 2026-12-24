import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { reloadOnce } from "./lib/reloadOnce";

// A tab opened before a deploy can ask for a script that is gone.
// `import.meta.url` changes with every build, so each build gets one reload.
window.addEventListener("vite:preloadError", () => {
  reloadOnce(import.meta.url, () => window.sessionStorage, () => window.location.reload());
});

createRoot(document.getElementById("root")!).render(<App />);
