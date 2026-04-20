import mongoose from 'mongoose';

const uploadedFileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  originalName: { type: String, required: true },
  fileName: { type: String, required: true },
  fileType: { type: String, required: true },
  fileSize: { type: Number, required: true },
  filePath: { type: String, required: true },
  status: { type: String, enum: ['uploaded', 'validating', 'processing', 'processed', 'error'], default: 'uploaded' },
  validationErrors: [String],
  metadata: {
    rowCount: Number,
    columnCount: Number,
    headers: [String],
    missingValues: Number,
    duplicateRows: Number,
  },
}, { timestamps: true });

export default mongoose.model('UploadedFile', uploadedFileSchema);
