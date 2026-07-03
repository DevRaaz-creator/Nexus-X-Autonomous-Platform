const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// 🟢 HEALTH PROBE ENDPOINT (Pings the Python app to drive the green UI status indicators)
app.get('/api/gateway/health', async (req, res) => {
    try {
        const response = await fetch('http://127.0.0.1:8000/health');
        if (response.ok) {
            return res.json({ status: "ONLINE" });
        }
        res.status(502).json({ status: "OFFLINE", error: "Python Mesh Unreachable" });
    } catch (error) {
        res.status(502).json({ status: "OFFLINE", error: "Connection Refused" });
    }
});

// 🚀 CORE HANDSHAKE ORCHESTRATION ROUTE
app.post('/api/gateway/orchestrate', async (req, res) => {
    const { keyword } = req.body;
    console.log(`[Gateway] Intercepted execution node intent for: "${keyword}"`);
    
    try {
        const pythonResponse = await fetch('http://127.0.0.1:8000/api/aggregate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ keyword: keyword || "bags" })
        });

        // FIXED: Error only if the response is NOT ok
        if (!pythonResponse.ok) {
            console.error("[Gateway Error] Python engine returned a non-200 block.");
            return res.status(500).json({ status: "error", message: "Python orchestrator internal computation fault." });
        }

        // Successfully pull the JSON data out of the stream
        const data = await pythonResponse.json();
        res.json(data);

    } catch (error) {
        console.error("[Gateway Error] Processing crash:", error.message);
        res.status(500).json({ status: "error", message: "Gateway lost pipeline connectivity to target compute node." });
    }
});

app.listen(PORT, () => {
    console.log(`[Gateway] Matrix operational and listening on Port ${PORT}`);
});