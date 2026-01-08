import fs from "fs";

const model = JSON.parse(fs.readFileSync("./c50_rules.json", "utf8"));
const rules = model.rules || [];
const defaultDiag = model.meta?.default || "unknown";

function match(ruleIf, input) {
    for (const [k, v] of Object.entries(ruleIf || {})) {
        if (input[k] !== v) return false;
    }
    return true;
}

function normalizeInput(input, rules) {
    const out = { ...input };

    // ambil semua key yang pernah muncul di rule IF
    const allKeys = new Set();
    for (const r of rules) for (const k of Object.keys(r.if || {})) allKeys.add(k);

    // isi yang tidak ada -> "TIDAK"
    for (const k of allKeys) {
        if (out[k] == null) out[k] = "TIDAK";
    }
    return out;
}

function scoreRule(ruleIf, input) {
    const keys = Object.keys(ruleIf || {});
    let hit = 0;
    for (const k of keys) if (input[k] === ruleIf[k]) hit++;
    const total = keys.length;
    return { hit, total, ratio: total ? hit / total : 0 };
}

function ruleIfToTreeText(ruleId, diagnosis, ruleIf, input) {
    const entries = Object.entries(ruleIf || {});
    const lines = ["Mulai"];

    for (const [k, expected] of entries) {
        const actual = input[k];
        const ok = actual === expected;
        lines.push(`└─ ${k}? (harap: ${expected}, jawab: ${actual}) → ${ok ? "COCOK" : "TIDAK"}`);
    }

    lines.push(`\nHASIL: ${diagnosis}`);
    lines.push(`Rule: ${ruleId}`);
    return lines.join("\n");
}


export function diagnoseC50(input) {
    const norm = normalizeInput(input, rules);

    // 1) coba FULL MATCH dulu
    let candidates = rules
        .filter((r) => match(r.if, norm))
        .map((r) => ({
            id: r.id,
            diagnosis: r.then?.diagnosis,
            cover: Number(r.then?.cover ?? 0),
            ok: Number(r.then?.ok ?? 0),
            lift: Number(r.then?.lift ?? 0),
            matched: Object.keys(r.if || {}),
            specificity: Object.keys(r.if || {}).length,
        }))
        .sort(
            (a, b) =>
                b.specificity - a.specificity ||
                b.lift - a.lift ||
                b.ok - a.ok
        );

    // 2) kalau tidak ada full match, pakai PARTIAL MATCH (biar tidak selalu default)
    let mode = "full";
    if (candidates.length === 0) {
        mode = "partial";
        candidates = rules
            .map((r) => {
                const s = scoreRule(r.if, norm);
                return {
                    id: r.id,
                    diagnosis: r.then?.diagnosis,
                    cover: Number(r.then?.cover ?? 0),
                    ok: Number(r.then?.ok ?? 0),
                    lift: Number(r.then?.lift ?? 0),
                    matched: Object.keys(r.if || {}).filter((k) => norm[k] === (r.if || {})[k]),
                    specificity: Object.keys(r.if || {}).length,
                    ratio: s.ratio,
                    hit: s.hit,
                };
            })
            .filter((x) => x.hit > 0) // minimal ada yang cocok
            .sort(
                (a, b) =>
                    b.ratio - a.ratio ||
                    b.specificity - a.specificity ||
                    b.lift - a.lift ||
                    b.ok - a.ok
            );
    }

    // 3) fallback terakhir: default class dari C5.0
    if (candidates.length === 0) {
        return {
            top: [
                {
                    id: "DEFAULT",
                    diagnosis: defaultDiag,
                    confidence: 0.3,
                    matched: [],
                    advice: [
                        "Tidak ada rule yang cocok. Lengkapi gejala atau lakukan pengecekan dasar (power/kabel/controller).",
                    ],
                },
            ],
            debug: { matchedRules: 0, mode, defaultUsed: true },
        };
    }

    // 4) buat top-3 + confidence (heuristik UI)
    const top3 = candidates.slice(0, 3).map((c, idx) => {
        const specificity = c.specificity ?? (c.matched?.length ?? 0);
        const lift = c.lift ?? 0;
        const ok = c.ok ?? 0;
        const cover = c.cover ?? 0;

        // confidence 0..1 (heuristic)
        // mode partial: gunakan ratio untuk dorong confidence
        const ratio = c.ratio != null ? c.ratio : 1;

        const conf =
            0.35 +
            Math.min(0.35, specificity * 0.06) +
            Math.min(0.20, lift * 0.02) +
            Math.min(0.10, (ok / Math.max(1, cover)) * 0.20) +
            Math.min(0.20, ratio * 0.25) -
            idx * 0.07;

        return {
            id: c.id,
            diagnosis: c.diagnosis || defaultDiag,
            confidence: Math.max(0.05, Math.min(0.95, conf)),
            matched: c.matched || [],
            meta: { lift, ok, cover, ratio: c.ratio ?? null, mode },
        };
    });

    return {
        top: top3,
        debug: { matchedRules: candidates.length, mode, defaultUsed: false },
    };
}
