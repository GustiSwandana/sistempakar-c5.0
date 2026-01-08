const BASE_URL = "http://localhost:4000";

function toYNT(input) {
    const out = {};
    for (const [k, v] of Object.entries(input)) {
        // kalau sudah string YA/TIDAK, biarkan
        if (v === "YA" || v === "TIDAK" || v === "TIDAK_TAHU") out[k] = v;
        // boolean -> YA/TIDAK
        else if (typeof v === "boolean") out[k] = v ? "YA" : "TIDAK";
        // null/undefined -> TIDAK_TAHU
        else if (v == null) out[k] = "TIDAK_TAHU";
        else out[k] = String(v);
    }
    return out;
}

export async function diagnose(symptoms) {
    const payload = toYNT(symptoms);

    const res = await fetch(`${BASE_URL}/api/diagnose`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    const text = await res.text();
    let data;
    try { data = JSON.parse(text); }
    catch { throw new Error(`Respon backend bukan JSON: ${text}`); }

    if (!res.ok) {
        throw new Error(data?.error || `HTTP ${res.status}`);
    }
    return data;
}
