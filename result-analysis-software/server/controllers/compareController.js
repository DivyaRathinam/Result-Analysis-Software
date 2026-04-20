import AnalysisResult from '../models/AnalysisResult.js';
import ProcessedData from '../models/ProcessedData.js';
import UploadedFile from '../models/UploadedFile.js';

export const compareDatasets = async (req, res) => {
  try {
    const { fileIds } = req.body;
    if (!fileIds || fileIds.length < 2) return res.status(400).json({ message: 'Select at least 2 files to compare' });

    const results = await Promise.all(fileIds.map(async (id) => {
      const file = await UploadedFile.findOne({ _id: id, userId: req.user._id });
      const analysis = await AnalysisResult.findOne({ fileId: id, userId: req.user._id });
      const processed = await ProcessedData.findOne({ fileId: id, userId: req.user._id });
      return { file, analysis, processed };
    }));

    const allHeaders = results.map(r => new Set(r.processed?.headers || []));
    let commonColumns = [];
    if (allHeaders.length >= 2) {
      commonColumns = [...allHeaders[0]].filter(h => allHeaders.every(s => s.has(h)));
    }

    res.json({
      files: results.map(r => ({
        name: r.file?.originalName, rows: r.processed?.rowCount, columns: r.processed?.columnCount,
        dataType: r.processed?.dataType, summary: r.analysis?.summary, uploadedAt: r.file?.createdAt,
      })),
      commonColumns,
    });
  } catch (err) {
    res.status(500).json({ message: 'Comparison failed: ' + err.message });
  }
};
