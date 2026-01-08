import { useMemo, useState } from "react";
import { SYMPTOMS } from "../schema";

export default function Wizard({ onDiagnose, loading }) {
    const initial = useMemo(() => {
        const obj = {};
        for (const s of SYMPTOMS) obj[s.key] = "TIDAK"; // default TIDAK
        return obj;
    }, []);

    const [answers, setAnswers] = useState(initial);
    const [step, setStep] = useState(0);
    const [autoNext, setAutoNext] = useState(true);

    const total = SYMPTOMS.length;
    const current = SYMPTOMS[step];
    const isLast = step === total - 1;
    const progressPct = Math.round(((step + 1) / total) * 100);

    function setAnswer(valueYN, goNext = false) {
        setAnswers(prev => ({ ...prev, [current.key]: valueYN }));
        if (goNext && !isLast) setStep(s => s + 1);
    }

    function next() {
        if (!isLast) setStep(s => s + 1);
    }

    function back() {
        if (step > 0) setStep(s => s - 1);
    }

    function reset() {
        setAnswers(initial);
        setStep(0);
    }

    async function submit() {
        await onDiagnose(answers); // sudah YA/TIDAK
    }

    const yesCount = Object.values(answers).filter(v => v === "YA").length;

    return (
        <div className="card">
            <div className="header">
                <div>
                    <h3 className="title">Konsultasi (Wizard)</h3>
                    <div className="subtitle">
                        Langkah {step + 1} dari {total} — jawab “Ya/Tidak”
                    </div>
                    <label className="small" style={{ display: "inline-flex", gap: 8, alignItems: "center", marginTop: 8 }}>
                        <input
                            type="checkbox"
                            checked={autoNext}
                            onChange={(e) => setAutoNext(e.target.checked)}
                            disabled={loading}
                        />
                        Auto lanjut setelah memilih Ya/Tidak
                    </label>
                </div>
                <span className="badge">{progressPct}%</span>
            </div>

            <div className="progressWrap">
                <div className="progress">
                    <div style={{ width: `${progressPct}%` }} />
                </div>
            </div>

            <div className="twoCol" style={{ marginTop: 16 }}>
                {/* KIRI: Pertanyaan */}
                <div className="grid">
                    <div className="qbox">
                        <div className="qlabel">Pertanyaan</div>
                        <div className="qtext">{current.label}</div>
                        <div className="small" style={{ marginTop: 8 }}>
                            Jawaban saat ini: <b>{answers[current.key]}</b>
                        </div>
                    </div>

                    <div className="row">
                        <button
                            type="button"
                            className="btn"
                            disabled={loading}
                            onClick={() => setAnswer("YA", autoNext)}
                        >
                            Ya
                        </button>

                        <button
                            type="button"
                            className="btn secondary"
                            disabled={loading}
                            onClick={() => setAnswer("TIDAK", autoNext)}
                        >
                            Tidak
                        </button>
                    </div>

                    <div className="row">
                        <button
                            type="button"
                            className="btn secondary"
                            onClick={back}
                            disabled={loading || step === 0}
                        >
                            Kembali
                        </button>

                        {!isLast ? (
                            <button
                                type="button"
                                className="btn"
                                onClick={next}
                                disabled={loading}
                            >
                                Lanjut
                            </button>
                        ) : (
                            <button
                                type="button"
                                className="btn"
                                onClick={submit}
                                disabled={loading}
                            >
                                {loading ? "Memproses..." : "Diagnosa"}
                            </button>
                        )}

                        <button
                            type="button"
                            className="btn secondary"
                            onClick={reset}
                            disabled={loading}
                        >
                            Reset
                        </button>
                    </div>

                    <div className="small">
                        Tips: jika bingung, pilih “Tidak” dulu—nanti bisa koreksi dengan tombol “Kembali”.
                    </div>
                </div>

                {/* KANAN: Summary */}
                <div className="card flat">
                    <div className="header">
                        <div>
                            <div className="title" style={{ fontSize: 16 }}>Ringkasan Jawaban</div>
                            <div className="subtitle">Scroll untuk melihat semua</div>
                        </div>
                        <span className="badge">{yesCount} YA</span>
                    </div>

                    <div className="summary" style={{ marginTop: 10 }}>
                        {SYMPTOMS.map(s => (
                            <div key={s.key} className="summaryItem">
                                <div className="small" style={{ color: "#111827" }}>{s.label}</div>
                                <span className="badge">{answers[s.key]}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
