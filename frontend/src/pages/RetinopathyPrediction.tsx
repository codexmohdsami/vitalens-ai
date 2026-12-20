
import { useEffect, useState, type ChangeEvent } from "react";
import {
  Activity,
  Eye,
  Upload,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Info,
  FileImage,
  X,
} from "lucide-react";
import { apiRequest } from "../services/api";

interface RetinopathyResponse {
  id: string;
  prediction: number;
  grade: string;
  probabilities: Record<string, number>;
  model_version: string;
  disclaimer: string;
}

const CLASS_NAMES = [
  "No DR",
  "Mild",
  "Moderate",
  "Severe",
  "Proliferative DR",
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;


export default function RetinopathyPrediction() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [prediction, setPrediction] =
    useState<RetinopathyResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    setError("");
    setPrediction(null);

    if (!["image/jpeg", "image/png"].includes(selectedFile.type)) {
      setError("Only JPEG and PNG images are allowed.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("Image size must not exceed 10 MB.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const removeImage = () => {
    setFile(null);
    setPreview("");
    setPrediction(null);
    setError("");
  };

  const handleSubmit = async () => {
    if (!file) {
      setError("Please select a retinal image first.");
      return;
    }

    setLoading(true);
    setError("");
    setPrediction(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await apiRequest<RetinopathyResponse>(
        "/retinopathy-predictions/",
        {
          method: "POST",
          body: formData,
        }
      );

      setPrediction(response);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Retinopathy prediction failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setPreview("");
    setPrediction(null);
    setError("");
  };

  const confidence = prediction
    ? (prediction.probabilities[prediction.grade] ?? 0) * 100
    : 0;

  const getGradeColor = (grade: string) => {
    if (grade === "No DR") {
      return "border-green-300 bg-green-50 dark:border-green-900 dark:bg-green-950/30";
    }

    if (grade === "Mild" || grade === "Moderate") {
      return "border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30";
    }

    return "border-red-300 bg-red-50 dark:border-red-900 dark:bg-red-950/30";
  };

  return (
    <div className="health-assessment-page space-y-6">
      {/* Page Header */}
      <section className="dashboard-welcome">
        <div>
          <p className="page-eyebrow">VITALENS AI / AI PREDICTION</p>
          <h1>
            Diabetic Retinopathy <span>Detection</span>
          </h1>
          <p className="page-description">
            Upload a retinal fundus image for AI-based diabetic
            retinopathy grade classification.
          </p>
        </div>

        <div className="dashboard-date">
          <Eye size={18} />
          <span>Retinal Analysis</span>
        </div>
      </section>

      {/* Upload Section */}
      <section className="ha-card space-y-6">
        <div className="ha-step-heading">
          <div className="ha-step-icon">
            <Eye size={25} />
          </div>
          <div>
            <h3>Retinal Image Analysis</h3>
            <p>Upload an image to start the prediction process.</p>
          </div>
        </div>

        <div className="flex gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
          <Info
            size={20}
            className="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400"
          />
          <p className="text-sm leading-6 text-blue-800 dark:text-blue-300">
            Upload a clear retinal fundus image captured using a retinal camera. Supported formats: JPEG and PNG. Maximum file size: 10 MB. Avoid blurry, dark or cropped images.
          </p>
        </div>

        {!preview ? (
          <label className="flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-teal-300 bg-teal-50/50 p-8 text-center transition hover:border-teal-500 hover:bg-teal-50 dark:border-teal-900 dark:bg-gray-900 dark:hover:bg-teal-950/30">
            <div className="mb-4 rounded-full bg-teal-100 p-4 dark:bg-teal-950">
              <Upload
                size={30}
                className="text-teal-600 dark:text-teal-400"
              />
            </div>

            <h3 className="font-semibold text-gray-900 dark:text-white">
              Upload Retinal Fundus Image
            </h3>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Click to browse or select a retinal image from your device.
            </p>

            <span className="mt-4 rounded-lg bg-gradient-to-r from-teal-600 to-cyan-600 px-5 py-2.5 text-sm font-semibold text-white">
              Choose Image
            </span>

            <span className="mt-3 text-xs text-gray-400">
              JPEG / PNG · Maximum 10 MB
            </span>

            <input
              type="file"
              accept="image/jpeg,image/png"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-700">
                <div className="flex items-center gap-2">
                  <ImageIcon size={18} />
                  <span className="font-semibold text-gray-900 dark:text-white">
                    Image Preview
                  </span>
                </div>

                <button
                  type="button"
                  onClick={removeImage}
                  disabled={loading}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-red-500 dark:hover:bg-gray-800"
                  aria-label="Remove image"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="flex min-h-64 items-center justify-center bg-gray-100 p-4 dark:bg-gray-950">
                <img
                  src={preview}
                  alt="Uploaded retinal image preview"
                  className="max-h-80 max-w-full rounded-lg object-contain"
                />
              </div>

              <div className="flex items-center gap-3 p-4">
                <FileImage className="shrink-0 text-teal-500" size={22} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                    {file?.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {file ? (file.size / (1024 * 1024)).toFixed(2) : "0"} MB
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-center rounded-2xl border border-gray-200 p-6 dark:border-gray-700">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-teal-100 dark:bg-teal-950">
                <Activity
                  size={28}
                  className="text-teal-600 dark:text-teal-400"
                />
              </div>

              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Image Ready for Analysis
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                Your retinal image is selected. Start the AI analysis
                to receive the predicted grade and class probabilities.
              </p>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading || !file}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-6 py-3 font-semibold text-white transition hover:from-teal-700 hover:to-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Analyzing Image...
                  </>
                ) : (
                  <>
                    <Eye size={19} />
                    Analyze Retinal Image
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={resetForm}
                disabled={loading}
                className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-5 py-3 font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <RotateCcw size={17} />
                Reset
              </button>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
          >
            <AlertCircle size={20} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}
      </section>

      {/* Prediction Result */}
      {prediction && (
        <section aria-live="polite" className="ha-card space-y-6">
          <div className="ha-step-heading">
            <div className="ha-step-icon">
              <Activity size={25} />
            </div>
            <div>
              <h3>Retinopathy Prediction Result</h3>
              <p>AI model classification response</p>
            </div>
          </div>

          <div
            className={`rounded-xl border p-6 ${getGradeColor(prediction.grade)}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Predicted Retinopathy Grade
                </p>
                <h2 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                  {prediction.grade}
                </h2>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                  Class index: {prediction.prediction}
                </p>
              </div>

              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/70 dark:bg-gray-900/60">
                {prediction.prediction === 0 ? (
                  <CheckCircle2 size={34} className="text-green-600" />
                ) : prediction.prediction <= 2 ? (
                  <AlertTriangle size={34} className="text-amber-600" />
                ) : (
                  <AlertTriangle size={34} className="text-red-600" />
                )}
              </div>
            </div>
          </div>

          {/* Confidence */}
          <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-700">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <span className="font-semibold text-gray-800 dark:text-gray-200">
                Predicted Class Probability
              </span>
              <span className="text-2xl font-bold text-teal-600 dark:text-teal-400">
                {confidence.toFixed(2)}%
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 transition-all duration-700"
                style={{ width: `${Math.min(100, confidence)}%` }}
              />
            </div>

            <p className="mt-3 text-xs leading-5 text-gray-500 dark:text-gray-400">
              This is the model's probability for the predicted class.
              It is not a measure of clinical accuracy or a confirmed diagnosis.
            </p>
          </div>

          {/* All Class Probabilities */}
          <div>
            <h3 className="mb-4 font-semibold text-gray-900 dark:text-white">
              Class-wise Probabilities
            </h3>

            <div className="space-y-4">
              {CLASS_NAMES.map((grade, index) => {
                const probability =
                  (prediction.probabilities[grade] ?? 0) * 100;

                return (
                  <div key={grade}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {index}. {grade}
                      </span>

                      <span className="text-sm font-semibold text-gray-900 dark:text-white">
                        {probability.toFixed(2)}%
                      </span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          index === prediction.prediction
                            ? "bg-teal-500"
                            : "bg-gray-400 dark:bg-gray-500"
                        }`}
                        style={{
                          width: `${Math.min(100, Math.max(0, probability))}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Model Details */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-900">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Model
              </p>
              <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                EfficientNetB0
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-900">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Model Version
              </p>
              <p className="mt-1 break-all font-semibold text-gray-900 dark:text-white">
                {prediction.model_version}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-900 sm:col-span-2">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Prediction Record ID
              </p>
              <p className="mt-1 break-all font-semibold text-gray-900 dark:text-white">
                {prediction.id}
              </p>
            </div>
          </div>

          <div className="flex gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
            <ShieldCheck
              size={21}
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
