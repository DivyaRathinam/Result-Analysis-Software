import express from "express";
import axios from "axios";
import { auth } from "../middleware/auth.js";
import Dataset from "../models/Dataset.js";
import AnalysisResult from "../models/AnalysisResult.js";

const router = express.Router();
const ML_URL = process.env.ML_SERVICE_URL || "http://localhost:5001";

async function callML(endpoint, data) {
  const response = await axios.post(`${ML_URL}/analyze/${endpoint}`, data, { timeout: 60000 });
  return response.data;
}

router.post("/:datasetId/:type", auth, async (req, res) => {
  try {
    const dataset = await Dataset.findOne({ _id: req.params.datasetId, userId: req.userId });
    if (!dataset) return res.status(404).json({ error: "Dataset not found" });

    const analysisType = req.params.type;
    const validTypes = ["summary", "insights", "cleaning", "correlation", "outliers", "predict", "visualize", "recommendations", "query"];
    if (!validTypes.includes(analysisType)) return res.status(400).json({ error: "Invalid analysis type" });

    const payload = { data: dataset.data, ...req.body };
    const mlResult = await callML(analysisType, payload);

    const analysisResult = await AnalysisResult.create({
      userId: req.userId,
      datasetId: dataset._id,
      analysisType,
      result: mlResult,
    });

    res.json({ success: true, analysisId: analysisResult._id, ...mlResult });
  } catch (error) {
    if (error.code === "ECONNREFUSED") {
      return res.status(503).json({ error: "ML service unavailable. Make sure the Python service is running on port 5001." });
    }
    res.status(500).json({ error: error.response?.data?.error || error.message });
  }
});

router.get("/history/:datasetId", auth, async (req, res) => {
  try {
    const results = await AnalysisResult.find({ datasetId: req.params.datasetId, userId: req.userId }).sort({ createdAt: -1 });
    res.json({ results });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
