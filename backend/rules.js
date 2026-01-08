// backend/rules.js
// Semua key DI SINI harus sama dengan header dataset CSV kamu.

const FEATURES = [
    "lingkungan_outdoor",
    "gejala_layar_mati_total",
    "gejala_sebagian_kabinet_mati",
    "gejala_no_signal",
    "gejala_tampilan_acak_mapping",
    "gejala_flicker_kedip",
    "gejala_bergaris",
    "gejala_kolom_mati",
    "gejala_baris_mati",
    "gejala_warna_tidak_normal",
    "gejala_brightness_redup",
    "gejala_brightness_tidak_stabil",
    "gejala_dead_pixel_banyak",
    "indikator_power_menyala",
    "indikator_receiving_menyala",
    "controller_terdeteksi_di_software",
    "kabel_data_longgar",
    "kabel_power_longgar",
    "psu_output_normal",
    "psu_panas_berlebih",
    "fan_berputar",
    "suhu_kabinet_panas",
    "ada_bau_gosong",
    "setelah_restart_membaik",
    "setelah_reseat_kabel_membaik",
    "cuaca_hujan_lembap",
];

export const RULES = [
    {
        id: "PSU_1",
        diagnosis: "power_psu",
        weight: 5,
        conditions: [
            { k: "gejala_layar_mati_total", v: "YA", w: 3 },
            { k: "indikator_power_menyala", v: "TIDAK", w: 3 },
            { k: "kabel_power_longgar", v: "YA", w: 2 },
        ],
        advice: [
            "Periksa sumber listrik, MCB, dan input PSU.",
            "Kencangkan/ganti kabel power dan konektor.",
            "Ukur output PSU (tegangan sesuai spesifikasi).",
        ],
    },
    {
        id: "PSU_2",
        diagnosis: "power_psu",
        weight: 4,
        conditions: [
            { k: "gejala_flicker_kedip", v: "YA", w: 2 },
            { k: "gejala_brightness_tidak_stabil", v: "YA", w: 2 },
            { k: "psu_output_normal", v: "TIDAK", w: 3 },
        ],
        advice: [
            "Cek output PSU saat beban (drop tegangan).",
            "Cek konektor PSU, jalur distribusi power antar kabinet.",
            "Cek grounding kabinet.",
        ],
    },
    {
        id: "PWR_1",
        diagnosis: "kabel_power",
        weight: 4,
        conditions: [
            { k: "kabel_power_longgar", v: "YA", w: 4 },
            { k: "setelah_reseat_kabel_membaik", v: "YA", w: 3 },
        ],
        advice: [
            "Kencangkan/rapikan kabel power & konektor.",
            "Coba ganti kabel power untuk uji cepat.",
            "Cek jalur power antar kabinet/panel.",
        ],
    },
    {
        id: "SIG_1",
        diagnosis: "kabel_data_signal",
        weight: 5,
        conditions: [
            { k: "gejala_no_signal", v: "YA", w: 3 },
            { k: "controller_terdeteksi_di_software", v: "YA", w: 2 },
            { k: "kabel_data_longgar", v: "YA", w: 3 },
        ],
        advice: [
            "Reseat/ganti kabel data dari controller ke receiving.",
            "Cek port RJ45/SFP dan jalur (LAN/fiber).",
            "Uji pakai kabel pendek langsung.",
        ],
    },
    {
        id: "CTRL_1",
        diagnosis: "controller_sending",
        weight: 4,
        conditions: [
            { k: "gejala_no_signal", v: "YA", w: 3 },
            { k: "controller_terdeteksi_di_software", v: "TIDAK", w: 4 },
            { k: "indikator_power_menyala", v: "YA", w: 1 },
        ],
        advice: [
            "Pastikan controller terdeteksi di software (Novastar/Colorlight/Linsn).",
            "Restart controller dan PC pengendali.",
            "Cek driver/firmware/USB kabel dan port.",
        ],
    },
    {
        id: "RCV_1",
        diagnosis: "receiving_card",
        weight: 5,
        conditions: [
            { k: "gejala_sebagian_kabinet_mati", v: "YA", w: 4 },
            { k: "indikator_receiving_menyala", v: "TIDAK", w: 3 },
            { k: "kabel_data_longgar", v: "TIDAK", w: 1 },
        ],
        advice: [
            "Cek indikator receiving card dan konektor data.",
            "Reseat kabel data antar kabinet/receiving.",
            "Tukar receiving card dengan unit normal untuk uji.",
        ],
    },
    {
        id: "HUB_1",
        diagnosis: "hub_board",
        weight: 4,
        conditions: [
            { k: "gejala_kolom_mati", v: "YA", w: 3 },
            { k: "gejala_baris_mati", v: "YA", w: 3 },
            { k: "gejala_dead_pixel_banyak", v: "TIDAK", w: 1 },
        ],
        advice: [
            "Periksa hub board dan kabel flat/ribbon ke modul.",
            "Reseat konektor hub board dan cek jalur kolom/baris.",
            "Coba ganti hub board jika tersedia.",
        ],
    },
    {
        id: "MOD_1",
        diagnosis: "modul_led",
        weight: 5,
        conditions: [
            { k: "gejala_dead_pixel_banyak", v: "YA", w: 4 },
            { k: "gejala_warna_tidak_normal", v: "YA", w: 2 },
            { k: "gejala_bergaris", v: "YA", w: 1 },
        ],
        advice: [
            "Periksa modul LED yang bermasalah (dead pixel/warna).",
            "Cek konektor modul dan ribbon/flat cable.",
            "Ganti modul jika kerusakan fisik/pixel banyak.",
        ],
    },
    {
        id: "CFG_1",
        diagnosis: "mapping_konfigurasi",
        weight: 5,
        conditions: [
            { k: "gejala_tampilan_acak_mapping", v: "YA", w: 4 },
            { k: "controller_terdeteksi_di_software", v: "YA", w: 1 },
            { k: "gejala_no_signal", v: "TIDAK", w: 1 },
        ],
        advice: [
            "Cek mapping/RCFG dan parameter screen di software.",
            "Pastikan urutan kabinet, ukuran modul, dan scan mode benar.",
            "Reload konfigurasi yang benar lalu restart controller.",
        ],
    },
    {
        id: "OHT_1",
        diagnosis: "overheat_fan",
        weight: 5,
        conditions: [
            { k: "psu_panas_berlebih", v: "YA", w: 3 },
            { k: "suhu_kabinet_panas", v: "YA", w: 3 },
            { k: "fan_berputar", v: "TIDAK", w: 3 },
        ],
        advice: [
            "Cek kipas (fan) dan aliran udara kabinet.",
            "Bersihkan debu/filter, pastikan ventilasi cukup.",
            "Pantau suhu; overheat bisa memicu flicker/restart.",
        ],
    },
    {
        id: "ENV_1",
        diagnosis: "kabel_data_signal",
        weight: 3,
        conditions: [
            { k: "lingkungan_outdoor", v: "YA", w: 1 },
            { k: "cuaca_hujan_lembap", v: "YA", w: 3 },
            { k: "gejala_no_signal", v: "YA", w: 2 },
        ],
        advice: [
            "Periksa konektor data dari kemungkinan korosi/air masuk.",
            "Gunakan pelindung konektor (seal/heatshrink) untuk outdoor.",
            "Keringkan kabinet dan pastikan waterproofing baik.",
        ],
    },
    {
        id: "RST_1",
        diagnosis: "mapping_konfigurasi",
        weight: 2,
        conditions: [
            { k: "setelah_restart_membaik", v: "YA", w: 3 },
            { k: "gejala_tampilan_acak_mapping", v: "YA", w: 2 },
        ],
        advice: [
            "Kemungkinan konfigurasi/mapping atau controller glitch.",
            "Simpan konfigurasi yang benar lalu reload permanen.",
            "Cek firmware controller bila sering kambuh.",
        ],
    },
];

