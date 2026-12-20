
import { useState, useEffect, type ReactNode } from "react";
import {
  Activity, HeartPulse, UserRound, ClipboardList,
  ShieldCheck, ArrowLeft, ArrowRight, Check,
  CheckCircle2, Moon, Stethoscope, Ruler, Scale,
  CircleCheck
} from "lucide-react";

const steps = [
  { title: "Personal Details", subtitle: "Tell us a little about yourself.", icon: UserRound },
  { title: "Body Measurements", subtitle: "Let's understand your body measurements.", icon: Ruler },
  { title: "Health Readings", subtitle: "Add your recent health readings.", icon: HeartPulse },
  { title: "Lifestyle", subtitle: "Tell us about your daily habits.", icon: Moon },
  { title: "Medical History", subtitle: "Share your medical and family history.", icon: Stethoscope },
  { title: "Review & Submit", subtitle: "Review your answers before completing.", icon: ClipboardList },
];

const familyOptions = [
  "Heart disease", "Diabetes", "High blood pressure",
  "Stroke", "Kidney problems", "Other",
];

const initialData = {
  age: "",
  gender: "",
  height: "",
  weight: "",
  systolic: "",
  diastolic: "",
  heartRate: "",
  activity: "",
  sleep: "",
  smoking: "",
  conditions: "",
  familyHistory: "",
  familyIssues: [] as string[],
  otherFamilyIssue: "",
  consent: false,
};

type FormData = typeof initialData;

function QuestionCard({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="ha-question-card">
      <div className="ha-question-heading">
        <h3>{title}</h3>
        <span>{number}</span>
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  required = false,
  help,
  children,
}: {
  label: string;
  required?: boolean;
  help?: string;
  children: ReactNode;
}) {
  return (
    <div className="ha-field">
      <label className="ha-label">
        {label} {required && <span className="ha-required">*</span>}
      </label>
      {children}
      {help && <p className="ha-help">{help}</p>}
    </div>
  );
}

