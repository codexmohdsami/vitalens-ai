
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Search,
  CalendarDays,
  HeartPulse,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  RefreshCw,
  FileHeart,
  Brain,
  ScanEye,
} from "lucide-react";

import { apiRequest } from "../services/api";

interface HealthData {
  age?: number;
  sex?: string;
  height_cm?: number;
  weight_kg?: number;
  bmi?: number;
  bmi_category?: string;
  heart_rate?: number | null;
  systolic_bp?: number | null;
  diastolic_bp?: number | null;
  sleep_hours?: number | null;
  activity_level?: string | null;
  wellness_score?: {
    score?: number | null;
    coverage?: number;
    interpretation?: string;
  };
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

interface PredictionRecord {
  id: string;
  model_type: string;
  input_data: Record<string, unknown>;
  prediction_result: Record<string, unknown>;
  model_version?: string | null;
  created_at: string;
}

interface PredictionHistoryResponse {
  total: number;
  predictions: PredictionRecord[];
}

type UnifiedRecord =
  | {
      kind: "assessment";
      id: string;
      created_at: string;
      assessment: Assessment;
    }
  | {
      kind: "diabetes" | "retinopathy" | "heart_disease";
      id: string;
      created_at: string;
      prediction: PredictionRecord;
    };

const PAGE_SIZE = 10;

function formatDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function displayValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "--";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
}

function getPredictionSummary(record: PredictionRecord) {
  const result = record.prediction_result || {};

  const keys = [
    "prediction",
    "result",
    "predicted_class",
    "grade",
    "diagnosis",
    "class_name",
    "label",
  ];

  for (const key of keys) {
    if (result[key] !== undefined && result[key] !== null) {
      return `${key.replaceAll("_", " ")}: ${displayValue(result[key])}`;
    }
  }

  const first = Object.entries(result)[0];

  return first
    ? `${first[0].replaceAll("_", " ")}: ${displayValue(first[1])}`
    : "Prediction saved";
}

function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: typeof Activity;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
        <Icon size={20} className="text-violet-500" />
      </div>

      <h2 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
        {value}
      </h2>

      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        {subtitle}
      </p>
    </div>
  );
}


function prettyLabel(key: string): string {
  const known: Record<string, string> = {
    bmi: "BMI",
    cp: "Chest Pain Type",
    trestbps: "Resting Blood Pressure",
    chol: "Cholesterol",
    fbs: "Fasting Blood Sugar",
    restecg: "Resting ECG",
    thalach: "Maximum Heart Rate",
    exang: "Exercise-Induced Angina",
    oldpeak: "ST Depression",
    ca: "Major Vessels",
    thal: "Thalassemia",
    highbp: "High Blood Pressure",
    highchol: "High Cholesterol",
    genhlth: "General Health",
    physactivity: "Physical Activity",
    diffwalk: "Difficulty Walking",
    hvyalcoholconsump: "Heavy Alcohol Consumption",
    heartdiseaseorattack: "Heart Disease or Attack History",
  };
  const normalized = key.replace(/[_\s-]/g, "").toLowerCase();
  return known[normalized] || key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/\\b\\w/g, (letter) => letter.toUpperCase());
}

function formatDetailValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "--";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return String(value);
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function DetailCard({ label, value }: { label: string; value: unknown }) {
  return (
    <div className="min-w-0 rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-1 break-words font-semibold text-slate-900 dark:text-white">
        {formatDetailValue(value)}
      </p>
    </div>
  );
}

