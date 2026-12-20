
import { useEffect, useState } from "react";
import { Settings as SettingsIcon, User, Bell, Shield, LogOut, Sun, Moon } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Settings() {
  const { user, logout } = useAuth();

  const [theme, setTheme] = useState(
    localStorage.getItem("vitalens-theme") || "light"
  );

  const [emailNotifications, setEmailNotifications] = useState(
    localStorage.getItem("vitalens-email-notifications") !== "false"
  );

  const [appNotifications, setAppNotifications] = useState(
    localStorage.getItem("vitalens-app-notifications") !== "false"
  );

 
useEffect(() => {
  document.documentElement.classList.toggle(
    "dark",
    theme === "dark"
  );

  localStorage.setItem("vitalens-theme", theme);

  window.dispatchEvent(
    new Event("vitalens-theme-change")
  );
}, [theme]);


 
return (
  <div className="settings-page">

    <div className="settings-heading">
      <div>
        <span className="settings-eyebrow">PREFERENCES & ACCOUNT</span>
        <h1>Settings</h1>
        <p>Personalize your VitaLens experience.</p>
      </div>
      <div className="settings-heading-icon">
        <SettingsIcon size={23} />
      </div>
    </div>

    <div className="settings-layout">

      {/* LEFT COLUMN */}
      <div className="settings-column">

        <div className="settings-panel profile-panel">
          <div className="settings-panel-title">
            <User size={19} />
            <h2>Profile Information</h2>
          </div>

          <div className="profile-avatar">
            {(user?.full_name || "U").charAt(0).toUpperCase()}
          </div>

          <h3>{user?.full_name || "User"}</h3>
          <p className="profile-email">
            {user?.email || "Not available"}
          </p>

          <div className="settings-info-row">
            <span>Account ID</span>
            <strong>{user?.id || "Not available"}</strong>
          </div>
          <p className="settings-note">
            Your account details are managed through your existing account.
          </p>
        </div>

        <div className="settings-panel">
          <div className="settings-panel-title">
            <Shield size={19} />
            <h2>Security & Privacy</h2>
          </div>

          <div className="settings-info-row">
            <span>Authentication</span>
            <strong>Active session</strong>
          </div>

          <div className="settings-info-row">
            <span>Password</span>
            <strong>Protected</strong>
          </div>

          <p className="settings-note">
            Password management is not available yet.
          </p>
        </div>

      </div>

      {/* RIGHT COLUMN */}
      <div className="settings-column">

        <div className="settings-panel">
          <div className="settings-panel-title">
            <Sun size={19} />
            <h2>Appearance</h2>
          </div>

          <p className="settings-description">
            Choose your preferred interface theme.
          </p>

          <div className="theme-options">

            <button
              className={`theme-option ${theme === "light" ? "active" : ""}`}
              onClick={() => setTheme("light")}
            >
              <Sun size={21} />
              <span>Light</span>
              {theme === "light" && <span className="theme-check">✓</span>}
            </button>

            <button
              className={`theme-option ${theme === "dark" ? "active" : ""}`}
              onClick={() => setTheme("dark")}
            >
              <Moon size={21} />
              <span>Dark</span>
              {theme === "dark" && <span className="theme-check">✓</span>}
            </button>

          </div>
        </div>

        <div className="settings-panel">
          <div className="settings-panel-title">
            <Bell size={19} />
            <h2>Notifications</h2>
          </div>

          <p className="settings-description">
            Manage your notification preferences.
          </p>

          <label className="settings-toggle-row">
            <div>
              <strong>Email Notifications</strong>
              <span>Receive email updates preference</span>
            </div>
            <input
              type="checkbox"
              checked={emailNotifications}
              onChange={(e) => {
                setEmailNotifications(e.target.checked);
                localStorage.setItem(
                  "vitalens-email-notifications",
                  String(e.target.checked)
                );
              }}
            />
          </label>

          <label className="settings-toggle-row">
            <div>
              <strong>In-App Notifications</strong>
              <span>Show in-app notification preference</span>
            </div>
            <input
              type="checkbox"
              checked={appNotifications}
              onChange={(e) => {
                setAppNotifications(e.target.checked);
                localStorage.setItem(
                  "vitalens-app-notifications",
                  String(e.target.checked)
                );
              }}
            />
          </label>

          <p className="settings-note">
            These preferences are stored locally. Actual notifications
            require backend integration.
          </p>
        </div>

      </div>
    </div>

    {/* ACCOUNT ACTIONS */}
    <div className="settings-panel settings-logout-panel">
      <div>
        <h2>Account Actions</h2>
        <p>Sign out of your VitaLens account.</p>
      </div>

      <button className="settings-logout-btn" onClick={logout}>
        <LogOut size={17} />
        Logout
      </button>
    </div>

  </div>
  );
}