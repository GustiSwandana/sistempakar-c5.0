import { useMemo, useState } from "react";
import { SYMPTOMS } from "../schema";

const END = "END";
const DONE = "__DONE__";

function buildLabelMap() {
  const map = {};
  for (const s of SYMPTOMS) map[s.key] = s.label;
  return map;
}

// ✅ FLOW pakai key sesuai dataset
const FLOW = {
  start: "gejala_layar_mati_total",
  nodes: {
    gejala_layar_mati_total: { yes: "indikator_power_menyala", no: "gejala_no_signal" },
    indikator_power_menyala: { yes: "gejala_no_signal", no: "ada_bau_gosong" },
    ada_bau_gosong: { yes: END, no: "fan_berputar" },
    fan_berputar: { yes: "psu_panas_berlebih", no: "psu_panas_berlebih" },
    psu_panas_berlebih: { yes: END, no: "controller_terdeteksi_di_software" },
    controller_terdeteksi_di_software: { yes: "gejala_sebagian_kabinet_mati", no: END },

    gejala_no_signal: { yes: "controller_terdeteksi_di_software", no: "gejala_flicker_kedip" },
    gejala_flicker_kedip: { yes: "gejala_brightness_tidak_stabil", no: "gejala_kolom_mati" },
    gejala_brightness_tidak_stabil: { yes: END, no: "gejala_kolom_mati" },
    gejala_kolom_mati: { yes: "gejala_warna_tidak_normal", no: "gejala_tampilan_acak_mapping" },
    gejala_warna_tidak_normal: { yes: END, no: "gejala_tampilan_acak_mapping" },
    gejala_tampilan_acak_mapping: { yes: END, no: "gejala_sebagian_kabinet_mati" },
    gejala_sebagian_kabinet_mati: { yes: END, no: END },
  },
};

function maxDepthFrom(nodeKey) {
  if (!nodeKey) return 1;
  if (nodeKey === END || nodeKey === DONE) return 0;

  const node = FLOW.nodes[nodeKey];
  if (!node) return 1;

  const dYes = node.yes === END ? 1 : 1 + maxDepthFrom(node.yes);
  const dNo = node.no === END ? 1 : 1 + maxDepthFrom(node.no);
  return Math.max(dYes, dNo);
}

function pct(n) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

