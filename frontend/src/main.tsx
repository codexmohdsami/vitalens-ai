
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { AuthProvider } from "./context/AuthContext";
import "./index.css";

// Restore saved theme before React renders
const savedTheme = localStorage.getItem("vitalens-theme");

document.documentElement.classList.toggle(
  "dark",
  savedTheme !== "light"
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>
);
