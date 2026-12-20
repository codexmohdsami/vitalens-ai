
import { useEffect, useState } from "react";
import {
  Activity,
  BrainCircuit,
  CalendarDays,
  HeartPulse,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { apiRequest } from "../services/api";

interface HealthData {
  bmi?: number;
  bmi_category?: string;
  weight_kg?: number;
  heart_rate?: number | null;
  sleep_hours?: number | null;
  systolic_bp?: number | null;
  diastolic_bp?: number | null;
  wellness_score?: {
    score?: number | null;
    interpretation?: string;
  };
}

interface Assessment {
  id: string;
  health_data: HealthData;
  created_at: string;
}

interface HistoryResponse {
  total: number;
  assessments: Assessment[];
}

export default function AIInsights() {
  const [items, setItems] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadInsights = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await apiRequest<HistoryResponse>(
        "/health-assessments/history?page=1&page_size=50"
      );

      setItems(result.assessments || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load insights"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInsights();
  }, []);

  const latest = items[0]?.health_data;

  return (
    <div className="overview-page">
      <div className="page-header">
        <div>
          <p>VITALENS INTELLIGENCE</p>
          <h1>AI Insights</h1>
          <p>
            Your health data analysis and personalized observations.
          </p>
        </div>

        <button onClick={loadInsights} disabled={loading}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {loading ? (
        <p>Loading your health insights...</p>
      ) : error ? (
        <div>
          <p>{error}</p>
          <button onClick={loadInsights}>Try Again</button>
        </div>
      ) : items.length === 0 ? (
        <div className="dashboard-card">
          <BrainCircuit size={35} />
          <h2>No Insights Available</h2>
          <p>
            Complete a Health Assessment to see your health insights here.
          </p>
          <a href="/health-assessment">Go to Health Assessment</a>
        </div>
      ) : (
        <>
          <div className="dashboard-grid">
            <div className="dashboard-card">
              <Activity />
              <h3>Total Assessments</h3>
              <h2>{items.length}</h2>
            </div>

            <div className="dashboard-card">
              <Sparkles />
              <h3>Wellness Score</h3>
              <h2>
                {latest?.wellness_score?.score ?? "—"}
                {latest?.wellness_score?.score != null ? "/100" : ""}
              </h2>
            </div>

            <div className="dashboard-card">
              <TrendingUp />
              <h3>BMI</h3>
              <h2>{latest?.bmi?.toFixed(1) ?? "—"}</h2>
              <p>{latest?.bmi_category || "Not available"}</p>
            </div>

            <div className="dashboard-card">
              <CalendarDays />
              <h3>Latest Assessment</h3>
              <h2>
                {items[0]?.created_at
                  ? new Date(items[0].created_at).toLocaleDateString()
                  : "—"}
              </h2>
            </div>
          </div>

          <div className="dashboard-card">
            <h2>
              <BrainCircuit size={20} /> Health Observations
            </h2>

            <p>
              <HeartPulse size={16} /> Heart Rate:{" "}
              {latest?.heart_rate ?? "Not recorded"} bpm
            </p>

            <p>
              Blood Pressure:{" "}
              {latest?.systolic_bp && latest?.diastolic_bp
                ? `${latest.systolic_bp}/${latest.diastolic_bp} mmHg`
                : "Not recorded"}
            </p>

            <p>
              Weight: {latest?.weight_kg ?? "Not recorded"} kg
            </p>

            <p>
              Sleep: {latest?.sleep_hours ?? "Not recorded"} hours
            </p>

            <p>
              Wellness:{" "}
              {latest?.wellness_score?.interpretation ||
                "No interpretation available"}
            </p>
          </div>
        </>
      )}

      <p>
        Note: These observations are educational summaries, not a medical
        diagnosis.
      </p>
    </div>
  );
}
