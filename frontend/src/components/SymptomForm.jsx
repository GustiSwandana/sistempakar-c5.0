import { useMemo, useState } from "react";
import { SYMPTOMS } from "../schema";

function toYN(obj) {
    const out = {};
    for (const [k, v] of Object.entries(obj)) out[k] = v ? "YA" : "TIDAK";
    return out;
}

export default function SymptomForm({ onSubmit, loading }) {
    const initial = useMemo(() => {
        const obj = {};
        for (const s of SYMPTOMS) obj[s.key] = false;
        return obj;
    }, []);

    const [form, setForm] = useState(initial);
    const [q, setQ] = useState("");

    const yesCount = useMemo(
        () => Object.values(form).filter(Boolean).length,
        [form]
    );

    const filtered = useMemo(() => {
        const query = q.trim().toLowerCase();
        if (!query) return SYMPTOMS;
        return SYMPTOMS.filter(s =>
            (s.label || "").toLowerCase().includes(query) ||
            (s.key || "").toLowerCase().includes(query)
        );
    }, [q]);

    function toggle(key) {
        setForm(prev => ({ ...prev, [key]: !prev[key] }));
    }

    function handleSubmit(e) {
        e.preventDefault();
        // convert ke YA/TIDAK agar cocok dengan rules C5.0
        onSubmit(toYN(form));
    }

    function reset() {
        setForm(initial);
        setQ("");
    }

    function setAll(value) {
        const next = {};
        for (const s of SYMPTOMS) next[s.key] = value;
        setForm(next);
    }

    return (
        <div className="card">
            <div className="header">
                <div>
                    <h3 className="title">Konsultasi (Checklist)</h3>
                    <div className="subtitle">
                        Centang gejala yang terjadi. Total YA: {yesCount}
                    </div>
                </div>
                <span className="badge">{filtered.length}/{SYMPTOMS.length}</span>
            </div>

            <form onSubmit={handleSubmit} className="grid" style={{ marginTop: 14 }}>
                <div className="row" style={{ justifyContent: "space-between" }}>
                    <input
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        placeholder="Cari gejala… (contoh: no signal, kolom, flicker)"
                        style={{
                            flex: 1,
                            minWidth: 220,
                            padding: "10px 12px",
                            borderRadius: 14,
                            border: "1px solid rgba(15,23,42,0.12)",
                            background: "rgba(255,255,255,0.75)",
                            outline: "none"
                        }}
                    />

                    <div className="row">
                        <button type="button" className="btn secondary" disabled={loading} onClick={() => setAll(true)}>
                            Centang semua
                        </button>
                        <button type="button" className="btn secondary" disabled={loading} onClick={() => setAll(false)}>
                            Kosongkan
                        </button>
                    </div>
                </div>

                <div className="qbox">
                    <div className="grid" style={{ gap: 10 }}>
                        {filtered.map((s) => (
                            <label
                                key={s.key}
                                style={{
                                    display: "flex",
                                    gap: 10,
                                    alignItems: "center",
                                    padding: "8px 10px",
                                    borderRadius: 12,
                                    border: "1px solid rgba(15,23,42,0.10)",
                                    background: "rgba(255,255,255,0.55)",
                                }}
                            >
                                <input
                                    type="checkbox"
                                    checked={!!form[s.key]}
                                    onChange={() => toggle(s.key)}
                                />
                                <div style={{ display: "grid" }}>
                                    <span style={{ fontWeight: 800 }}>{s.label}</span>
                                    <span className="small">{s.key}</span>
                                </div>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="row">
                    <button type="submit" className="btn" disabled={loading}>
                        {loading ? "Memproses..." : "Diagnosa"}
                    </button>
                    <button type="button" className="btn secondary" onClick={reset} disabled={loading}>
                        Reset
                    </button>
                </div>

                <div className="small">
                    Catatan: data dikirim ke backend dalam format <b>YA/TIDAK</b> agar cocok dengan rule C5.0.
                </div>
            </form>
        </div>
    );
}
