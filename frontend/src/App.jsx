import { useState } from "react";
import { diagnose } from "./api";
import WizardAdaptive from "./components/WizardAdaptive";
import ResultCard from "./components/ResultCard";

export default function App() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function handleDiagnose(symptoms) {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await diagnose(symptoms);
      setResult(data);
    } catch (e) {
      setError(e.message || "Terjadi error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <div className="shell">
        <div className="hero">
          <div className="heroTop">
            <div>
              <h2 className="heroTitle">Sistem Pakar Diagnosis Videotron</h2>
              <div className="heroSub">
                Wizard adaptif: pertanyaan bercabang seperti teknisi pakar.
              </div>
            </div>
            <span className="badge">Adaptive Wizard</span>
          </div>
        </div>

        <WizardAdaptive onDiagnose={handleDiagnose} loading={loading} />

        {error && (
          <div className="card" style={{ borderColor: "rgba(239,68,68,0.35)", background: "rgba(254,242,242,0.85)" }}>
            <b>Error:</b> {error}
          </div>
        )}

        <ResultCard data={result} />
      </div>
    </div>
  );
}
