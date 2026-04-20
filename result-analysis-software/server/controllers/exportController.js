import AnalysisResult from '../models/AnalysisResult.js';
import ProcessedData from '../models/ProcessedData.js';
import UploadedFile from '../models/UploadedFile.js';
import PDFDocument from 'pdfkit';

export const exportCSV = async (req, res) => {
  try {
    const processed = await ProcessedData.findOne({ fileId: req.params.fileId, userId: req.user._id });
    if (!processed) return res.status(404).json({ message: 'Data not found' });
    const headers = processed.headers;
    const csvRows = [headers.join(',')];
    processed.rows.forEach(row => {
      csvRows.push(headers.map(h => {
        const val = String(row[h] || '');
        return val.includes(',') ? '"' + val + '"' : val;
      }).join(','));
    });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=analysis_' + req.params.fileId + '.csv');
    res.send(csvRows.join('\n'));
  } catch (err) {
    res.status(500).json({ message: 'Export failed' });
  }
};

export const exportPDF = async (req, res) => {
  try {
    const analysis = await AnalysisResult.findOne({ fileId: req.params.fileId, userId: req.user._id });
    const file = await UploadedFile.findOne({ _id: req.params.fileId, userId: req.user._id });
    if (!analysis || !file) return res.status(404).json({ message: 'Analysis not found' });

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=report_' + req.params.fileId + '.pdf');
    doc.pipe(res);

    doc.fontSize(24).fillColor('#1e40af').text('Analysis Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).fillColor('#6b7280').text('File: ' + file.originalName, { align: 'center' });
    doc.text('Generated: ' + new Date().toLocaleDateString(), { align: 'center' });
    doc.moveDown(2);

    doc.fontSize(16).fillColor('#111827').text('Summary');
    doc.moveDown(0.5);
    doc.fontSize(10).fillColor('#374151');
    if (analysis.summary) {
      Object.entries(analysis.summary).forEach(([key, val]) => {
        if (typeof val !== 'object') doc.text(key + ': ' + val);
      });
    }
    doc.moveDown();

    if (analysis.explanations && analysis.explanations.length) {
      doc.fontSize(16).fillColor('#111827').text('Key Insights');
      doc.moveDown(0.5);
      doc.fontSize(10).fillColor('#374151');
      analysis.explanations.forEach((exp, i) => {
        doc.text((i + 1) + '. ' + exp);
        doc.moveDown(0.3);
      });
    }

    if (analysis.recommendations && analysis.recommendations.length) {
      doc.moveDown();
      doc.fontSize(16).fillColor('#111827').text('Recommendations');
      doc.moveDown(0.5);
      doc.fontSize(10).fillColor('#374151');
      analysis.recommendations.forEach((rec, i) => {
        doc.text((i + 1) + '. ' + rec);
        doc.moveDown(0.3);
      });
    }

    doc.end();
  } catch (err) {
    res.status(500).json({ message: 'PDF export failed' });
  }
};
