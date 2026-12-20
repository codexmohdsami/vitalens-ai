
import { useEffect, useMemo, useState } from "react";
import {
  HeartPulse, UserRound, Activity, Stethoscope, ClipboardList,
  ArrowLeft, ArrowRight, Check, CheckCircle2, Info, ShieldCheck,
  LoaderCircle, RotateCcw, Sparkles, Mars, Venus
} from "lucide-react";
import { apiRequest } from "../services/api";

type FormData = {
  age: string;
  sex: string;
  cp: string;
  trestbps: string;
  chol: string;
  fbs: string;
  restecg: string;
  thalach: string;
  exang: string;
  oldpeak: string;
  slope: string;
  ca: string;
  thal: string;
};

type HeartResponse = {
  prediction: number;
  result: string;
  model_name: string;
  model_version: string;
  probability: number;
  disclaimer: string;
};

type HealthDraft = {
  age?: number | string;
  gender?: string;
  sex?: string;
  systolic?: number | string;
  systolic_bp?: number | string;
};

const DRAFT_KEY = "vitalens_health_assessment_draft";

const initialData: FormData = {
  age: "", sex: "", cp: "", trestbps: "", chol: "",
  fbs: "", restecg: "", thalach: "", exang: "",
  oldpeak: "", slope: "", ca: "", thal: ""
};

const steps = [
  { title: "Personal Details", subtitle: "Basic information", icon: UserRound },
  { title: "Chest Pain", subtitle: "Chest discomfort details", icon: HeartPulse },
  { title: "Health Readings", subtitle: "Blood pressure and cholesterol", icon: Activity },
  { title: "Heart Tests", subtitle: "ECG and exercise readings", icon: Stethoscope },
  { title: "Clinical Indicators", subtitle: "Additional test information", icon: ClipboardList },
  { title: "Review & Predict", subtitle: "Check your information", icon: CheckCircle2 }
];

const selectOptions: Partial<Record<keyof FormData, { value: string; label: string }[]>> = {
  cp: [
    { value: "1", label: "Typical angina" },
    { value: "2", label: "Atypical angina" },
    { value: "3", label: "Non-anginal pain" },
    { value: "4", label: "Asymptomatic" }
  ],
  restecg: [
    { value: "0", label: "Normal" },
    { value: "1", label: "ST-T wave abnormality" },
    { value: "2", label: "Possible left ventricular hypertrophy" }
  ],
  slope: [
    { value: "1", label: "Upsloping" },
    { value: "2", label: "Flat" },
    { value: "3", label: "Downsloping" }
  ],
  ca: [
    { value: "0", label: "0 vessels" },
    { value: "1", label: "1 vessel" },
    { value: "2", label: "2 vessels" },
    { value: "3", label: "3 vessels" }
  ],
  thal: [
    { value: "3", label: "Normal" },
    { value: "6", label: "Fixed defect" },
    { value: "7", label: "Reversible defect" }
  ]
};

const fieldInfo: Record<keyof FormData, {
  label: string;
  help: string;
  unit?: string;
  placeholder?: string;
}> = {
  age: {
    label: "Age",
    help: "Your current age in years.",
    unit: "years",
    placeholder: "Example: 25"
  },
  sex: {
    label: "Sex",
    help: "Choose the category that matches the medical record."
  },
  cp: {
    label: "Chest Pain Type",
    help: "Choose the chest-pain type written by your doctor. If you are unsure, check your report."
  },
  trestbps: {
    label: "Resting Blood Pressure",
    help: "Blood pressure has two numbers. Enter the upper number only (example: 120/80 → 120).",
    unit: "mmHg",
    placeholder: "Example: 120"
  },
  chol: {
    label: "Serum Cholesterol",
    help: "Enter total cholesterol exactly as shown in your blood test report.",
    unit: "mg/dL",
    placeholder: "Example: 190"
  },
  fbs: {
    label: "Fasting Blood Sugar",
    help: "Was your fasting sugar reading more than 120 mg/dL? Check your report."
  },
  restecg: {
    label: "Resting ECG Result",
    help: "ECG checks the heart’s electrical activity. Select the result written on your ECG report; do not guess."
  },
  thalach: {
    label: "Maximum Heart Rate",
    help: "The highest heartbeat recorded during an exercise stress test. This is not your usual resting pulse.",
    unit: "BPM",
    placeholder: "Example: 150"
  },
  exang: {
    label: "Exercise-Induced Angina",
    help: "Did the test cause chest pain or pressure? Use the stress-test report."
  },
  oldpeak: {
    label: "ST Depression (Oldpeak)",
    help: "A measurement from an exercise ECG (heart test). Copy it from the report; do not estimate.",
    placeholder: "Example: 1.0"
  },
  slope: {
    label: "Peak Exercise ST Slope",
    help: "This describes the pattern on the exercise ECG. Select the value written in your report."
  },
  ca: {
    label: "Major Vessels (CA)",
    help: "The number of major heart blood vessels noted in an imaging report. Do not guess this value."
  },
  thal: {
    label: "Thal Test Category",
    help: "Choose the coded result from your heart test report. This is not a thalassemia diagnosis."
  }
};

