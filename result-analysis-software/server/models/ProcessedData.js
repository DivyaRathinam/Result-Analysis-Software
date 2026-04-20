import mongoose from 'mongoose';

const processedDataSchema = new mongoose.Schema({
  fileId: { type: mongoose.Schema.Types.ObjectId, ref: 'UploadedFile', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  headers: [String],
  rows: { type: mongoose.Schema.Types.Mixed },
  dataType: { type: String, enum: ['student', 'business', 'generic'], default: 'generic' },
  rowCount: Number,
  columnCount: Number,
  cleaningSuggestions: [{
    type: { type: String },
    column: String,
    description: String,
    severity: { type: String, enum: ['low', 'medium', 'high'] },
    affectedRows: Number,
  }],
}, { timestamps: true });

export default mongoose.model('ProcessedData', processedDataSchema);