function PredictionDetails({ record }: { record: Extract<UnifiedRecord, { prediction: PredictionRecord }> }) {
  const prediction = record.prediction;
  const result = prediction.prediction_result || {};
  const inputs = prediction.input_data || {};
  const probabilityMap =
    result.probabilities && typeof result.probabilities === "object"
      ? (result.probabilities as Record<string, unknown>)
      : null;

  const inputEntries = Object.entries(inputs).filter(([key]) => {
    const normalized = key.replace(/[_\s-]/g, "").toLowerCase();
    return normalized !== "id" && normalized !== "userid";
  });

  const mainResult =
    record.kind === "retinopathy"
      ? result.grade ?? result.result ?? result.prediction
      : result.result ?? result.prediction ?? result.label ?? result.diagnosis;

  const probability =
    result.probability ?? result.confidence ?? result.prediction_probability;

  return (
    <div className="mt-6 space-y-5">
      <section className="rounded-2xl border border-violet-200 bg-violet-50 p-5 dark:border-violet-500/20 dark:bg-violet-500/10">
        <p className="text-xs font-semibold uppercase tracking-wide text-violet-700 dark:text-violet-300">
          Saved Prediction Result
        </p>
        <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
          {formatDetailValue(mainResult ?? "Prediction saved")}
        </h3>
        {probability !== undefined && (
          <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">
            Model output score: <strong>{formatDetailValue(probability)}</strong>
          </p>
        )}
        {result.threshold !== undefined && (
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Threshold: {formatDetailValue(result.threshold)}
          </p>
        )}
      </section>

      {probabilityMap && (
        <section>
          <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">
            Class-wise Model Scores
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries(probabilityMap).map(([label, value]) => {
              const numeric = typeof value === "number" ? value : Number(value);
              const percent = Number.isFinite(numeric) ? numeric * 100 : 0;
              return (
                <div key={label} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                  <div className="mb-2 flex justify-between gap-3 text-sm">
                    <span className="font-medium text-slate-700 dark:text-slate-200">{label}</span>
                    <strong className="text-slate-900 dark:text-white">{percent.toFixed(2)}%</strong>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div className="h-full rounded-full bg-violet-500" style={{ width: `${Math.max(0, Math.min(100, percent))}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section>
        <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">Input Data</h3>
        {inputEntries.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {inputEntries.map(([key, value]) => (
              <DetailCard key={key} label={prettyLabel(key)} value={value} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No input data was saved for this record.</p>
        )}
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <DetailCard label="Model" value={result.model_name ?? prediction.model_type} />
        <DetailCard label="Model Version" value={result.model_version ?? prediction.model_version ?? "Not provided"} />
      </section>

      {typeof result.disclaimer === "string" && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
          {result.disclaimer}
        </p>
      )}

      <details className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
        <summary className="cursor-pointer text-sm font-medium text-slate-700 dark:text-slate-200">
          Technical record information
        </summary>
        <p className="mt-3 break-all text-xs text-slate-500 dark:text-slate-400">
          Record ID: {prediction.id}
        </p>
      </details>
    </div>
  );
}

export default function HealthRecords() {
  const [records, setRecords] = useState<UnifiedRecord[]>([]);

  const [assessmentTotal, setAssessmentTotal] = useState(0);
  const [diabetesTotal, setDiabetesTotal] = useState(0);
  const [retinopathyTotal, setRetinopathyTotal] = useState(0);
  const [heartTotal, setHeartTotal] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedRecord, setSelectedRecord] =
    useState<UnifiedRecord | null>(null);

  const loadRecords = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [
        assessmentResponse,
        diabetesResponse,
        retinopathyResponse,
        heartResponse,
      ] = await Promise.all([
        apiRequest<AssessmentHistoryResponse>(
          "/health-assessments/history?page=1&page_size=100"
        ),
        apiRequest<PredictionHistoryResponse>(
          "/diabetes-predictions/history/?page=1&page_size=100"
        ),
        apiRequest<PredictionHistoryResponse>(
          "/retinopathy-predictions/history/?page=1&page_size=100"
        ),
        apiRequest<PredictionHistoryResponse>(
          "/heart-predictions/history/?page=1&page_size=100"
        ),
      ]);

      const assessments: UnifiedRecord[] =
        (assessmentResponse.assessments || []).map((item) => ({
          kind: "assessment",
          id: item.id,
          created_at: item.created_at,
          assessment: item,
        }));

      const diabetes: UnifiedRecord[] =
        (diabetesResponse.predictions || []).map((item) => ({
          kind: "diabetes",
          id: item.id,
          created_at: item.created_at,
          prediction: item,
        }));

      const retinopathy: UnifiedRecord[] =
        (retinopathyResponse.predictions || []).map((item) => ({
          kind: "retinopathy",
          id: item.id,
          created_at: item.created_at,
          prediction: item,
        }));

      const heartDisease: UnifiedRecord[] =
        (heartResponse.predictions || []).map((item) => ({
          kind: "heart_disease",
          id: item.id,
          created_at: item.created_at,
          prediction: item,
        }));

      const merged = [
        ...assessments,
        ...diabetes,
        ...retinopathy,
        ...heartDisease,
      ].sort(
        (a, b) =>
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
      );

      setRecords(merged);

      setAssessmentTotal(assessmentResponse.total || 0);
      setDiabetesTotal(diabetesResponse.total || 0);
      setRetinopathyTotal(retinopathyResponse.total || 0);
      setHeartTotal(heartResponse.total || 0);

      setPage(1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load health records."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRecords();
  }, [loadRecords]);

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return records;

    return records.filter((record) => {
      if (record.kind === "assessment") {
        const data = record.assessment.health_data;

        return [
          "health assessment",
          data.age,
          data.sex,
          data.bmi,
          data.weight_kg,
          data.wellness_score?.score,
          formatDate(record.created_at),
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);
      }

      const prediction = record.prediction;

      return [
        record.kind,
        prediction.model_type,
        prediction.model_version,
        getPredictionSummary(prediction),
        JSON.stringify(prediction.input_data),
        JSON.stringify(prediction.prediction_result),
        formatDate(record.created_at),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [records, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRecords.length / PAGE_SIZE)
  );

  const pageRecords = filteredRecords.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const latestAssessment = records.find(
    (record) => record.kind === "assessment"
  );

  const latestData =
    latestAssessment?.kind === "assessment"
      ? latestAssessment.assessment.health_data
      : undefined;

  const totalSaved =
    assessmentTotal + diabetesTotal + retinopathyTotal + heartTotal;

  function recordTitle(record: UnifiedRecord) {
    if (record.kind === "assessment") return "Health Assessment";

    if (record.kind === "diabetes") return "Diabetes Prediction";
    if (record.kind === "retinopathy") return "Retinopathy Prediction";
    return "Heart Disease Prediction";
  }

  function recordSummary(record: UnifiedRecord) {
    if (record.kind === "assessment") {
      const data = record.assessment.health_data;

      return `BMI ${data.bmi?.toFixed(2) ?? "--"} · Wellness ${
        data.wellness_score?.score ?? "--"
      }`;
    }

    return getPredictionSummary(record.prediction);
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-widest text-violet-500">
            PERSONAL HEALTH DATA
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
            Health Records
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Health assessments and AI prediction history in one place.
          </p>
        </div>

        <button
          onClick={() => void loadRecords()}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </section>

      {/* Summary Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Saved Records"
          value={loading ? "..." : String(totalSaved)}
          subtitle="All saved record types"
          icon={ClipboardList}
        />

        <MetricCard
          title="Health Assessments"
          value={loading ? "..." : String(assessmentTotal)}
          subtitle="Saved health assessments"
          icon={Activity}
        />

        <MetricCard
          title="Diabetes Predictions"
          value={loading ? "..." : String(diabetesTotal)}
          subtitle="Saved AI predictions"
          icon={Brain}
        />

        <MetricCard
          title="Retinopathy Predictions"
          value={loading ? "..." : String(retinopathyTotal)}
          subtitle="Saved retinal predictions"
          icon={ScanEye}
        />
        <MetricCard
          title="Heart Disease Predictions"
          value={loading ? "..." : String(heartTotal)}
          subtitle="Saved heart model predictions"
          icon={HeartPulse}
        />
      </section>

      {/* Latest Health Metrics */}
      <section className="grid gap-4 sm:grid-cols-2">
        <MetricCard
          title="Latest BMI"
          value={
            loading
              ? "..."
              : latestData?.bmi != null
                ? latestData.bmi.toFixed(2)
                : "--"
          }
          subtitle="From latest loaded assessment"
          icon={Activity}
        />

        <MetricCard
          title="Latest Wellness Score"
          value={
            loading
              ? "..."
              : latestData?.wellness_score?.score != null
                ? `${latestData.wellness_score.score}/100`
                : "--"
          }
          subtitle="Educational wellness indicator"
          icon={HeartPulse}
        />
      </section>

      {/* Records Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5 dark:border-slate-800">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              All Records
            </h2>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Newest records appear first
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search all records..."
              className="w-full rounded-xl border border-slate-200 bg-transparent py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none focus:border-violet-500 dark:border-slate-700 dark:text-white"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading your health and prediction records...
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="font-medium text-red-500">{error}</p>

            <button
              onClick={() => void loadRecords()}
              className="mt-4 rounded-xl bg-violet-600 px-4 py-2 text-sm text-white"
            >
              Try Again
            </button>
          </div>
        ) : pageRecords.length === 0 ? (
          <div className="p-12 text-center">
            <FileHeart
              size={36}
              className="mx-auto text-slate-400"
            />

            <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">
              {records.length === 0
                ? "No saved records yet"
                : "No matching records"}
            </h3>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {records.length === 0
                ? "Complete a health assessment or run a prediction to see it here."
                : "Try another search term."}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Record Type</th>
                    <th className="px-5 py-4">Result / Summary</th>
                    <th className="px-5 py-4">Model Version</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {pageRecords.map((record) => (
                    <tr
                      key={`${record.kind}-${record.id}`}
                      className="text-slate-700 dark:text-slate-300"
                    >
                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center gap-2">
                          <CalendarDays
                            size={16}
                            className="text-violet-500"
                          />
                          {formatDate(record.created_at)}
                        </div>
                      </td>

                      <td className="px-5 py-4 font-medium">
                        {recordTitle(record)}
                      </td>

                      <td className="max-w-[280px] truncate px-5 py-4">
                        {recordSummary(record)}
                      </td>

                      <td className="px-5 py-4 text-xs">
                        {record.kind === "assessment"
                          ? "—"
                          : record.prediction.model_version || "—"}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => setSelectedRecord(record)}
                          className="inline-flex items-center gap-2 rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-100 dark:bg-violet-500/10 dark:text-violet-300"
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-4 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Page {page} of {totalPages} · {filteredRecords.length} matching records
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setPage((current) => Math.max(1, current - 1))
                  }
                  disabled={page === 1}
                  className="rounded-lg border border-slate-200 p-2 disabled:opacity-40 dark:border-slate-700"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={17} />
                </button>

                <button
                  onClick={() =>
                    setPage((current) =>
                      Math.min(totalPages, current + 1)
                    )
                  }
                  disabled={page >= totalPages}
                  className="rounded-lg border border-slate-200 p-2 disabled:opacity-40 dark:border-slate-700"
                  aria-label="Next page"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Details Modal */}
      {selectedRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelectedRecord(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {recordTitle(selectedRecord)} Details
                </h2>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {formatDate(selectedRecord.created_at)}
                </p>
              </div>

              <button
                onClick={() => setSelectedRecord(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            {selectedRecord.kind === "assessment" ? (
              <div className="mt-6 grid grid-cols-2 gap-3">
                {(
                  [
                    ["Age", selectedRecord.assessment.health_data.age ?? "--"],
                    ["Gender", selectedRecord.assessment.health_data.sex ?? "--"],
                    [
                      "Height",
                      selectedRecord.assessment.health_data.height_cm != null
                        ? `${selectedRecord.assessment.health_data.height_cm} cm`
                        : "--",
                    ],
                    [
                      "Weight",
                      selectedRecord.assessment.health_data.weight_kg != null
                        ? `${selectedRecord.assessment.health_data.weight_kg} kg`
                        : "--",
                    ],
                    [
                      "BMI",
                      selectedRecord.assessment.health_data.bmi?.toFixed(2) ?? "--",
                    ],
                    [
                      "Heart Rate",
                      selectedRecord.assessment.health_data.heart_rate != null
                        ? `${selectedRecord.assessment.health_data.heart_rate} bpm`
                        : "--",
                    ],
                    [
                      "Blood Pressure",
                      selectedRecord.assessment.health_data.systolic_bp != null &&
                      selectedRecord.assessment.health_data.diastolic_bp != null
                        ? `${selectedRecord.assessment.health_data.systolic_bp}/${selectedRecord.assessment.health_data.diastolic_bp} mmHg`
                        : "--",
                    ],
                    [
                      "Sleep",
                      selectedRecord.assessment.health_data.sleep_hours != null
                        ? `${selectedRecord.assessment.health_data.sleep_hours} hours`
                        : "--",
                    ],
                    [
                      "Activity",
                      selectedRecord.assessment.health_data.activity_level ?? "--",
                    ],
                    [
                      "Wellness Score",
                      selectedRecord.assessment.health_data.wellness_score?.score != null
                        ? `${selectedRecord.assessment.health_data.wellness_score.score}/100`
                        : "--",
                    ],
                  ] as Array<[string, string | number]>
                ).map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800"
                  >
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {label}
                    </p>

                    <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <PredictionDetails record={selectedRecord} />
            )}

            <p className="mt-5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              AI prediction outputs are informational and should not be
              treated as a medical diagnosis. Consult a qualified healthcare
              professional for medical advice.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
