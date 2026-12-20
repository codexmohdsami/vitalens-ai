import { useEffect, useMemo, useState } from "react";
import {
  Activity, HeartPulse, Droplet, Eye, ArrowRight, BrainCircuit,
  Stethoscope, ShieldCheck, Search, Bell, Settings, UploadCloud,
  Lock, Palette, BellRing, User, Check, ArrowLeft, CheckCircle2,
  AlertCircle, ClipboardList, Heart, RefreshCw
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { apiRequest } from "../../services/api";
import "./Overview.css";

interface WellnessScore {
  score?: number | null;
  coverage?: number;
  interpretation?: string;
}

interface HealthData {
  age?: number;
  bmi?: number;
  bmi_category?: string;
  heart_rate?: number | null;
  systolic_bp?: number | null;
  diastolic_bp?: number | null;
  wellness_score?: WellnessScore;
}

interface Assessment {
  id: string;
  health_data: HealthData;
  created_at: string;
}

interface AssessmentHistoryResponse {
  total: number;
  assessments: Assessment[];
}

interface PredictionRow {
  id: string;
  model: string;
  result: string;
  probability: string;
  date: string;
  statusTone: "danger" | "success";
}

interface DashboardStats {
  predictions_done?: number;
  at_risk?: number;
  healthy?: number;
  total_assessments?: number;
}

export default function Overview() {
  const { user } = useAuth();

  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [themeMode, setThemeMode] = useState<"light" | "dark" | "system">("dark");
  const [activeAccent, setActiveAccent] = useState("#06b6d4");
  const [selectedStep, setSelectedStep] = useState(3);
  const [smoke, setSmoke] = useState<"yes" | "no">("no");
  const [alcohol, setAlcohol] = useState<"yes" | "no">("no");
  const [physicalActivity, setPhysicalActivity] = useState<"yes" | "no">("yes");

  const [predictionRows, setPredictionRows] = useState<PredictionRow[]>([]);
  const [stats, setStats] = useState({
    predictionsDone: 0,
    atRisk: 0,
    healthy: 0,
  });

  // Apply theme to document
  useEffect(() => {
    const root = document.documentElement;
    if (themeMode === "system") {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      root.setAttribute("data-theme", prefersDark ? "dark" : "light");
    } else {
      root.setAttribute("data-theme", themeMode);
    }
  }, [themeMode]);

  useEffect(() => {
    let active = true;

    const fetchAll = async () => {
      setLoading(true);
      setError(false);

      try {
        // 1. Health assessments
        const hist = await apiRequest<AssessmentHistoryResponse>(
          "/health-assessments/history?page=1&page_size=50"
        );
        if (!active) return;
        setAssessments(hist.assessments ?? []);
        setTotal(hist.total ?? hist.assessments?.length ?? 0);

        // 2. Predictions history (fallback if endpoint missing)
        try {
          const predRes = await apiRequest<any>("/predictions/history?limit=4");
          const rows: PredictionRow[] = (predRes.items ?? predRes.predictions ?? []).map(
            (p: any, i: number) => ({
              id: p.id ?? `P-${1028 - i}`,
              model: p.model ?? p.type ?? "Diabetes",
              result: p.result ?? (p.risk === "high" ? "At Risk" : "Healthy"),
              probability:
                p.probability != null ? `${p.probability}%` : "—",
              date: p.created_at
                ? new Date(p.created_at).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "—",
              statusTone:
                p.risk === "high" || p.result === "At Risk"
                  ? "danger"
                  : "success",
            })
          );
          if (active) setPredictionRows(rows);
        } catch {
          if (active) {
            setPredictionRows([
              { id: "P-1028", model: "Diabetes", result: "At Risk", probability: "78.4%", date: "19 Dec 2026, 10:24 AM", statusTone: "danger" },
              { id: "P-1027", model: "Retinopathy", result: "No Retinopathy", probability: "12.6%", date: "18 Dec 2026, 04:11 PM", statusTone: "success" },
              { id: "P-1026", model: "Heart Disease", result: "At Risk", probability: "67.9%", date: "17 Dec 2026, 11:07 AM", statusTone: "danger" },
              { id: "P-1025", model: "Diabetes", result: "Healthy", probability: "18.2%", date: "16 Dec 2026, 09:35 AM", statusTone: "success" },
            ]);
          }
        }

        // 3. Dashboard stats (fallback if endpoint missing)
        try {
          const statsRes = await apiRequest<DashboardStats>("/dashboard/stats");
          if (active) {
            setStats({
              predictionsDone: statsRes.predictions_done ?? 0,
              atRisk: statsRes.at_risk ?? 0,
              healthy: statsRes.healthy ?? 0,
            });
          }
        } catch {
          if (active) {
            setStats({ predictionsDone: 28, atRisk: 4, healthy: 24 });
          }
        }
      } catch (err) {
        console.error("Overview fetch error:", err);
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchAll();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const firstName =
    user?.full_name?.trim().split(/\s+/)[0] || "Mohd Sami";

  const assessmentSteps = useMemo(
    () => [
      { id: 1, label: "Basic Information", completed: true },
      { id: 2, label: "Physical Measurements", completed: true },
      { id: 3, label: "Lifestyle & Habits", completed: false },
      { id: 4, label: "Medical History", completed: false },
      { id: 5, label: "Review & Submit", completed: false },
    ],
    []
  );

  return (
    <div className="vl-dashboard-wrapper" data-theme={themeMode}>
      {/* TOP BAR */}
      <header className="vl-topbar">
        <div className="vl-topbar-left">
          <div className="vl-greeting">
            <h3>Good Evening, {firstName} 👋</h3>
            <p>Welcome back to VitaLens AI – Your AI-powered Health Assistant</p>
          </div>
        </div>

        <div className="vl-topbar-right">
          <div className="vl-search-box">
            <Search size={16} />
            <input type="text" placeholder="Search anything..." />
            <kbd>Ctrl + K</kbd>
          </div>

          <button
            className="vl-icon-btn"
            onClick={() => setRefreshKey((v) => v + 1)}
            title="Refresh"
          >
            <RefreshCw size={18} />
          </button>

          <button className="vl-icon-btn" title="Notifications">
            <Bell size={18} />
            <span className="vl-badge-dot" />
          </button>

          <div className="vl-user-avatar">
            <User size={18} />
          </div>
        </div>
      </header>

      {/* TOP 4-COLUMN GRID */}
      <section className="vl-top-grid">
        {/* HERO COLUMN */}
        <div className="vl-hero-column">
          <div className="vl-hero-banner">
            <div className="vl-hero-left">
              <h1>
                VitaLens <span>AI</span>
              </h1>
              <p className="vl-hero-sub">
                Multi-Disease Health Prediction Platform
              </p>

              <div className="vl-pill-buttons">
                <Link to="/heart-prediction" className="vl-pill-btn">
                  <Heart size={16} /> Heart
                </Link>
                <Link to="/diabetes-prediction" className="vl-pill-btn">
                  <Droplet size={16} /> Diabetes
                </Link>
                <Link to="/retinopathy" className="vl-pill-btn">
                  <Eye size={16} /> Retina
                </Link>
              </div>

              <div className="vl-hero-cta-row">
                <Link to="/health-assessment" className="vl-cta-primary">
                  Start Health Assessment <ArrowRight size={16} />
                </Link>
                <Link to="/insights" className="vl-cta-outline">
                  Learn How It Works <AlertCircle size={15} />
                </Link>
              </div>
            </div>

            <div className="vl-hero-body-visual">
              <div className="vl-body-glow">
                <HeartPulse size={88} strokeWidth={1.2} />
              </div>
            </div>

            <div className="vl-ai-diag-card">
              <h4>AI Diagnostics</h4>
              <small>Multi-Model Analysis</small>
              <ul>
                <li>
                  <CheckCircle2 size={15} /> Heart Disease <span className="vl-dot-green" />
                </li>
                <li>
                  <CheckCircle2 size={15} /> Diabetes Risk <span className="vl-dot-green" />
                </li>
                <li>
                  <CheckCircle2 size={15} /> Retinopathy <span className="vl-dot-green" />
                </li>
              </ul>
            </div>
          </div>

          {/* 4 STAT CARDS */}
          <div className="vl-stats-row">
            <div className="vl-mini-stat">
              <span className="vl-mini-stat-icon blue">
                <Activity size={18} />
              </span>
              <div>
                <small>Total Assessments</small>
                <strong>{loading ? "…" : total || 12}</strong>
                <p>+32% from last month</p>
              </div>
            </div>

            <div className="vl-mini-stat">
              <span className="vl-mini-stat-icon cyan">
                <BrainCircuit size={18} />
              </span>
              <div>
                <small>Predictions Done</small>
                <strong>{stats.predictionsDone}</strong>
                <p>+46% from last month</p>
              </div>
            </div>

            <div className="vl-mini-stat">
              <span className="vl-mini-stat-icon red">
                <AlertCircle size={18} />
              </span>
              <div>
                <small>At-Risk Results</small>
                <strong className="text-danger">
                  {String(stats.atRisk).padStart(2, "0")}
                </strong>
                <p className="text-danger">Needs attention</p>
              </div>
            </div>

            <div className="vl-mini-stat">
              <span className="vl-mini-stat-icon green">
                <ShieldCheck size={18} />
              </span>
              <div>
                <small>Healthy Results</small>
                <strong>{stats.healthy}</strong>
                <p>+52% healthy rate</p>
              </div>
            </div>
          </div>
        </div>

        {/* DIABETES */}
        <div className="vl-module-card">
          <div className="vl-card-header">
            <span className="vl-card-icon teal">
              <Droplet size={20} />
            </span>
            <div>
              <h3>Diabetes Prediction</h3>
              <p>AI-based diabetes risk screening using lifestyle and health data</p>
            </div>
          </div>

          <div className="vl-module-body">
            <div className="vl-organ-visual pancreas-glow">
              <Droplet size={64} />
            </div>

            <div className="vl-checklist-box">
              <h5>Enter Health Details</h5>
              <ul>
                <li>Medical History <Check size={14} /></li>
                <li>Lifestyle & Habits <Check size={14} /></li>
                <li>Healthcare Access <Check size={14} /></li>
                <li>Health Measurements <Check size={14} /></li>
                <li>Demographic Information <Check size={14} /></li>
              </ul>
            </div>
          </div>

          <Link to="/diabetes-prediction" className="vl-card-cta teal">
            Predict Diabetes Risk <ArrowRight size={16} />
          </Link>
        </div>

        {/* RETINOPATHY */}
        <div className="vl-module-card">
          <div className="vl-card-header">
            <span className="vl-card-icon blue">
              <Eye size={20} />
            </span>
            <div>
              <h3>Retinopathy Prediction</h3>
              <p>Detect diabetic retinopathy from retinal fundus images using AI</p>
            </div>
          </div>

          <div className="vl-module-body">
            <div className="vl-eye-visual">
              <div className="vl-eye-circle">
                <Eye size={54} />
              </div>
            </div>

            <div className="vl-upload-box">
              <UploadCloud size={24} />
              <strong>Upload Retinal Image</strong>
              <small>Drag & drop or click to browse</small>
              <span>PNG, JPG, JPEG (Max 10 MB)</span>
              <Link to="/retinopathy" className="vl-analyze-btn">
                Analyze Image <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="vl-thumbnails-row">
            <span className="vl-eye-thumb" />
            <span className="vl-eye-thumb" />
            <span className="vl-eye-thumb" />
          </div>
        </div>

        {/* HEART */}
        <div className="vl-module-card">
          <div className="vl-card-header">
            <span className="vl-card-icon pink">
              <HeartPulse size={20} />
            </span>
            <div>
              <h3>Heart Disease Prediction</h3>
              <p>Predict the risk of heart disease using clinical parameters</p>
            </div>
          </div>

          <div className="vl-module-body">
            <div className="vl-heart-visual">
              <Heart size={68} />
            </div>

            <div className="vl-clinical-inputs">
              <h5>Enter Clinical Parameters</h5>
              <div className="vl-param-row">
                <span>Age</span>
                <b>35</b>
              </div>
              <div className="vl-param-row">
                <span>Resting BP (mmHg)</span>
                <b>120</b>
              </div>
              <div className="vl-param-row">
                <span>Cholesterol (mg/dL)</span>
                <b>200</b>
              </div>
              <div className="vl-param-row">
                <span>Max Heart Rate</span>
                <b>150</b>
              </div>
            </div>
          </div>

          <Link to="/heart-prediction" className="vl-card-cta pink">
            Predict Heart Risk <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* BOTTOM 3-COLUMN GRID */}
      <section className="vl-bottom-grid">
        {/* HEALTH ASSESSMENT */}
        <div className="vl-panel-card">
          <div className="vl-panel-header">
            <div className="vl-panel-title">
              <span className="vl-card-icon teal">
                <Stethoscope size={18} />
              </span>
              <div>
                <h3>Health Assessment</h3>
                <p>Comprehensive health profiling for better AI predictions</p>
              </div>
            </div>
            <div className="vl-step-progress">
              <span>Step 3 of 5</span>
              <b>60%</b>
              <div className="vl-progress-bar">
                <div style={{ width: "60%" }} />
              </div>
            </div>
          </div>

          <div className="vl-assessment-content">
            <div className="vl-steps-list">
              {assessmentSteps.map((step) => (
                <button
                  key={step.id}
                  onClick={() => setSelectedStep(step.id)}
                  className={`vl-step-item ${
                    step.id === selectedStep ? "active" : ""
                  } ${step.completed ? "done" : ""}`}
                >
                  <span className="vl-step-num">{step.id}</span>
                  <span>{step.label}</span>
                  {step.completed && (
                    <Check size={15} className="vl-step-check" />
                  )}
                </button>
              ))}
            </div>

            <div className="vl-lifestyle-box">
              <h4>Lifestyle & Habits</h4>

              <div className="vl-question-row">
                <span>Do you smoke?</span>
                <div className="vl-radio-group">
                  <button
                    className={smoke === "yes" ? "selected" : ""}
                    onClick={() => setSmoke("yes")}
                  >
                    Yes
                  </button>
                  <button
                    className={smoke === "no" ? "selected" : ""}
                    onClick={() => setSmoke("no")}
                  >
                    No
                  </button>
                </div>
              </div>

              <div className="vl-question-row">
                <span>Do you consume alcohol?</span>
                <div className="vl-radio-group">
                  <button
                    className={alcohol === "yes" ? "selected" : ""}
                    onClick={() => setAlcohol("yes")}
                  >
                    Yes
                  </button>
                  <button
                    className={alcohol === "no" ? "selected" : ""}
                    onClick={() => setAlcohol("no")}
                  >
                    No
                  </button>
                </div>
              </div>

              <div className="vl-question-row">
                <span>Do you do regular physical activity?</span>
                <div className="vl-radio-group">
                  <button
                    className={physicalActivity === "yes" ? "selected" : ""}
                    onClick={() => setPhysicalActivity("yes")}
                  >
                    Yes
                  </button>
                  <button
                    className={physicalActivity === "no" ? "selected" : ""}
                    onClick={() => setPhysicalActivity("no")}
                  >
                    No
                  </button>
                </div>
              </div>

              <div className="vl-step-actions">
                <button className="vl-btn-back">
                  <ArrowLeft size={15} /> Back
                </button>
                <Link to="/health-assessment" className="vl-btn-next">
                  Next <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* PREDICTION HISTORY */}
        <div className="vl-panel-card">
          <div className="vl-panel-header">
            <div className="vl-panel-title">
              <span className="vl-card-icon blue">
                <ClipboardList size={18} />
              </span>
              <div>
                <h3>Prediction History</h3>
                <p>View and manage your past predictions</p>
              </div>
            </div>
          </div>

          <div className="vl-history-filters">
            <select defaultValue="all">
              <option value="all">All Models</option>
              <option value="diabetes">Diabetes</option>
              <option value="retinopathy">Retinopathy</option>
              <option value="heart">Heart Disease</option>
            </select>

            <select defaultValue="30">
              <option value="30">Last 30 Days</option>
              <option value="7">Last 7 Days</option>
            </select>

            <div className="vl-history-search">
              <Search size={14} />
              <input type="text" placeholder="Search by ID..." />
            </div>
          </div>

          <div className="vl-table-wrap">
            <table className="vl-history-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Model</th>
                  <th>Result</th>
                  <th>Probability</th>
                  <th>Date & Time</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {predictionRows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.id}</td>
                    <td>{row.model}</td>
                    <td>
                      <span className={`vl-status-badge ${row.statusTone}`}>
                        {row.result}
                      </span>
                    </td>
                    <td>{row.probability}</td>
                    <td>{row.date}</td>
                    <td>
                      <button className="vl-view-btn">
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* SETTINGS */}
        <div className="vl-panel-card">
          <div className="vl-panel-header">
            <div className="vl-panel-title">
              <span className="vl-card-icon purple">
                <Settings size={18} />
              </span>
              <div>
                <h3>Settings</h3>
                <p>Manage your account, preferences and application settings</p>
              </div>
            </div>
          </div>

          <div className="vl-settings-body">
            <div className="vl-settings-tabs">
              <button className="active">
                <User size={15} /> Profile
              </button>
              <button>
                <Lock size={15} /> Security
              </button>
              <button>
                <Palette size={15} /> Appearance
              </button>
              <button>
                <BellRing size={15} /> Notifications
              </button>
              <button>
                <Settings size={15} /> System
              </button>
            </div>

            <div className="vl-settings-panel">
              <h4>Appearance</h4>
              <p>Customize the look and feel of VitaLens AI</p>

              <div className="vl-theme-cards">
                <button
                  className={`vl-theme-option ${
                    themeMode === "light" ? "active" : ""
                  }`}
                  onClick={() => setThemeMode("light")}
                >
                  <div className="vl-theme-preview light" />
                  <strong>Light</strong>
                  <small>Clean & Minimal</small>
                </button>

                <button
                  className={`vl-theme-option ${
                    themeMode === "dark" ? "active" : ""
                  }`}
                  onClick={() => setThemeMode("dark")}
                >
                  <div className="vl-theme-preview dark" />
                  <strong>Dark</strong>
                  <small>Modern & Rich</small>
                </button>

                <button
                  className={`vl-theme-option ${
                    themeMode === "system" ? "active" : ""
                  }`}
                  onClick={() => setThemeMode("system")}
                >
                  <div className="vl-theme-preview system" />
                  <strong>System</strong>
                  <small>Follow Device</small>
                </button>
              </div>

              <div className="vl-accent-section">
                <h5>Color Accent</h5>
                <div className="vl-accent-dots">
                  {["#06b6d4", "#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ec4899"].map(
                    (color) => (
                      <button
                        key={color}
                        style={{ backgroundColor: color }}
                        className={activeAccent === color ? "active" : ""}
                        onClick={() => setActiveAccent(color)}
                      >
                        {activeAccent === color && <Check size={13} />}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}