function normalizeInput(input) {
    const out = { ...input };

    for (const k of FEATURES) {
        if (out[k] == null) out[k] = "TIDAK";
    }

    for (const k of FEATURES) {
        if (typeof out[k] === "string") {
            const v = out[k].toUpperCase();
            if (v === "YA" || v === "TIDAK") out[k] = v;
        }
    }

    return out;
}

function scoreRule(rule, input) {
    let got = 0;
    let max = 0;
    const matched = [];
    const missed = [];

    for (const c of rule.conditions) {
        max += c.w;
        if (input[c.k] === c.v) {
            got += c.w;
            matched.push(c.k);
        } else {
            missed.push(c.k);
        }
    }

    const closeness = max === 0 ? 0 : got / max;

    const condCount = rule.conditions.length;
    const generalPenalty = condCount <= 2 ? 0.6 : condCount === 3 ? 0.25 : 0;

    const score = (rule.weight ?? 0) + closeness * 10 - generalPenalty;
    const confidence = Math.max(0.08, Math.min(0.95, closeness));

    return { score, confidence, matched, missed, closeness };
}

function treeToText(rule, input) {
    const conds = [...(rule.conditions || [])].sort((a, b) => (b.w ?? 0) - (a.w ?? 0));
    const lines = ["Mulai"];
    for (const c of conds) {
        const got = input[c.k];
        const ok = got === c.v;
        lines.push(`└─ ${c.k}? (harap: ${c.v}, jawab: ${got}) → ${ok ? "COCOK" : "TIDAK"}`);
    }
    lines.push(`\nHASIL: ${rule.diagnosis}`);
    return lines.join("\n");
}

