const express = require("express");
const { spawn } = require("child_process");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");

const app = express();
app.use(cors());
app.use(express.json());

/* ============================================================
   1) ML PREDICTION API  (DWLR + Models)
   ============================================================ */
app.post("/predict", (req, res) => {
    console.log("⚡ Running Python model (DWLR + ML)…");

    const py = spawn("python", ["run_model.py"], { cwd: __dirname });

    let output = "";
    let errorOutput = "";

    py.stdout.on("data", (data) => {
        output += data.toString();
    });

    py.stderr.on("data", (data) => {
        errorOutput += data.toString();
        console.log("🐍 Python Error:", data.toString());
    });

    py.on("close", () => {
        if (errorOutput) {
            return res.status(500).json({
                error: "Python execution failed",
                details: errorOutput
            });
        }

        try {
            const parsed = JSON.parse(output);
            return res.json(parsed);
        } catch (err) {
            console.log("❌ JSON Parse Error:", err.message);
            return res.status(500).json({
                error: "Invalid JSON from Python",
                raw: output
            });
        }
    });
});

/* ============================================================
   2) STATE–WISE GROUNDWATER RECHARGE COMPARISON API
   ============================================================ */
app.post("/state-recharge", (req, res) => {
    const { stateA, stateB } = req.body;

    if (!stateA || !stateB) {
        return res.status(400).json({ error: "Please send stateA and stateB" });
    }

    const filePath = path.join(__dirname, "state_groundwater_levels.csv");

    if (!fs.existsSync(filePath)) {
        return res.status(500).json({ error: "state_groundwater_levels.csv missing" });
    }

    const results = [];

    fs.createReadStream(filePath)
        .pipe(csv())
        .on("data", (row) => {
            const preMin = parseFloat(row.Pre_Min);
            const preMax = parseFloat(row.Pre_Max);
            const postMin = parseFloat(row.Post_Min);
            const postMax = parseFloat(row.Post_Max);
            const area = parseFloat(row.Area_m2);
            const sy = parseFloat(row.Specific_Yield_Sy);

            if ([preMin, preMax, postMin, postMax, area, sy].some(isNaN)) {
                return; // skip wrong rows
            }

            const preAvg = (preMin + preMax) / 2;
            const postAvg = (postMin + postMax) / 2;

            const deltaH = postAvg - preAvg;
            const deltaS = deltaH * area * sy;

            let priority = "";
            let reason = "";

            if (deltaH > 0.5) {
                priority = "High";
                reason = "Aquifer is recharging strongly.";
            } else if (Math.abs(deltaH) < 0.3) {
                priority = "Low";
                reason = "Stable groundwater levels.";
            } else {
                priority = "Medium";
                reason = "Recharge required due to seasonal groundwater loss.";
            }

            results.push({
                state: row.State,
                delta_s: deltaS,
                delta_h: deltaH,
                area_m2: area,
                specific_yield: sy,
                priority,
                reason
            });
        })
        .on("end", () => {
            const selected = results.filter(
                (r) => r.state === stateA || r.state === stateB
            );

            if (selected.length < 2) {
                return res.status(404).json({
                    error: "One or both states not found in dataset"
                });
            }

            return res.json({ compare: selected });
        })
        .on("error", (err) => {
            return res.status(500).json({ error: err.message });
        });
});

/* ============================================================
   3) START SERVER
   ============================================================ */
app.listen(5000, () => {
    console.log("🚀 Server running on http://localhost:5000");
});
