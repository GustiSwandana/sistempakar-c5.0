import { useMemo } from "react";
import { SYMPTOMS } from "../schema";

function pct(x) {
    if (x == null) return 0;
    const n = Number(x);
    if (!Number.isFinite(n)) return 0;

    // n bisa 0..1 atau 0..100
    const p = n > 1 ? n : n * 100;
    return Math.max(0, Math.min(100, Math.round(p)));
}

// ambil angka dari beberapa kemungkinan lokasi, tetap bisa ambil 0
function pickNumber(item, keys, fallback = null) {
    for (const path of keys) {
        const v = path.split(".").reduce((acc, key) => (acc != null ? acc[key] : undefined), item);
        const num = Number(v);
        if (Number.isFinite(num)) return num;
    }
    return fallback;
}

function calcConfidence(item, idx) {
    // 1) kalau backend sudah kirim confidence, pakai itu
    const direct = Number(item?.confidence);
    if (Number.isFinite(direct) && direct > 0) return direct; // 0 dianggap "tidak ada"

    // 2) hitung dari meta
    const lift = pickNumber(item, ["meta.lift", "then.lift", "lift"], 0) ?? 0;
    const ok = pickNumber(item, ["meta.ok", "then.ok", "ok"], 0) ?? 0;
    const cover = pickNumber(item, ["meta.cover", "then.cover", "cover"], 0) ?? 0;

    const matchedLen = Array.isArray(item?.matched) ? item.matched.length : 0;
    const ratio = cover > 0 ? ok / cover : 0;

    // heuristic 0..1 (UI only)
    // + bonus kalau rule lebih spesifik & lift lebih besar
    // - penalty kecil untuk ranking bawah
    const conf =
        0.25 +
        Math.min(0.45, matchedLen * 0.10) +
        Math.min(0.20, lift * 0.02) +
        Math.min(0.10, ratio * 0.30) -
        idx * 0.06;

    return Math.max(0.08, Math.min(0.95, conf));
}

function fallbackAdvice(diagnosis) {
    const map = {
        power_psu: [
            "Periksa sumber listrik, MCB, dan input PSU.",
            "Ukur output PSU (tegangan sesuai spesifikasi).",
            "Cek konektor PSU dan tanda overheat/bau gosong.",
        ],
        kabel_power: [
            "Periksa dan kencangkan kabel power & konektor.",
            "Cek jalur power antar kabinet/panel.",
            "Coba ganti kabel power untuk uji cepat.",
        ],
        kabel_data_signal: [
            "Reseat/ganti kabel data (LAN/fiber) dari controller ke receiving.",
            "Cek port, konektor RJ45/SFP, dan jalur penghubung.",
            "Uji dengan kabel pendek langsung untuk memastikan jalur.",
        ],
        controller_sending: [
            "Pastikan controller terdeteksi di software (Novastar/Colorlight).",
            "Restart controller dan cek konfigurasi output.",
            "Cek firmware/driver jika perangkat tidak terdeteksi.",
        ],
        receiving_card: [
            "Cek LED indikator receiving card dan konektor data.",
            "Reseat kabel data antar kabinet dan antar receiving.",
            "Coba tukar receiving card dengan unit yang normal.",
        ],
        hub_board: [
            "Periksa hub board/flat cable ke modul.",
            "Reseat konektor dan cek jalur kolom/baris.",
            "Uji dengan mengganti hub board jika tersedia.",
        ],
        modul_led: [
            "Periksa modul LED yang bermasalah (dead pixel/warna).",
            "Cek konektor modul dan ribbon/flat cable.",
            "Ganti modul jika kerusakan fisik/pixel banyak.",
        ],
        mapping_konfigurasi: [
            "Cek mapping/RCFG dan parameter screen di software.",
            "Pastikan urutan kabinet dan ukuran modul benar.",
            "Reload konfigurasi yang benar dan restart controller.",
        ],
        overheat_fan: [
            "Cek kipas (fan) dan aliran udara kabinet.",
            "Bersihkan filter/debu, pastikan ventilasi cukup.",
            "Pantau suhu; overheat bisa membuat flicker/restart.",
        ],
    };

    return (
        map[diagnosis] || [
            "Lengkapi gejala yang terjadi untuk diagnosis lebih akurat.",
            "Lakukan pengecekan dasar: power, kabel data, controller, receiving.",
        ]
    );
}

