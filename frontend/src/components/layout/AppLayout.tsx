
import { useEffect, useState, type ReactNode } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

interface AppLayoutProps {
  children: ReactNode;
  activePath?: string;
}

export default function AppLayout({
  children,
}: AppLayoutProps) {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const savedTheme = localStorage.getItem("vitalens-theme");
    return savedTheme === "light" ? "light" : "dark";
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("vitalens-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  };

  return (
    <div className={`app-shell ${theme}`}>
      <Sidebar />

      <div className="app-main">
        <Topbar theme={theme} toggleTheme={toggleTheme} />

        <main className="app-content">
          {children}
        </main>
      </div>
    </div>
  );
}