const allKeys = Object.keys(initialData) as (keyof FormData)[];

const fieldsByStep: (keyof FormData)[][] = [
  ["age", "sex"],
  ["cp"],
  ["trestbps", "chol", "fbs"],
  ["restecg", "thalach", "exang"],
  ["oldpeak", "slope", "ca", "thal"],
  []
];

function readHealthDraft(): HealthDraft | null {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as HealthDraft;
  } catch {
    return null;
  }
}

function toPositiveString(value: unknown): string {
  if (value === null || value === undefined || value === "") return "";

  const number = Number(value);

  return Number.isFinite(number) && number > 0
    ? String(number)
    : "";
}

function normalizeSex(value?: string): string {
  const normalized = (value ?? "").trim().toLowerCase();

  if (["male", "m", "1"].includes(normalized)) return "1";
  if (["female", "f", "0"].includes(normalized)) return "0";

  return "";
}

function ChoiceField({
  name,
  value,
  onChange,
  autoFilled
}: {
  name: "sex" | "fbs" | "exang";
  value: string;
  onChange: (value: string) => void;
  autoFilled: boolean;
}) {
  const choices = name === "sex"
    ? [
        { value: "1", label: "Male", icon: Mars },
        { value: "0", label: "Female", icon: Venus }
      ]
    : [
        { value: "1", label: "Yes" },
        { value: "0", label: "No" }
      ];

  return (
    <div className="ha-field">
      <label className="ha-label">
        {fieldInfo[name].label}
        <span className="ha-required"> *</span>
      </label>

      <div
        className="heart-choice-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: "14px",
          width: "100%",
          marginTop: "10px",
        }}
      >
        {choices.map((choice) => {
          const Icon = "icon" in choice ? choice.icon : null;

          return (
            <button
              type="button"
              key={choice.value}
              className={`heart-choice-option ${
                value === choice.value ? "selected" : ""
              }`}
              aria-pressed={value === choice.value}
              onClick={() => onChange(choice.value)}
              style={{
                width: "100%",
                minWidth: 0,
                minHeight: "62px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                padding: "14px 18px",
                borderRadius: "12px",
                border: value === choice.value
                  ? "2px solid var(--accent-color, #16a34a)"
                  : "1px solid var(--border-color, #d1d5db)",
                background: value === choice.value
                  ? "var(--selected-bg, rgba(22, 163, 74, 0.12))"
                  : "var(--card-bg, transparent)",
                color: "var(--text-primary, inherit)",
                fontWeight: 600,
                cursor: "pointer",
                transition: "border-color 160ms ease, background 160ms ease",
              }}
            >
              <span className="heart-choice-indicator">
                {value === choice.value ? <Check size={15} /> : null}
              </span>

              {Icon && <Icon size={18} />}

              <span>{choice.label}</span>
            </button>
          );
        })}
      </div>

      <p className="ha-help">{fieldInfo[name].help}</p>

      {autoFilled && (
        <span className="heart-autofill-tag">
          <Sparkles size={12} /> Auto-filled
        </span>
      )}
    </div>
  );
}