export default function ResultCard({ data }) {
    if (!data) return null;

    const top = data?.result?.top ?? data?.top ?? [];
    const debug = data?.result?.debug ?? data?.debug;
    const items = Array.isArray(top) ? top : [];

    // label lookup agar matched tampil cantik
    const labelMap = useMemo(() => {
        const m = {};
        for (const s of SYMPTOMS) m[s.key] = s.label;
        return m;
    }, []);

    return (
        <div className="card" style={{ marginTop: 16 }}>
            <div className="header">
                <div>
                    <h3 className="title">Hasil Diagnosis</h3>
                    <div className="subtitle">Menampilkan kandidat terbaik berdasarkan gejala yang kamu pilih</div>

                    {debug?.matchedRules != null && (
                        <div className="small" style={{ marginTop: 6 }}>
                            Rule cocok: <b>{debug.matchedRules}</b>
                            {debug?.mode ? <> • mode: <b>{debug.mode}</b></> : null}
                        </div>
                    )}
                </div>
                <span className="badge">{items.length} kandidat</span>
            </div>

            <div className="grid" style={{ marginTop: 14 }}>
                {items.length === 0 ? (
                    <div className="qbox">
                        <b>Tidak ada kandidat.</b>
                        <div className="small" style={{ marginTop: 6 }}>
                            Pastikan backend mengembalikan field <code>top</code> dan rules berhasil diparse.
                        </div>
                    </div>
                ) : (
                    items.map((item, idx) => {
                        const conf = pct(calcConfidence(item, idx));
                        const advice =
                            Array.isArray(item.advice) && item.advice.length
                                ? item.advice
                                : fallbackAdvice(item.diagnosis);

                        const lift = pickNumber(item, ["meta.lift", "then.lift", "lift"]);
                        const ok = pickNumber(item, ["meta.ok", "then.ok", "ok"]);
                        const cover = pickNumber(item, ["meta.cover", "then.cover", "cover"]);

                        const matchedKeys = Array.isArray(item.matched) ? item.matched : [];
                        const matchedLabels = matchedKeys.length
                            ? matchedKeys.map((k) => labelMap[k] ?? k)
                            : ["(tidak ada)"];

                        return (
                            <div key={`${item.id ?? "X"}-${idx}`} className="qbox">
                                <div className="row" style={{ justifyContent: "space-between" }}>
                                    <div>
                                        <div className="small">Peringkat #{idx + 1}</div>
                                        <p className="rankTitle" style={{ marginTop: 4 }}>
                                            {item.diagnosis || "(tanpa diagnosis)"}
                                        </p>
                                    </div>
                                    <span className="badge">Rule: {item.id || "-"}</span>
                                </div>

                                <div className="row" style={{ marginTop: 8 }}>
                                    {lift != null && <span className="badge">lift: {lift}</span>}
                                    {cover != null && <span className="badge">cover: {cover}</span>}
                                    {ok != null && <span className="badge">ok: {ok}</span>}
                                </div>

                                <div className="confRow">
                                    <div className="small">Confidence</div>
                                    <div className="badge">{conf}%</div>
                                </div>

                                <div className="progress" style={{ marginTop: 8 }}>
                                    <div style={{ width: `${conf}%` }} />
                                </div>

                                <div className="hr" />

                                <div className="small"><b>Gejala yang cocok:</b></div>
                                <div className="chips">
                                    {matchedLabels.map((txt, i) => (
                                        <span className="chip" key={`${txt}-${i}`}>{txt}</span>
                                    ))}
                                </div>

                                <div className="small" style={{ marginTop: 10 }}><b>Saran tindakan:</b></div>
                                <ul className="list">
                                    {advice.map((a, i) => <li key={i}>{a}</li>)}
                                </ul>

                                <div className="small" style={{ marginTop: 12 }}>
                                    <b>Pohon Keputusan (penjelasan rule)</b>
                                </div>

                                <pre className="codeblock" style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>
                                    {item.decisionTreeText || "(tidak tersedia)"}
                                </pre>

                            </div>

                        );
                    })
                )}
            </div>
        </div>
    );


}