export default function WizardAdaptive({ onDiagnose, loading }) {
  const labelMap = useMemo(buildLabelMap, []);

  // ✅ initial: semua key = "TIDAK" agar cocok rules C5.0
  const initialAnswers = useMemo(() => {
    const obj = {};
    for (const s of SYMPTOMS) obj[s.key] = "TIDAK";
    return obj;
  }, []);

  const [answers, setAnswers] = useState(initialAnswers);
  const [path, setPath] = useState([FLOW.start]);
  const [busy, setBusy] = useState(false);

  const currentKey = path[path.length - 1];
  const isDone = currentKey === DONE;

  const currentNode = !isDone ? FLOW.nodes[currentKey] : null;

  // ✅ guard supaya tidak blank jika FLOW salah
  if (!isDone && !currentNode) {
    return (
      <div className="card" style={{ marginTop: 16 }}>
        <div className="header">
          <div>
            <h3 className="title">Konfigurasi Wizard Error</h3>
            <div className="subtitle">
              Key <b>{String(currentKey)}</b> tidak ada di FLOW.nodes. Cek FLOW & schema.js.
            </div>
          </div>
          <span className="badge">ERROR</span>
        </div>

        <div className="qbox" style={{ marginTop: 12 }}>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setAnswers(initialAnswers);
              setPath([FLOW.start]);
            }}
          >
            Reset Wizard
          </button>
        </div>
      </div>
    );
  }

  const currentLabel = isDone
    ? "Selesai. Kamu bisa diagnosa sekarang."
    : (labelMap[currentKey] ?? currentKey);

  const remaining = isDone ? 0 : Math.max(0, maxDepthFrom(currentKey) - 1);
  const progress = isDone ? 100 : pct((path.length / (path.length + remaining)) * 100);

  function reset() {
    setAnswers(initialAnswers);
    setPath([FLOW.start]);
  }

  function back() {
    if (path.length > 1) setPath((p) => p.slice(0, -1));
  }

  async function finish() {
    // ✅ submit hanya dari tombol Diagnosa Sekarang
    await onDiagnose(answers);
  }

  async function answer(valueYN) {
    // ✅ tombol selalu responsif, tapi cegah double click cepat
    if (busy || isDone) return;
    setBusy(true);

    const prevKey = currentKey;
    const updated = { ...answers, [prevKey]: valueYN };
    setAnswers(updated);

    const node = FLOW.nodes[prevKey];
    const nextKey = valueYN === "YA" ? node.yes : node.no;

    // ✅ jangan auto-submit; cukup tandai DONE
    if (!nextKey || nextKey === END) {
      setPath((p) => [...p, DONE]);
      setTimeout(() => setBusy(false), 120);
      return;
    }

    setPath((p) => [...p, nextKey]);
    setTimeout(() => setBusy(false), 120);
  }

  const answeredKeys = path.filter((k) => k !== DONE);
  const answeredCount = answeredKeys.length;
  const yesCount = answeredKeys.filter((k) => answers[k] === "YA").length;

  return (
    <div className="card">
      <div className="header">
        <div>
          <h3 className="title">Konsultasi Adaptif</h3>
          <div className="subtitle">
            Terjawab: {answeredCount} • YA: {yesCount} {isDone ? "• Selesai" : ""}
          </div>
        </div>
        <span className="badge">{progress}%</span>
      </div>

      <div className="progressWrap">
        <div className="progress">
          <div style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="twoCol" style={{ marginTop: 16 }}>
        {/* KIRI */}
        <div className="grid">
          <div className="qbox">
            <div className="qlabel">{isDone ? "Status" : "Pertanyaan saat ini"}</div>
            <div className="qtext">{currentLabel}</div>

            {!isDone && (
              <div className="small" style={{ marginTop: 8 }}>
                Jawaban saat ini: <b>{answers[currentKey]}</b>
              </div>
            )}
          </div>

          <div className="row">
            <button
              type="button"
              className="btn"
              onClick={() => answer("YA")}
              disabled={isDone || busy}
            >
              Ya
            </button>

            <button
              type="button"
              className="btn secondary"
              onClick={() => answer("TIDAK")}
              disabled={isDone || busy}
            >
              Tidak
            </button>
          </div>

          <div className="row">
            <button
              type="button"
              className="btn secondary"
              onClick={back}
              disabled={loading || busy || path.length <= 1}
            >
              Kembali
            </button>

            <button
              type="button"
              className="btn secondary"
              onClick={reset}
              disabled={loading || busy}
            >
              Reset
            </button>

            <button
              type="button"
              className="btn"
              onClick={finish}
              disabled={loading}
              title="Klik untuk menjalankan diagnosis menggunakan rules C5.0"
            >
              {loading ? "Memproses..." : "Diagnosa Sekarang"}
            </button>
          </div>

          <div className="small">
            Tips: Kamu bisa klik “Diagnosa Sekarang” kapan pun. Jika sudah sampai akhir cabang, progress akan 100%.
          </div>
        </div>

        {/* KANAN */}
        <div className="card flat">
          <div className="header">
            <div>
              <div className="title" style={{ fontSize: 16 }}>Riwayat Pertanyaan</div>
              <div className="subtitle">Mengikuti cabang yang dipilih</div>
            </div>
            <span className="badge">{answeredCount} langkah</span>
          </div>

          <div className="summary" style={{ marginTop: 10 }}>
            {answeredKeys.map((k, idx) => (
              <div key={`${k}-${idx}`} className="summaryItem">
                <div className="small" style={{ color: "#111827" }}>
                  {idx + 1}. {labelMap[k] ?? k}
                </div>
                <span className="badge">{answers[k]}</span>
              </div>
            ))}

            {isDone && (
              <div className="summaryItem" style={{ marginTop: 8 }}>
                <div className="small" style={{ color: "#111827" }}>
                  ✅ Selesai — silakan klik <b>Diagnosa Sekarang</b>
                </div>
                <span className="badge">DONE</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
