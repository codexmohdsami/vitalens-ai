import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, HeartPulse, ChevronDown, ChevronRight,
  History, FileText, Settings, BrainCircuit, Heart, Droplet, Eye,
  Activity
} from "lucide-react";
import { useState } from "react";

export default function Sidebar() {
  const [predictionsOpen, setPredictionsOpen] = useState(true);

  return (
    <aside className="vl-sidebar">
      {/* Logo */}
      <div className="vl-sidebar-brand">
        <div className="vl-sidebar-logo">
          <HeartPulse size={22} />
        </div>
        <div>
          <h2>VitaLens <span>AI</span></h2>
          <p>AI Health Intelligence</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="vl-sidebar-nav">
        <NavLink to="/" end className={({ isActive }) => `vl-nav-item ${isActive ? "active" : ""}`}>
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/health-assessment" className={({ isActive }) => `vl-nav-item ${isActive ? "active" : ""}`}>
          <HeartPulse size={18} />
          <span>Health Assessment</span>
        </NavLink>

        {/* Predictions dropdown */}
        <button
          className="vl-nav-item vl-nav-dropdown"
          onClick={() => setPredictionsOpen((v) => !v)}
        >
          <BrainCircuit size={18} />
          <span>Predictions</span>
          {predictionsOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
        </button>

        {predictionsOpen && (
          <div className="vl-nav-sub">
            <NavLink to="/heart-prediction" className={({ isActive }) => `vl-nav-subitem ${isActive ? "active" : ""}`}>
              <Heart size={15} />
              <span>Heart Disease</span>
            </NavLink>
            <NavLink to="/diabetes-prediction" className={({ isActive }) => `vl-nav-subitem ${isActive ? "active" : ""}`}>
              <Droplet size={15} />
              <span>Diabetes</span>
            </NavLink>
            <NavLink to="/retinopathy" className={({ isActive }) => `vl-nav-subitem ${isActive ? "active" : ""}`}>
              <Eye size={15} />
              <span>Retinopathy</span>
            </NavLink>
          </div>
        )}

        <NavLink to="/records" className={({ isActive }) => `vl-nav-item ${isActive ? "active" : ""}`}>
          <History size={18} />
          <span>History</span>
        </NavLink>

        <NavLink to="/insights" className={({ isActive }) => `vl-nav-item ${isActive ? "active" : ""}`}>
          <FileText size={18} />
          <span>Reports</span>
        </NavLink>

        <NavLink to="/settings" className={({ isActive }) => `vl-nav-item ${isActive ? "active" : ""}`}>
          <Settings size={18} />
          <span>Settings</span>
        </NavLink>
      </nav>

      {/* Bottom AI Card */}
      <div className="vl-sidebar-ai-card">
        <div className="vl-sidebar-ai-icon">
          <BrainCircuit size={22} />
        </div>
        <strong>AI Health Analysis</strong>
        <p>Multi-disease prediction powered by ML & DL</p>
      </div>
    </aside>
  );
}