function buildDecisionTreeForRule(rule, input) {
    const conds = [...(rule.conditions || [])].sort((a, b) => (b.w ?? 0) - (a.w ?? 0));
    const root = { label: "Mulai", next: null };
    let cur = root;

    for (const c of conds) {
        const got = input[c.k];
        const ok = got === c.v;

        const node = {
            key: c.k,
            expected: c.v,
            actual: got,
            ok,
            w: c.w ?? 1,
            yes: null,
            no: null,
        };

        if (ok) {
            node.yes = { label: "Lanjut", next: null };
            cur.next = node;
            cur = node.yes;
        } else {
            node.no = { label: "Lanjut", next: null };
            cur.next = node;
            cur = node.no;
        }
    }

    cur.next = { label: `DIAGNOSIS: ${rule.diagnosis}`, end: true };
    return root;
}

function pickDiverse(scored, n = 3) {
    const picked = [];
    const used = new Set();

    for (const s of scored) {
        if (!used.has(s.diagnosis)) {
            picked.push(s);
            used.add(s.diagnosis);
            if (picked.length === n) return picked;
        }
    }
    for (const s of scored) {
        if (picked.length >= n) break;
        if (!picked.includes(s)) picked.push(s);
    }
    return picked;
}

export function diagnose(input) {
    const norm = normalizeInput(input);

    // skor dulu tanpa tree (biar ringan)
    const scored = RULES.map((r) => {
        const s = scoreRule(r, norm);
        return {
            id: r.id,
            diagnosis: r.diagnosis,
            advice: r.advice,
            score: s.score,
            confidence: s.confidence,
            matched: s.matched,
            missed: s.missed,
            meta: { closeness: s.closeness },

            // simpan ref rule untuk bikin tree hanya pada top
            _ruleRef: r,
        };
    })
        .filter((x) => x.score > 0.3)
        .sort((a, b) => b.score - a.score);

    const topBase = pickDiverse(scored, 3);

    if (topBase.length === 0) {
        return {
            top: [
                {
                    id: "UNKNOWN",
                    diagnosis: "unknown",
                    confidence: 0.3,
                    score: 1,
                    matched: [],
                    missed: [],
                    advice: [
                        "Lengkapi gejala yang terlihat.",
                        "Cek kabel data dan kondisi PSU/fan.",
                        "Coba sumber input lain atau restart controller.",
                    ],
                    decisionTreeText: "Mulai\n\nHASIL: unknown",
                    decisionTree: { label: "Mulai", next: { label: "DIAGNOSIS: unknown", end: true } },
                },
            ],
            debug: { matchedRules: 0, mode: "manual_rules_dataset_complete" },
        };
    }

    // ✅ bikin tree hanya untuk TOP kandidat
    const top = topBase.map((t) => {
        const r = t._ruleRef;
        const out = { ...t };
        delete out._ruleRef;

        out.decisionTreeText = treeToText(r, norm);
        out.decisionTree = buildDecisionTreeForRule(r, norm);
        return out;
    });

    return {
        top,
        debug: { matchedRules: scored.length, mode: "manual_rules_dataset_complete" },
    };
}
