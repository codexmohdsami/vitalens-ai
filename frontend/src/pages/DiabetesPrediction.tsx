import { useEffect, useState, type FormEvent } from "react";
import {
  Activity,
  HeartPulse,
  ShieldCheck,
  Info,
  Loader2,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { apiRequest } from "../services/api";

interface DiabetesResponse {
  prediction: number;
  result: string;
  model_name: string;
  model_version: string;
  probability: number;
  threshold: number;
  disclaimer: string;
}

interface HealthAssessment {
  health_data: {
    age: number;
    bmi: number;
    sex: string;
  };
}

interface AssessmentHistoryResponse {
  total: number;
  page: number;
  page_size: number;
  assessments: HealthAssessment[];
}

type FormValues = Record<string, string>;

const initialForm: FormValues = {
  HighBP: "",
  HighChol: "",
  CholCheck: "",
  BMI: "",
  Smoker: "",
  Stroke: "",
  HeartDiseaseorAttack: "",
  PhysActivity: "",
  Fruits: "",
  Veggies: "",
  HvyAlcoholConsump: "",
  AnyHealthcare: "",
  NoDocbcCost: "",
  GenHlth: "",
  MentHlth: "",
  PhysHlth: "",
  DiffWalk: "",
  Sex: "",
  Age: "",
  Education: "",
  Income: "",
};

const yesNo = [
  { value: "1", label: "Yes" },
  { value: "0", label: "No" },
];

const ageOptions = [
  "18–24 years",
  "25–29 years",
  "30–34 years",
  "35–39 years",
  "40–44 years",
  "45–49 years",
  "50–54 years",
  "55–59 years",
  "60–64 years",
  "65–69 years",
  "70–74 years",
  "75–79 years",
  "80 years or older",
].map((label, index) => ({
  value: String(index + 1),
  label,
}));

const educationOptions = [
  "Never attended school or kindergarten only",
  "Grades 1–8",
  "Grades 9–11",
  "Grade 12 or GED",
  "College 1–3 years",
  "College 4 years or more",
].map((label, index) => ({
  value: String(index + 1),
  label,
}));

const incomeOptions = [
  "Less than $10,000",
  "$10,000–$14,999",
  "$15,000–$19,999",
  "$20,000–$24,999",
  "$25,000–$34,999",
  "$35,000–$49,999",
  "$50,000–$74,999",
  "$75,000 or more",
].map((label, index) => ({
  value: String(index + 1),
  label,
}));

const generalHealthOptions = [
  { value: "1", label: "Excellent" },
  { value: "2", label: "Very good" },
  { value: "3", label: "Good" },
  { value: "4", label: "Fair" },
  { value: "5", label: "Poor" },
];

const sexOptions = [
  { value: "0", label: "Female" },
  { value: "1", label: "Male" },
];

const fields = [
  {
    title: "Medical History",
    description: "Previous health conditions and medical indicators.",
    items: [
      { name: "HighBP", label: "High Blood Pressure", options: yesNo },
      { name: "HighChol", label: "High Cholesterol", options: yesNo },
      {
        name: "CholCheck",
        label: "Cholesterol Check in Last 5 Years",
        options: yesNo,
      },
      { name: "Stroke", label: "History of Stroke", options: yesNo },
      {
        name: "HeartDiseaseorAttack",
        label: "Heart Disease or Heart Attack History",
        options: yesNo,
      },
    ],
  },
  {
    title: "Lifestyle & Habits",
    description: "Lifestyle factors used by the screening model.",
    items: [
      {
        name: "Smoker",
        label: "Smoked at Least 100 Cigarettes in Lifetime",
        options: yesNo,
      },
      { name: "PhysActivity", label: "Physical Activity", options: yesNo },
      {
        name: "Fruits",
        label: "Consume Fruit at Least Once Daily",
        options: yesNo,
      },
      {
        name: "Veggies",
        label: "Consume Vegetables at Least Once Daily",
        options: yesNo,
      },
      {
        name: "HvyAlcoholConsump",
        label: "Heavy Alcohol Consumption",
        options: yesNo,
      },
    ],
  },
  {
    title: "Healthcare Access",
    description: "Healthcare availability and affordability.",
    items: [
      {
        name: "AnyHealthcare",
        label: "Any Healthcare Coverage",
        options: yesNo,
      },
      {
        name: "NoDocbcCost",
        label: "Could Not See Doctor Due to Cost",
        options: yesNo,
      },
    ],
  },
  {
    title: "Health Measurements",
    description: "General health and physical measurements.",
    items: [
      {
        name: "BMI",
        label: "BMI",
        min: 12,
        max: 98,
        placeholder: "Enter BMI (12–98)",
      },
      {
        name: "GenHlth",
        label: "General Health",
        options: generalHealthOptions,
      },
      {
        name: "MentHlth",
        label: "Mental Health (Unhealthy Days)",
        min: 0,
        max: 30,
      },
      {
        name: "PhysHlth",
        label: "Physical Health (Unhealthy Days)",
        min: 0,
        max: 30,
      },
      {
        name: "DiffWalk",
        label: "Difficulty Walking or Climbing Stairs",
        options: yesNo,
      },
    ],
  },
  {
    title: "Demographic Information",
    description: "Age, sex, education and income categories.",
    items: [
      { name: "Sex", label: "Sex", options: sexOptions },
      { name: "Age", label: "Age Group", options: ageOptions },
      {
        name: "Education",
        label: "Education Level",
        options: educationOptions,
      },
      {
        name: "Income",
        label: "Annual Household Income",
        options: incomeOptions,
      },
    ],
  },
];

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:border-teal-400 dark:focus:ring-teal-950";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200";

const fieldHelp: Record<string, string> = {
  HighBP: "Kya aapko doctor ne high blood pressure bataya hai?",
  HighChol: "Kya aapka cholesterol level high raha hai?",
  CholCheck: "Kya pichhle 5 saal mein cholesterol test hua hai?",
  BMI: "BMI height aur weight se calculate hota hai. Apni measured BMI value enter karein.",
  Smoker: "Iska matlab life mein total 100 ya usse zyada cigarettes smoke ki hain.",
  Stroke: "Kya kabhi stroke hua hai?",
  HeartDiseaseorAttack: "Kya kabhi heart disease ya heart attack diagnose hua hai?",
  PhysActivity: "Kya pichhle 30 din mein regular physical activity ki hai?",
  Fruits: "Kya aap roz kam se kam ek baar fruit khate hain?",
  Veggies: "Kya aap roz kam se kam ek baar vegetables khate hain?",
  HvyAlcoholConsump: "Agar unsure hain, guess na karein; apne actual alcohol use ke basis par answer dein.",
  AnyHealthcare: "Kya aapke paas health insurance ya healthcare coverage hai?",
  NoDocbcCost: "Kya paise ki wajah se doctor ko nahi dikha paaye?",
  GenHlth: "Apni overall health ko Excellent se Poor tak rate karein.",
  MentHlth: "Pichhle 30 din mein kitne din mental health achhi nahi thi? (0–30)",
  PhysHlth: "Pichhle 30 din mein kitne din physical health achhi nahi thi? (0–30)",
  DiffWalk: "Kya chalne ya stairs chadhne mein dikkat hoti hai?",
  Sex: "Model ke original dataset mein diye gaye sex category ko select karein.",
  Age: "Apni current age ke matching age group ko choose karein.",
  Education: "Apni highest completed education category select karein.",
  Income: "Dataset category ke mutabik annual household income select karein.",
};

const isChoiceField = (options: { value: string; label: string }[]) =>
  options.length === 2 &&
  options.some((option) => option.label === "Yes") &&
  options.some((option) => option.label === "No");

function getAgeGroup(age: number): string {
  if (!Number.isFinite(age) || age < 18) return "";
  if (age <= 24) return "1";
  if (age <= 79) return String(Math.floor((age - 25) / 5) + 2);
  return "13";
}

export default function DiabetesPrediction() {
  const [form, setForm] = useState<FormValues>(initialForm);
  const [prediction, setPrediction] = useState<DiabetesResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [autoFilledForm, setAutoFilledForm] =
    useState<FormValues>(initialForm);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileMessage, setProfileMessage] = useState("");

  useEffect(() => {
    const loadHealthAssessment = async () => {
      try {
        const response =
          await apiRequest<AssessmentHistoryResponse>(
            "/health-assessments/history?page=1&page_size=1"
          );

        const latest = response.assessments?.[0]?.health_data;

        if (!latest) {
          setProfileMessage(
            "No Health Assessment found. Please enter Age, Sex and BMI manually."
          );
          return;
        }

        const age = Number(latest.age);
        const bmi = Number(latest.bmi);
        const sex = latest.sex?.toLowerCase();

        const values: FormValues = {
          ...initialForm,
          Age: getAgeGroup(age),
          Sex:
            sex === "female"
              ? "0"
              : sex === "male"
                ? "1"
                : "",
          BMI:
            Number.isFinite(bmi) && bmi >= 12 && bmi <= 98
              ? String(Math.round(bmi))
              : "",
        };

        setForm((previous) => ({
          ...previous,
          ...values,
        }));

        setAutoFilledForm(values);

        setProfileMessage(
          "Age, Sex and BMI loaded from your latest Health Assessment. You can edit these values."
        );
      } catch {
        setProfileMessage(
          "Could not load Health Assessment. Enter Age, Sex and BMI manually."
        );
      } finally {
        setProfileLoading(false);
      }
    };

    loadHealthAssessment();
  }, []);

  const updateField = (name: string, value: string) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setPrediction(null);
    setError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setPrediction(null);

    const requiredFields = Object.keys(initialForm);

    const missingField = requiredFields.find(
      (key) => form[key] === ""
    );

    if (missingField) {
      setError(`Please complete the ${missingField} field.`);
      return;
    }

    const numericValues = Object.fromEntries(
      requiredFields.map((key) => [key, Number(form[key])])
    );

    const payload = {
      HighBP: numericValues.HighBP,
      HighChol: numericValues.HighChol,
      CholCheck: numericValues.CholCheck,
      BMI: numericValues.BMI,
      Smoker: numericValues.Smoker,
      Stroke: numericValues.Stroke,
      HeartDiseaseorAttack: numericValues.HeartDiseaseorAttack,
      PhysActivity: numericValues.PhysActivity,
      Fruits: numericValues.Fruits,
      Veggies: numericValues.Veggies,
      HvyAlcoholConsump: numericValues.HvyAlcoholConsump,
      AnyHealthcare: numericValues.AnyHealthcare,
      NoDocbcCost: numericValues.NoDocbcCost,
      GenHlth: numericValues.GenHlth,
      MentHlth: numericValues.MentHlth,
      PhysHlth: numericValues.PhysHlth,
      DiffWalk: numericValues.DiffWalk,
      Sex: numericValues.Sex,
      Age: numericValues.Age,
      Education: numericValues.Education,
      Income: numericValues.Income,
    };

    setLoading(true);

    try {
      const response = await apiRequest<DiabetesResponse>(
        "/diabetes-predictions/",
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );

      setPrediction(response);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Diabetes prediction could not be completed."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({ ...autoFilledForm });
    setPrediction(null);
    setError("");
  };

  const probabilityPercent = prediction
    ? Math.min(100, Math.max(0, prediction.probability * 100))
    : 0;

  const thresholdPercent = prediction
    ? Math.min(100, Math.max(0, prediction.threshold * 100))
    : 0;

  return (
    <div className="health-assessment-page space-y-6">
      <section className="dashboard-welcome">
        <div>
          <p className="page-eyebrow">VITALENS AI / AI SCREENING</p>
          <h1>
            Diabetes <span>Prediction</span>
          </h1>
          <p className="page-description">
            Review health, lifestyle and demographic indicators with an AI-based diabetes screening model.
          </p>
        </div>

        <div className="dashboard-date">
          <Activity size={17} />
          <span>Diabetes Screening</span>
        </div>
      </section>

      <section className="ha-card">
        <div className="ha-step-heading">
          <div className="ha-step-icon">
            <HeartPulse size={25} />
          </div>
          <div>
            <h3>Diabetes Health Assessment</h3>
            <p>21 inputs · 5 sections · Your entries stay editable</p>
          </div>
        </div>

        <div className="mb-6 flex gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
          <Info
            size={19}
            className="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400"
          />
          <p className="text-sm leading-6 text-blue-800 dark:text-blue-300">
            Enter accurate information based on your health history.
            Do not guess medical measurements or health details.
          </p>
        </div>

        <div className="mb-6 flex gap-3 rounded-2xl border border-teal-200 bg-teal-50/80 p-4 dark:border-teal-900 dark:bg-teal-950/30">
          <Info
            size={19}
            className="mt-0.5 shrink-0 text-teal-600 dark:text-teal-400"
          />
          <div className="text-sm leading-6 text-teal-900 dark:text-teal-200">
            <p className="font-semibold">
              Health Assessment Integration
            </p>
            <p>
              {profileLoading
                ? "Loading your latest Health Assessment..."
                : profileMessage}
            </p>
            <p className="mt-1">
              Auto-filled values remain editable. BMI is rounded to
              the nearest whole number because this model requires
              integer BMI.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {fields.map((group) => (
            <div
              key={group.title}
              className="border-t border-gray-200 pt-6 first:border-0 first:pt-0 dark:border-gray-700"
            >
              <div className="mb-1 flex items-center gap-3">
                <span className="h-6 w-1 rounded-full bg-gradient-to-b from-teal-500 to-cyan-500" />
                <h3 className="font-semibold tracking-tight text-slate-900 dark:text-white">
                  {group.title}
                </h3>
              </div>

              <p className="mb-5 mt-1 text-sm text-gray-500 dark:text-gray-400">
                {group.description}
              </p>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {group.items.map((item) => {
                  const name = item.name;
                  const value = form[name];

                  return (
                    <div key={name}>
                      <label className={labelClass} htmlFor={name}>
                        {item.label}

                        {["Age", "Sex", "BMI"].includes(name) && (
                          <span className="ml-2 inline-flex rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                            Auto-fill supported
                          </span>
                        )}
                      </label>

                      {"options" in item && item.options ? (
                        isChoiceField(item.options) ? (
                          <div
                            role="group"
                            aria-label={item.label}
                            className="grid grid-cols-2 gap-3"
                          >
                            {item.options.map((option) => {
                              const selected = value === option.value;

                              return (
                                <button
                                  key={option.value}
                                  type="button"
                                  aria-pressed={selected}
                                  onClick={() =>
                                    updateField(name, option.value)
                                  }
                                  className={`min-h-[52px] rounded-xl border px-4 py-3 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 dark:focus:ring-offset-gray-900 ${
                                    selected
                                      ? "border-teal-500 bg-teal-50 text-teal-800 shadow-sm ring-1 ring-teal-500 dark:border-teal-400 dark:bg-teal-950/60 dark:text-teal-200"
                                      : "border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:bg-teal-50/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-teal-700 dark:hover:bg-teal-950/30"
                                  }`}
                                >
                                  <span className="flex items-center justify-center gap-2">
                                    <span
                                      className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                                        selected
                                          ? "border-teal-600 bg-teal-600 dark:border-teal-400 dark:bg-teal-400"
                                          : "border-slate-300 dark:border-slate-600"
                                      }`}
                                    >
                                      {selected && (
                                        <span className="h-1.5 w-1.5 rounded-full bg-white dark:bg-slate-950" />
                                      )}
                                    </span>
                                    {option.label}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="relative">
                            <select
                              id={name}
                              value={value}
                              required
                              onChange={(e) =>
                                updateField(name, e.target.value)
                              }
                              className={`${inputClass} min-h-[48px] cursor-pointer appearance-none pr-10`}
                            >
                              <option value="">Select an option</option>
                              {item.options.map((option) => (
                                <option
                                  key={option.value}
                                  value={option.value}
                                >
                                  {option.label}
                                </option>
                              ))}
                            </select>

                            <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-slate-400">
                              <svg
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                className="h-4 w-4"
                                aria-hidden="true"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M5.22 7.22a.75.75 0 0 1 1.06 0L10 10.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.28a.75.75 0 0 1 0-1.06Z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </span>
                          </div>
                        )
                      ) : (
                        <input
                          id={name}
                          type="number"
                          min={"min" in item ? item.min : undefined}
                          max={"max" in item ? item.max : undefined}
                          step="1"
                          required
                          value={value}
                          placeholder={
                            "placeholder" in item
                              ? item.placeholder
                              : "Enter value"
                          }
                          onChange={(e) =>
                            updateField(name, e.target.value)
                          }
                          className={`${inputClass} min-h-[48px]`}
                        />
                      )}

                      <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                        {fieldHelp[name]}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {error && (
            <div
              role="alert"
              className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
            >
              <AlertCircle size={19} className="shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-3 border-t border-gray-200 pt-6 dark:border-gray-700">
            <button
              type="submit"
              disabled={loading || profileLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-6 py-3 font-semibold text-white shadow-sm shadow-teal-900/10 transition hover:from-teal-700 hover:to-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Activity size={18} />
                  Predict Diabetes
                </>
              )}
            </button>

            <button
              type="button"
              onClick={resetForm}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-300 px-5 py-3 font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <RotateCcw size={17} />
              Reset Form
            </button>
          </div>

          <p className="rounded-xl bg-slate-50 px-4 py-3 text-xs leading-5 text-slate-500 dark:bg-slate-900/70 dark:text-slate-400">
            This tool provides an AI model screening result only. It cannot diagnose diabetes or replace a blood glucose test or advice from a qualified healthcare professional.
          </p>
        </form>
      </section>

      {prediction && (
        <section aria-live="polite" className="ha-card space-y-5">
          <div className="ha-step-heading">
            <div className="ha-step-icon">
              <Activity size={24} />
            </div>
            <div>
              <h3>Diabetes Prediction Result</h3>
              <p>Response received from the Diabetes model</p>
            </div>
          </div>

          <div
            className={`rounded-xl border p-5 ${
              prediction.prediction === 1
                ? "border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30"
                : "border-green-300 bg-green-50 dark:border-green-900 dark:bg-green-950/30"
            }`}
          >
            <div className="flex items-center gap-3">
              {prediction.prediction === 1 ? (
                <AlertTriangle
                  size={27}
                  className="text-amber-600 dark:text-amber-400"
                />
              ) : (
                <CheckCircle2
                  size={27}
                  className="text-green-600 dark:text-green-400"
                />
              )}

              <div>
                <h4 className="font-bold text-gray-900 dark:text-white">
                  {prediction.result}
                </h4>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  Model output: {prediction.prediction}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-700">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="font-semibold text-gray-800 dark:text-gray-200">
                Positive-class model probability
              </span>
              <span className="text-xl font-bold text-teal-700 dark:text-teal-300">
                {probabilityPercent.toFixed(2)}%
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 transition-all duration-700"
                style={{ width: `${probabilityPercent}%` }}
              />
            </div>

            <div className="mt-4 flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
              <span>Model decision threshold</span>
              <strong className="text-gray-900 dark:text-white">
                {(prediction.threshold * 100).toFixed(2)}%
              </strong>
            </div>

            <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
              <div
                className="h-full rounded-full bg-blue-500"
                style={{ width: `${thresholdPercent}%` }}
              />
            </div>

            <p className="mt-3 text-xs leading-5 text-gray-500 dark:text-gray-400">
              The model compares its positive-class probability with
              its configured threshold to produce the prediction.
              This probability is not a clinically validated personal
              risk.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-900">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Model Name
              </p>
              <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                {prediction.model_name}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-900">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Model Version
              </p>
              <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                {prediction.model_version}
              </p>
            </div>
          </div>

          <div className="flex gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
            <ShieldCheck
              size={20}
              className="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400"
            />
            <p className="text-sm leading-6 text-blue-800 dark:text-blue-300">
              {prediction.disclaimer}
            </p>
          </div>

          <button
            type="button"
            onClick={resetForm}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-300 px-5 py-3 font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <RotateCcw size={17} />
            New Prediction
          </button>
        </section>
      )}
    </div>
  );
}