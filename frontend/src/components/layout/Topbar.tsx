
import { useState } from "react";
import { Search, Sun, Moon, Bell, ChevronDown, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

interface TopbarProps {
  theme: "dark" | "light";
  toggleTheme: () => void;
}

export default function Topbar({ theme, toggleTheme }: TopbarProps) {
  const { user, logout } = useAuth();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="topbar vl-topbar">
      <label className="topbar-search vl-search">
        <Search size={18} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search features, records, or assessments..."
          aria-label="Search features and records"
        />
        <kbd>Ctrl + K</kbd>
      </label>

      <div className="topbar-actions vl-top-actions">
        <button
          className="icon-button vl-theme-button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          title="Toggle light and dark mode"
        >
          {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        <button
          className="icon-button notification-button"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={19} />
          <span className="notification-dot" />
        </button>

        <div className="profile-divider" />

        <div className="vl-profile-wrap">
          <button
            className="profile-button vl-profile"
            onClick={() => setMenuOpen((value) => !value)}
            aria-expanded={menuOpen}
          >
            <span className="profile-avatar">
              {user?.full_name?.charAt(0)?.toUpperCase() || "U"}
            </span>

            <span className="profile-info">
              <strong>{user?.full_name || "Patient"}</strong>
              <small>{user?.email || "Patient account"}</small>
            </span>

            <ChevronDown size={16} />
          </button>

          {menuOpen && (
            <div className="vl-profile-menu">
              <span>{user?.email}</span>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  logout();
                }}
              >
                <LogOut size={15} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
