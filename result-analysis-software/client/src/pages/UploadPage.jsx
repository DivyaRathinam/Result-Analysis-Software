import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import api from '../utils/api';
import { Upload, FileText, X, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

const UploadPage = () => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const onDrop = useCallback((accepted, rejected) => {
    if (rejected.length) return setError('Invalid file type. Only CSV, Excel, and PDF files are allowed.');
    setError('');
    const f = accepted[0];
    setFile(f);
    // Preview for CSV
    if (f.name.endsWith('.csv')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const lines = e.target.result.split('\n').slice(0, 10);
        setPreview(lines.map(l => l.split(',')));
      };
      reader.readAsText(f);
    } else {
      setPreview(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'], 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'], 'application/vnd.ms-excel': ['.xls'], 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024,
  });

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const { data: uploaded } = await api.post('/files/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

      setUploading(false);
      setProcessing(true);

      const { data: result } = await api.post(`/files/process/${uploaded._id}`);
      setProcessing(false);
      setSuccess('File processed successfully!');
      setTimeout(() => navigate(`/analysis/${uploaded._id}`), 1500);
    } catch (err) {
      setUploading(false);
      setProcessing(false);
      setError(err.response?.data?.message || 'Upload failed');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Upload File</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">Upload a CSV, Excel, or PDF file for analysis.</p>

      {error && <div className="flex items-center gap-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg mb-4"><AlertCircle className="w-4 h-4 flex-shrink-0" />{error}</div>}
      {success && <div className="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-lg mb-4"><CheckCircle className="w-4 h-4 flex-shrink-0" />{success}</div>}

      {!file ? (
        <div {...getRootProps()} className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all ${isDragActive ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/10' : 'border-gray-300 dark:border-gray-600 hover:border-brand-400'}`}>
          <input {...getInputProps()} />
          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">{isDragActive ? 'Drop the file here' : 'Drag & drop a file here, or click to browse'}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Supports CSV, Excel (.xlsx), and PDF • Max 20MB</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <FileText className="w-8 h-8 text-brand-600" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{file.name}</p>
                <p className="text-sm text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            </div>
            <button onClick={() => { setFile(null); setPreview(null); setError(''); setSuccess(''); }} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"><X className="w-5 h-5 text-gray-400" /></button>
          </div>

          {preview && (
            <div className="mb-6 overflow-x-auto">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Preview (first 10 rows)</h3>
              <table className="min-w-full text-sm">
                <thead><tr>{preview[0]?.map((h, i) => <th key={i} className="px-3 py-2 text-left bg-gray-50 dark:bg-gray-700 font-medium text-gray-700 dark:text-gray-300 border">{h}</th>)}</tr></thead>
                <tbody>{preview.slice(1).map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} className="px-3 py-2 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400">{cell}</td>)}</tr>)}</tbody>
              </table>
            </div>
          )}

          <button onClick={handleUpload} disabled={uploading || processing} className="w-full bg-brand-600 text-white py-3 rounded-lg font-semibold hover:bg-brand-700 transition disabled:opacity-50 flex items-center justify-center gap-2">
            {uploading ? <><Loader2 className="w-5 h-5 animate-spin" /> Uploading...</> : processing ? <><Loader2 className="w-5 h-5 animate-spin" /> Analyzing with ML...</> : <><Upload className="w-5 h-5" /> Upload & Analyze</>}
          </button>
        </div>
      )}
    </div>
  );
};

export default UploadPage;
