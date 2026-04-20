import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { FileText, Trash2, BarChart3, Loader2, Clock } from 'lucide-react';

const HistoryPage = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFiles = async () => {
    try {
      const { data } = await api.get('/files');
      setFiles(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFiles(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this file and its analysis?')) return;
    try {
      await api.delete(`/files/${id}`);
      setFiles(files.filter(f => f._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Analysis History</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">All your previously analyzed files.</p>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-brand-600" /></div>
      ) : files.length === 0 ? (
        <div className="text-center py-20">
          <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400 mb-2">No files uploaded yet.</p>
          <Link to="/upload" className="text-brand-600 hover:underline">Upload your first file</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {files.map(f => (
            <div key={f._id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between hover:shadow-md transition">
              <div className="flex items-center gap-4">
                <FileText className="w-8 h-8 text-brand-600 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{f.originalName}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{(f.fileSize / 1024).toFixed(1)} KB • {new Date(f.createdAt).toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${f.status === 'processed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : f.status === 'error' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}>{f.status}</span>
                {f.status === 'processed' && (
                  <Link to={`/analysis/${f._id}`} className="flex items-center gap-1 text-brand-600 hover:text-brand-700 text-sm font-medium"><BarChart3 className="w-4 h-4" /> View</Link>
                )}
                <button onClick={() => handleDelete(f._id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
