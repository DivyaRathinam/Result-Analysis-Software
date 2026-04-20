import mongoose from "mongoose";

const analysisResultSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  datasetId: { type: mongoose.Schema.Types.ObjectId, ref: "Dataset", required: true },
  analysisType: { type: String, required: true },
  result: { type: mongoose.Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("AnalysisResult", analysisResultSchema);
