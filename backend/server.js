import express from "express";
import cors from "cors";
import { diagnoseC50 } from "./inference_c50.js";
import { diagnose as diagnoseManual } from "./rules.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));

/**
 * POST /api/diagnose?engine=manual|c50
 * default engine = manual (biar decisionTreeText muncul)
 */
app.post("/api/diagnose", (req, res) => {
  try {
    const engine = String(req.query.engine || "manual").toLowerCase();

    // debug input (aman, tidak butuh model/rules global)
    console.log("ENGINE:", engine);
    console.log("INPUT SAMPLE:", Object.entries(req.body || {}).slice(0, 10));

    const result =
      engine === "c50"
        ? diagnoseC50(req.body || {})
        : diagnoseManual(req.body || {});

    res.json({ input: req.body, result, debug: { engine } });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// optional: endpoint khusus C5.0
app.post("/api/diagnose-c50", (req, res) => {
  try {
    const result = diagnoseC50(req.body || {});
    res.json({ input: req.body, result, debug: { engine: "c50" } });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// optional: endpoint khusus manual rules (decisionTree)
app.post("/api/diagnose-manual", (req, res) => {
  try {
    const result = diagnoseManual(req.body || {});
    res.json({ input: req.body, result, debug: { engine: "manual" } });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

app.listen(4000, () => console.log("Backend jalan di http://localhost:4000"));