function Field({
  name,
  value,
  onChange,
  autoFilled = false
}: {
  name: keyof FormData;
  value: string;
  onChange: (value: string) => void;
  autoFilled?: boolean;
}) {
  const info = fieldInfo[name];

  if (name === "sex" || name === "fbs" || name === "exang") {
    return (
      <ChoiceField
        name={name}
        value={value}
        onChange={onChange}
        autoFilled={autoFilled}
      />
    );
  }

  const options = selectOptions[name];

  return (
    <div className="ha-field">
      <label className="ha-label" htmlFor={`heart-${name}`}>
        {info.label}
        <span className="ha-required"> *</span>

        {autoFilled && (
          <span className="heart-autofill-tag">
            <Sparkles size={12} /> Auto-filled
          </span>
        )}
      </label>

      {options ? (
        <div className="heart-select-wrap">
          <select
            id={`heart-${name}`}
            className="ha-input heart-select"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          >
            <option value="">Choose an option</option>

            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <div className="heart-input-wrap">
          <input
            id={`heart-${name}`}
            className="ha-input"
            type="number"
            min={name === "oldpeak" ? "0" : "1"}
            max={
              name === "age" ? "120" :
              name === "trestbps" ? "300" :
              name === "chol" ? "700" :
              name === "thalach" ? "250" : "10"
            }
            step={name === "oldpeak" ? "0.1" : "1"}
            placeholder={info.placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />

          {info.unit && (
            <span className="heart-unit">{info.unit}</span>
          )}
        </div>
      )}

      <p className="ha-help">{info.help}</p>
    </div>
  );
}

export default function HeartPrediction() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>(initialData);
  const [autoFilled, setAutoFilled] = useState<(keyof FormData)[]>([]);
  const [loadingAssessment, setLoadingAssessment] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<HeartResponse | null>(null);

  useEffect(() => {
    const draft = readHealthDraft();

    if (draft) {
      const updates: Partial<FormData> = {};
      const filled: (keyof FormData)[] = [];

      const age = toPositiveString(draft.age);
      const systolic = toPositiveString(
        draft.systolic_bp ?? draft.systolic
      );
      const sex = normalizeSex(draft.gender ?? draft.sex);

      if (age) {
        updates.age = age;
        filled.push("age");
      }

      if (sex) {
        updates.sex = sex;
        filled.push("sex");
      }

      if (systolic) {
        updates.trestbps = systolic;
        filled.push("trestbps");
      }

      setData((previous) => ({
        ...previous,
        ...updates
      }));

      setAutoFilled(filled);
    }

    setLoadingAssessment(false);
  }, []);

  const currentStep = steps[step];
  const StepIcon = currentStep.icon;

  // Progress starts at 0% on the first step and reaches 100% on review.
  const progress = Math.round(
    (step / (steps.length - 1)) * 100
  );

  const missingFields = useMemo(
    () => allKeys.filter((key) => !data[key].trim()),
    [data]
  );

  const update = (key: keyof FormData, value: string) => {
    setData((previous) => ({
      ...previous,
      [key]: value
    }));

    setAutoFilled((previous) =>
      previous.filter((item) => item !== key)
    );

    setError("");
  };

  const visibleFields = fieldsByStep[step].filter(
    (key) => !autoFilled.includes(key)
  );

  function validateStep() {
    const missing = fieldsByStep[step].filter(
      (key) => !data[key].trim()
    );

    if (missing.length) {
      setError(
        `Please complete: ${missing
          .map((key) => fieldInfo[key].label)
          .join(", ")}.`
      );

      return false;
    }

    const age = Number(data.age);
    const bp = Number(data.trestbps);
    const cholesterol = Number(data.chol);
    const heartRate = Number(data.thalach);
    const oldpeak = Number(data.oldpeak);

    if (step === 0 && (age < 1 || age > 120)) {
      setError("Please enter a valid age between 1 and 120 years.");
      return false;
    }

    if (
      step === 2 &&
      (
        bp < 50 || bp > 300 ||
        cholesterol < 50 || cholesterol > 700
      )
    ) {
      setError("Please check your blood pressure or cholesterol value.");
      return false;
    }

    if (step === 3 && (heartRate < 40 || heartRate > 250)) {
      setError(
        "Please enter a valid maximum heart rate between 40 and 250 BPM."
      );
      return false;
    }

    if (step === 4 && (oldpeak < 0 || oldpeak > 10)) {
      setError("Please check the ST depression value from your report.");
      return false;
    }

    setError("");
    return true;
  }

  async function submitPrediction() {
    if (missingFields.length) {
      setError(
        "Please complete all 13 fields. Use values from actual medical reports; do not guess clinical test values."
      );
      return;
    }

    setSubmitting(true);
    setError("");

    const payload = Object.fromEntries(
      allKeys.map((key) => [key, Number(data[key])])
    ) as Record<keyof FormData, number>;

    try {
      const response = await apiRequest<HeartResponse>(
        "/heart-predictions/",
        {
          method: "POST",
          body: JSON.stringify(payload)
        }
      );

      setResult(response);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Prediction failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setData(initialData);
    setAutoFilled([]);
    setStep(0);
    setResult(null);
    setError("");
  }

  if (result) {
    return (
      <div className="health-assessment-page">
        <section className="dashboard-welcome">
          <div>
            <p className="page-eyebrow">
              VITALENS AI / AI PREDICTION
            </p>

            <h1>
              Heart Disease <span>Result</span>
            </h1>

            <p className="page-description">
              Your model response is ready.
            </p>
          </div>
        </section>

        <section className="ha-card heart-result-card">
          <CheckCircle2
            size={48}
            className="ha-success-icon"
          />

          <h2>Prediction Completed</h2>

          <p className="ha-help">
            Result returned by your connected machine learning model:
          </p>

          <div className="ha-review">
            <div className="ha-review-row">
              <span>Model result</span>
              <strong>{result.result}</strong>
            </div>

            <div className="ha-review-row">
              <span>Prediction label</span>
              <strong>{result.prediction}</strong>
            </div>

            <div className="ha-review-row">
              <span>Model score</span>
              <strong>
                {(result.probability * 100).toFixed(2)}%
              </strong>
            </div>

            <div className="ha-review-row">
              <span>Model</span>
              <strong>{result.model_name}</strong>
            </div>

            <div className="ha-review-row">
              <span>Version</span>
              <strong>{result.model_version}</strong>
            </div>
          </div>

          <div className="ha-note">
            <Info size={18} />
            <p>{result.disclaimer}</p>
          </div>

          <p className="ha-footer-note">
            The model score is not a clinically calibrated personal risk
            estimate and is not a medical diagnosis.
          </p>

          <button
            className="ha-primary-button"
            onClick={resetForm}
          >
            <RotateCcw size={17} />
            Start New Assessment
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="health-assessment-page heart-form-page">
      <style>{`
        .heart-form-page .heart-wizard { gap: 28px; align-items: start; }
        .heart-form-page .heart-stepper,
        .heart-form-page .heart-question-card { min-width: 0; }
        .heart-form-page .heart-question-card { padding: clamp(22px, 3vw, 36px); }
        .heart-form-page .ha-progress-heading { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 14px; }
        .heart-form-page .ha-progress-heading > div { min-width: 0; }
        .heart-form-page .ha-progress-heading .ha-muted { margin: 0; font-size: 12px; font-weight: 700; letter-spacing: .08em; }
        .heart-form-page .ha-progress-heading h2 { display: none; }
        .heart-form-page .ha-progress-heading > strong { flex: 0 0 auto; font-size: 15px; }
        .heart-form-page .ha-progress-track { display: block; width: 100%; height: 9px; overflow: hidden; border-radius: 999px; }
        .heart-form-page .ha-progress-fill { min-width: 0; border-radius: inherit; transition: width .25s ease; }
        .heart-form-page .ha-step-heading { margin: 28px 0 24px; gap: 16px; }
        .heart-form-page .heart-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 26px 24px; margin-top: 24px; }
        .heart-form-page .ha-field { min-width: 0; margin: 0; }
        .heart-form-page .ha-label { display: block; margin-bottom: 10px; line-height: 1.5; }
        .heart-form-page .ha-help { margin-top: 9px; line-height: 1.55; }
        .heart-form-page .heart-choice-grid { display: grid !important; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px !important; width: 100%; }
        .heart-form-page .heart-choice-option { box-sizing: border-box; min-height: 58px; width: 100%; min-width: 0; display: flex !important; flex-direction: row; align-items: center; justify-content: flex-start; gap: 12px !important; padding: 14px 16px; white-space: normal; text-align: left; border: 1px solid var(--border-color, rgba(128,128,128,.3)); border-radius: 14px; background: var(--card-background, transparent); color: inherit; cursor: pointer; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
        .heart-form-page .heart-choice-option > span:last-child { display: inline-block; line-height: 1.35; }
        .heart-form-page .ha-help { display: block; max-width: 100%; overflow: visible; white-space: normal; overflow-wrap: anywhere; line-height: 1.6; }
        .heart-form-page .heart-choice-option:hover { border-color: var(--accent-color, #0d9488); transform: translateY(-1px); }
        .heart-form-page .heart-choice-option.selected { border-color: var(--accent-color, #0d9488); background: color-mix(in srgb, var(--accent-color, #0d9488) 11%, transparent); }
        .heart-form-page .heart-choice-indicator { width: 20px; height: 20px; flex: 0 0 20px; display: grid; place-items: center; border: 1px solid currentColor; border-radius: 50%; opacity: .7; }
        .heart-form-page .heart-choice-option.selected .heart-choice-indicator { opacity: 1; }
        .heart-form-page .heart-input-wrap,
        .heart-form-page .heart-select-wrap { position: relative; width: 100%; }
        .heart-form-page .ha-input { width: 100%; min-height: 52px; box-sizing: border-box; border-radius: 12px; padding: 12px 15px; font: inherit; }
        .heart-form-page .heart-select { appearance: none; -webkit-appearance: none; padding-right: 44px; cursor: pointer; }
        .heart-form-page .heart-select-wrap::after { content: ""; position: absolute; right: 18px; top: 50%; width: 8px; height: 8px; border-right: 2px solid currentColor; border-bottom: 2px solid currentColor; transform: translateY(-70%) rotate(45deg); pointer-events: none; opacity: .7; }
        .heart-form-page .heart-unit { position: absolute; right: 14px; top: 50%; transform: translateY(-50%); opacity: .65; font-size: .85rem; pointer-events: none; }
        .heart-form-page .ha-actions { margin-top: 32px; gap: 14px; }
        /* Refined teal/blue palette with readable contrast in light and dark themes */
        .heart-form-page .heart-stepper,
        .heart-form-page .heart-question-card,
        .heart-form-page .heart-result-card {
          border: 1px solid color-mix(in srgb, var(--accent-color, #0f9f91) 18%, var(--border-color, #d9e5e7));
        }
        .heart-form-page .ha-progress-track { background: color-mix(in srgb, var(--accent-color, #0f9f91) 13%, var(--border-color, #e2e8f0)); }
        .heart-form-page .ha-progress-fill { background: linear-gradient(90deg, #0f9f91, #368bd8); }
        .heart-form-page .heart-step-item { border-radius: 13px; transition: background .18s ease, border-color .18s ease, color .18s ease; }
        .heart-form-page .heart-step-item.active {
          background: color-mix(in srgb, #0f9f91 12%, var(--card-background, #fff));
          border-color: color-mix(in srgb, #0f9f91 48%, var(--border-color, #d9e5e7));
        }
        .heart-form-page .heart-step-item.done .heart-step-number { background: #0f9f91; color: #fff; border-color: #0f9f91; }
        .heart-form-page .heart-choice-option {
          background: color-mix(in srgb, var(--card-background, #fff) 94%, #0f9f91 6%);
          border-color: var(--border-color, #d9e5e7);
          color: var(--text-primary, inherit);
        }
        .heart-form-page .heart-choice-option:hover { background: color-mix(in srgb, #0f9f91 8%, var(--card-background, #fff)); }
        .heart-form-page .heart-choice-option.selected {
          color: var(--text-primary, inherit);
          border: 1.5px solid #0f9f91;
          background: color-mix(in srgb, #0f9f91 15%, var(--card-background, #fff));
          box-shadow: 0 0 0 3px color-mix(in srgb, #0f9f91 13%, transparent);
        }
        .heart-form-page .heart-choice-option.selected .heart-choice-indicator { background: #0f9f91; color: #fff; border-color: #0f9f91; }
        .heart-form-page .ha-input {
          background: var(--input-background, var(--card-background, transparent));
          border: 1px solid var(--border-color, #cbd5e1);
          color: var(--text-primary, inherit);
          transition: border-color .18s ease, box-shadow .18s ease;
        }
        .heart-form-page .ha-input:focus { outline: none; border-color: #0f9f91; box-shadow: 0 0 0 3px rgba(15,159,145,.14); }
        .heart-form-page .heart-select option { background: #fff; color: #172b32; }
        .heart-form-page .ha-primary-button { background: linear-gradient(135deg, #0f9f91, #287fc4); color: #fff; border: 0; box-shadow: 0 7px 18px rgba(15,127,145,.20); }
        .heart-form-page .ha-primary-button:hover:not(:disabled) { filter: brightness(1.06); transform: translateY(-1px); }
        .heart-form-page .ha-back-button { border: 1px solid var(--border-color, #cbd5e1); background: transparent; color: var(--text-primary, inherit); }
        .heart-form-page .heart-autofill-message,
        .heart-form-page .heart-prefilled-summary { border: 1px solid color-mix(in srgb, #0f9f91 25%, transparent); background: color-mix(in srgb, #0f9f91 9%, var(--card-background, transparent)); }
        .heart-form-page .ha-note { border-left: 3px solid #368bd8; background: color-mix(in srgb, #368bd8 9%, var(--card-background, transparent)); }
        .heart-form-page .heart-review-item { border: 1px solid var(--border-color, #d9e5e7); background: color-mix(in srgb, #0f9f91 5%, var(--card-background, transparent)); }
        .heart-form-page .heart-autofill-tag { color: #0f9f91; }
        .heart-form-page .ha-error { border-color: #dc6262; background: rgba(220,98,98,.10); color: #e06a6a; }
        .heart-form-page .heart-review-grid { gap: 14px; }
        .heart-form-page .heart-review-item { min-width: 0; padding: 16px; border-radius: 12px; }
        .heart-form-page .heart-autofill-message { margin: 18px 0; }
        .heart-form-page .ha-footer-note { margin-top: 22px; line-height: 1.5; }
        @media (max-width: 760px) {
          .heart-form-page .heart-wizard { gap: 18px; }
          .heart-form-page .heart-fields { grid-template-columns: 1fr; gap: 22px; }
          .heart-form-page .heart-question-card { padding: 20px 16px; }
        }
      `}</style>
      <section className="dashboard-welcome">
        <div>
          <p className="page-eyebrow">
            VITALENS AI / AI PREDICTION
          </p>

          <h1>
            Heart Disease <span>Prediction</span>
          </h1>

          <p className="page-description">
            Complete the guided steps using your medical reports.
          </p>
        </div>

        <div className="dashboard-date">
          <HeartPulse size={17} />
          <span>Heart Health</span>
        </div>
      </section>

      <div className="heart-wizard">
        <aside className="heart-stepper">
          <div className="heart-stepper-title">
            <HeartPulse size={21} />

            <div>
              <strong>Assessment Steps</strong>
              <span>Complete each section</span>
            </div>
          </div>

          <div className="heart-step-list">
            {steps.map((item, index) => {
              const Icon = item.icon;

              return (
                <button
                  type="button"
                  key={item.title}
                  className={`heart-step-item ${
                    step === index ? "active" : ""
                  } ${step > index ? "done" : ""}`}
                  onClick={() => {
                    if (index <= step) {
                      setStep(index);
                      setError("");
                    }
                  }}
                  disabled={index > step}
                >
                  <span className="heart-step-number">
                    {step > index
                      ? <Check size={16} />
                      : <Icon size={17} />
                    }
                  </span>

                  <span className="heart-step-copy">
                    <strong>{item.title}</strong>
                    <small>{item.subtitle}</small>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="heart-stepper-tip">
            <ShieldCheck size={18} />
            <p>
              Your information is sent to the existing prediction
              service only when you submit.
            </p>
          </div>
        </aside>

        <main className="ha-card heart-question-card">
          <div className="ha-progress-heading">
            <div>
              <p className="ha-muted">YOUR PROGRESS</p>
              <h2>{currentStep.title}</h2>
            </div>

            <strong>{progress}%</strong>
          </div>

          <div
            className="ha-progress-track"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="ha-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="ha-step-heading">
            <div className="ha-step-icon">
              <StepIcon size={24} />
            </div>

            <div>
              <h3>{currentStep.title}</h3>
              <p>{currentStep.subtitle}</p>
            </div>
          </div>

          {loadingAssessment && (
            <p className="heart-autofill-message">
              <LoaderCircle
                size={15}
                className="heart-spin"
              />
              Loading your Health Assessment details...
            </p>
          )}

          {!loadingAssessment && autoFilled.length > 0 && (
            <div className="heart-autofill-message">
              <Sparkles size={16} />
              <span>
                Matching details copied from General Health Assessment.
                Duplicate inputs are hidden; you can review or edit them below.
              </span>
            </div>
          )}

          {step < 5 ? (
            <>
              {visibleFields.length > 0 ? (
                <div className="ha-fields heart-fields">
                  {visibleFields.map((key) => (
                    <Field
                      key={key}
                      name={key}
                      value={data[key]}
                      onChange={(value) => update(key, value)}
                    />
                  ))}
                </div>
              ) : (
                <div className="heart-prefilled-summary">
                  <CheckCircle2 size={21} />

                  <div>
                    <strong>This section is already filled.</strong>
                    <p>
                      {fieldsByStep[step]
                        .map((key) =>
                          `${fieldInfo[key].label}: ${
                            selectOptions[key]?.find(
                              (option) => option.value === data[key]
                            )?.label ?? data[key]
                          }`
                        )
                        .join(" · ")}
                    </p>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="heart-review-intro">
                <Info size={18} />
                <p>
                  Review all 13 values before sending them to the
                  prediction model.
                </p>
              </div>

              <div className="heart-review-grid">
                {allKeys.map((key) => {
                  const option = selectOptions[key]?.find(
                    (item) => item.value === data[key]
                  );

                  return (
                    <div
                      className="heart-review-item"
                      key={key}
                    >
                      <span>{fieldInfo[key].label}</span>
                      <strong>{option?.label ?? data[key]}</strong>

                      {autoFilled.includes(key) && (
                        <small>From Health Assessment</small>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="ha-note heart-disclaimer">
                <ShieldCheck size={18} />
                <p>
                  Research prototype only. This output is not a medical
                  diagnosis. Use values from actual clinical reports.
                  Do not guess ECG or stress-test values.
                </p>
              </div>
            </>
          )}

          {error && (
            <div className="ha-error" role="alert">
              {error}
            </div>
          )}

          <div className="ha-actions heart-actions">
            <button
              type="button"
              className="ha-back-button"
              disabled={step === 0 || submitting}
              onClick={() => {
                setStep((s) => s - 1);
                setError("");
              }}
            >
              <ArrowLeft size={17} />
              Back
            </button>

            {step < 5 ? (
              <button
                type="button"
                className="ha-primary-button"
                disabled={loadingAssessment}
                onClick={() => {
                  if (validateStep()) {
                    setStep((s) => s + 1);
                  }
                }}
              >
                Continue
                <ArrowRight size={17} />
              </button>
            ) : (
              <button
                type="button"
                className="ha-primary-button"
                disabled={submitting || missingFields.length > 0}
                onClick={submitPrediction}
              >
                {submitting ? (
                  <>
                    <LoaderCircle
                      size={17}
                      className="heart-spin"
                    />
                    Predicting...
                  </>
                ) : (
                  <>
                    <HeartPulse size={17} />
                    Submit Prediction
                  </>
                )}
              </button>
            )}
          </div>

          <p className="ha-footer-note">
            <ShieldCheck size={15} />
            For screening support only—not a substitute for professional
            medical advice.
          </p>
        </main>
      </div>
    </div>
  );
}