export default function HealthAssessment() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>(initialData);
  const [error, setError] = useState("");
  const [completed, setCompleted] = useState(false);
  const [direction, setDirection] = useState("forward");

  const update = (key: keyof FormData, value: string | boolean | string[]) => {
    setData((old) => ({ ...old, [key]: value }));
  };
   
    useEffect(() => {
    try {
      sessionStorage.setItem(
        "vitalens_health_assessment_draft",
        JSON.stringify({
          age: data.age,
          gender: data.gender,
          systolic: data.systolic,
        })
      );
    } catch {
      // Storage unavailable
    }
  }, [data.age, data.gender, data.systolic]);
  
  const height = Number(data.height);
  const weight = Number(data.weight);
  const bmi =
    height > 0 && weight > 0
      ? (weight / ((height / 100) ** 2)).toFixed(1)
      : "--";

  const progress = Math.round(((step + 1) / steps.length) * 100);

  const validate = () => {
    if (step === 0) {
      if (!data.age || !data.gender) {
        return "Please complete all required personal details.";
      }
      if (Number(data.age) < 18 || Number(data.age) > 120) {
        return "Please enter an age between 18 and 120 years.";
      }
    }

    if (step === 1) {
      if (!data.height || !data.weight) {
        return "Please enter both your height and weight.";
      }
      if (height < 50 || height > 250 || weight < 10 || weight > 350) {
        return "Please check your height and weight values.";
      }
    }

    if (step === 2) {
      const systolic = Number(data.systolic);
      const diastolic = Number(data.diastolic);
      const heartRate = Number(data.heartRate);

      if (data.systolic && (systolic < 50 || systolic > 260)) {
        return "Please check your upper blood pressure reading.";
      }
      if (data.diastolic && (diastolic < 30 || diastolic > 160)) {
        return "Please check your lower blood pressure reading.";
      }
      if (data.systolic && data.diastolic && systolic <= diastolic) {
        return "Upper blood pressure should be higher than lower pressure.";
      }
      if (data.heartRate && (heartRate < 30 || heartRate > 220)) {
        return "Please check your heart rate reading.";
      }
    }

    if (step === 3) {
      if (!data.activity || !data.sleep || !data.smoking) {
        return "Please complete all lifestyle questions.";
      }
      if (Number(data.sleep) < 1 || Number(data.sleep) > 24) {
        return "Please enter sleep hours between 1 and 24.";
      }
    }

    if (step === 4) {
      if (!data.conditions.trim() || !data.familyHistory) {
        return "Please complete your medical history.";
      }
      if (data.familyHistory === "Yes" && data.familyIssues.length === 0) {
        return "Please select at least one family health condition.";
      }
      if (
        data.familyIssues.includes("Other") &&
        !data.otherFamilyIssue.trim()
      ) {
        return "Please describe the other family health condition.";
      }
    }

    if (step === 5 && !data.consent) {
      return "Please confirm your information before submitting.";
    }

    return "";
  };

  const goToStep = (nextStep: number) => {
    setDirection(nextStep > step ? "forward" : "back");
    setStep(nextStep);
    setError("");
  };

  const next = () => {
    const message = validate();
    if (message) {
      setError(message);
      return;
    }
    if (step < 5) goToStep(step + 1);
  };

  const back = () => {
    if (step > 0) goToStep(step - 1);
  };

  const toggleFamilyIssue = (option: string) => {
    const selected = data.familyIssues.includes(option);
    update(
      "familyIssues",
      selected
        ? data.familyIssues.filter((item) => item !== option)
        : [...data.familyIssues, option]
    );
  };

  const input = (
    key: keyof FormData,
    placeholder: string,
    type = "text"
  ) => (
    <input
      className="ha-input"
      type={type}
      placeholder={placeholder}
      value={String(data[key])}
      min={type === "number" ? 0 : undefined}
      onChange={(e) => update(key, e.target.value)}
    />
  );

  const select = (
    key: keyof FormData,
    placeholder: string,
    options: string[]
  ) => (
    <select
      className="ha-input"
      value={String(data[key])}
      onChange={(e) => update(key, e.target.value)}
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option} value={option}>{option}</option>
      ))}
    </select>
  );

  const choiceButtons = (
    key: keyof FormData,
    options: string[]
  ) => (
    <div className="ha-choice-grid">
      {options.map((option) => (
        <button
          type="button"
          key={option}
          className={`ha-choice-button ${
            data[key] === option ? "selected" : ""
          }`}
          onClick={() => update(key, option)}
        >
          <span>{option}</span>
          {data[key] === option && <CheckCircle2 size={19} />}
        </button>
      ))}
    </div>
  );

  if (completed) {
    return (
      <div className="health-assessment-page">
        <div className="ha-complete-card">
          <div className="ha-complete-icon">
            <CheckCircle2 size={48} />
          </div>
          <h2>Assessment Completed!</h2>
          <p>
            Your answers have been reviewed. They are currently held only
            in this browser session and have not been saved to a server.
          </p>
          <div className="ha-complete-summary">
            <div><span>Age</span><strong>{data.age} years</strong></div>
            <div><span>Gender</span><strong>{data.gender}</strong></div>
            <div><span>Height</span><strong>{data.height} cm</strong></div>
            <div><span>Weight</span><strong>{data.weight} kg</strong></div>
            <div><span>BMI</span><strong>{bmi}</strong></div>
          </div>
          <button
            className="ha-primary-button"
            onClick={() => {
              setData(initialData);
              setStep(0);
              setCompleted(false);
              setError("");
            }}
          >
            Start New Assessment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="health-assessment-page">
      <div className="ha-page-heading">
        <div>
          <p className="ha-eyebrow">VITALENS AI / HEALTH TOOLS</p>
          <h1>General Health <span>Assessment</span></h1>
          <p>Let's understand your health, one step at a time.</p>
        </div>
        <div className="ha-page-progress">
          <Activity size={18} />
          <span>{step + 1} of 6 steps</span>
        </div>
      </div>

      <div className="ha-main-layout">
        <aside className="ha-stepper">
          <div className="ha-stepper-heading">
            <h3>Your Assessment</h3>
            <p>Complete all steps to finish.</p>
          </div>

          <div className="ha-step-list">
            {steps.map((item, index) => {
              const Icon = item.icon;
              const isActive = step === index;
              const isDone = step > index;

              return (
                <button
                  type="button"
                  key={item.title}
                  className={`ha-step-item ${
                    isActive ? "active" : ""
                  } ${isDone ? "done" : ""}`}
                  onClick={() => {
                    if (index < step) goToStep(index);
                  }}
                  disabled={index > step}
                >
                  <span className="ha-step-marker">
                    {isDone ? <Check size={17} /> : <Icon size={17} />}
                  </span>
                  <span className="ha-step-copy">
                    <strong>{item.title}</strong>
                    <small>
                      {isDone ? "Completed" : isActive ? "In progress" : "Upcoming"}
                    </small>
                  </span>
                  {isActive && <span className="ha-active-dot" />}
                </button>
              );
            })}
          </div>

          <div className="ha-stepper-footer">
            <ShieldCheck size={18} />
            <span>Your information stays private in this session.</span>
          </div>
        </aside>

        <main className="ha-form-panel">
          <div className="ha-form-top">
            <div>
              <span className="ha-form-kicker">STEP {String(step + 1).padStart(2, "0")}</span>
              <h2>{steps[step].title}</h2>
              <p>{steps[step].subtitle}</p>
            </div>
            <strong className="ha-progress-percent">{progress}%</strong>
          </div>

          <div className="ha-progress-track">
            <div
              className="ha-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div
            key={step}
            className={`ha-sliding-content ${direction === "back" ? "slide-back" : ""}`}
          >
            {step === 0 && (
              <>
                <QuestionCard number="01" title="What is your age?">
                  <Field label="Your age" required help="You must be 18 or older to use this assessment.">
                    {input("age", "Please enter your age", "number")}
                  </Field>
                </QuestionCard>

                <QuestionCard number="02" title="What is your gender?">
                  {choiceButtons("gender", ["Male", "Female", "Other", "Prefer not to say"])}
                </QuestionCard>
              </>
            )}

            {step === 1 && (
              <>
                <QuestionCard number="01" title="What is your height?">
                  <Field label="Height in centimetres" required>
                    {input("height", "Example: 175 cm", "number")}
                  </Field>
                </QuestionCard>

                <QuestionCard number="02" title="What is your current weight?">
                  <Field label="Weight in kilograms" required>
                    {input("weight", "Example: 70 kg", "number")}
                  </Field>
                </QuestionCard>

                <div className="ha-bmi-card">
                  <div className="ha-bmi-icon"><Scale size={22} /></div>
                  <div>
                    <span>Estimated Body Mass Index</span>
                    <strong>{bmi}</strong>
                    <small>BMI is a screening measure, not a diagnosis.</small>
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <QuestionCard number="01" title="What is your blood pressure?">
                  <div className="ha-fields">
                    <Field label="Upper blood pressure (Systolic)" help="Optional. Example: 120">
                      {input("systolic", "Example: 120", "number")}
                    </Field>
                    <Field label="Lower blood pressure (Diastolic)" help="Optional. Example: 80">
                      {input("diastolic", "Example: 80", "number")}
                    </Field>
                  </div>
                </QuestionCard>

                <QuestionCard number="02" title="What is your resting heart rate?">
                  <Field label="Heart rate in beats per minute" help="Optional. Leave blank if you have not measured it.">
                    {input("heartRate", "Example: 72 BPM", "number")}
                  </Field>
                </QuestionCard>

                <p className="ha-info-note">
                  <HeartPulse size={18} />
                  Don't guess your readings. Leave them blank if you haven't measured them.
                </p>
              </>
            )}

            {step === 3 && (
              <>
                <QuestionCard number="01" title="How active are you in a normal week?">
                  {choiceButtons("activity", [
                    "Mostly sitting", "Light activity",
                    "Moderate activity", "Very active",
                  ])}
                </QuestionCard>

                <QuestionCard number="02" title="How many hours do you usually sleep?">
                  <Field label="Sleep hours per day" required>
                    {input("sleep", "Example: 7 hours", "number")}
                  </Field>
                </QuestionCard>

                <QuestionCard number="03" title="Do you currently smoke?">
                  {choiceButtons("smoking", [
                    "Never smoked", "Used to smoke", "Currently smoke",
                  ])}
                </QuestionCard>
              </>
            )}

            {step === 4 && (
              <>
                <QuestionCard number="01" title="Do you have any known health problems?">
                  <Field
                    label="Your medical conditions"
                    required
                    help="Write the condition names, or write 'None' if you have no known conditions."
                  >
                    <textarea
                      className="ha-input ha-textarea"
                      placeholder="Example: Diabetes, asthma, high blood pressure, or None"
                      value={data.conditions}
                      onChange={(e) => update("conditions", e.target.value)}
                    />
                  </Field>
                </QuestionCard>

                <QuestionCard number="02" title="Is there a family history of health problems?">
                  {choiceButtons("familyHistory", ["Yes", "No", "Not sure"])}
                  {data.familyHistory === "Yes" && (
                    <div className="ha-family-section">
                      <p className="ha-label">Select all that apply <span className="ha-required">*</span></p>
                      <div className="ha-checkbox-grid">
                        {familyOptions.map((option) => (
                          <label key={option} className="ha-checkbox-option">
                            <input
                              type="checkbox"
                              checked={data.familyIssues.includes(option)}
                              onChange={() => toggleFamilyIssue(option)}
                            />
                            <span>{option}</span>
                          </label>
                        ))}
                      </div>

                      {data.familyIssues.includes("Other") && (
                        <Field label="Please name the other condition" required>
                          <input
                            className="ha-input"
                            placeholder="Enter condition name"
                            value={data.otherFamilyIssue}
                            onChange={(e) => update("otherFamilyIssue", e.target.value)}
                          />
                        </Field>
                      )}
                    </div>
                  )}
                </QuestionCard>
              </>
            )}

            {step === 5 && (
              <>
                <QuestionCard number="01" title="Review your personal details">
                  <div className="ha-review-grid">
                    <div><span>Age</span><strong>{data.age} years</strong></div>
                    <div><span>Gender</span><strong>{data.gender}</strong></div>
                    <div><span>Height</span><strong>{data.height} cm</strong></div>
                    <div><span>Weight</span><strong>{data.weight} kg</strong></div>
                    <div><span>BMI</span><strong>{bmi}</strong></div>
                  </div>
                </QuestionCard>

                <QuestionCard number="02" title="Review your health information">
                  <div className="ha-review-grid">
                    <div><span>Blood pressure</span><strong>{data.systolic && data.diastolic ? `${data.systolic}/${data.diastolic}` : "Not provided"}</strong></div>
                    <div><span>Heart rate</span><strong>{data.heartRate || "Not provided"}</strong></div>
                    <div><span>Activity</span><strong>{data.activity}</strong></div>
                    <div><span>Sleep</span><strong>{data.sleep} hours</strong></div>
                    <div><span>Smoking</span><strong>{data.smoking}</strong></div>
                    <div><span>Medical conditions</span><strong>{data.conditions}</strong></div>
                    <div><span>Family history</span><strong>{data.familyHistory}</strong></div>
                    <div><span>Family conditions</span><strong>{data.familyIssues.join(", ") || "None selected"}</strong></div>
                  </div>
                </QuestionCard>

                <label className="ha-consent">
                  <input
                    type="checkbox"
                    checked={data.consent}
                    onChange={(e) => update("consent", e.target.checked)}
                  />
                  <span>
                    I confirm that these answers are accurate to the best of my knowledge and agree to use them for this assessment.
                    <b className="ha-required"> *</b>
                  </span>
                </label>
              </>
            )}
          </div>

          {error && <p className="ha-error" role="alert">{error}</p>}

          <div className="ha-actions">
            <button
              className="ha-back-button"
              onClick={back}
              disabled={step === 0}
            >
              <ArrowLeft size={18} /> Back
            </button>

            {step < 5 ? (
              <button className="ha-primary-button" onClick={next}>
                Next Step <ArrowRight size={18} />
              </button>
            ) : (
              <button
                className="ha-primary-button"
                onClick={() => {
                  const message = validate();
                  if (message) setError(message);
                  else {
                    setError("");
                    setCompleted(true);
                  }
                }}
              >
                Complete Assessment <Check size={18} />
              </button>
            )}
          </div>
        </main>
      </div>

      <p className="ha-footer-note">
        <ShieldCheck size={16} />
        This is a general information form, not a medical diagnosis.
      </p>
    </div>
  );
}
