import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import ChartCard from '../components/ChartCard';
import { ArrowLeft, Download, Loader2, FileText, Brain, BarChart3, MessageSquare } from 'lucide-react';

const AnalysisResult = () => {
  const { fileId } = useParams();
  const [analysis, setAnalysis] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [analysisRes, filesRes] = await Promise.all([
          api.get(`/files/analysis/${fileId}`),
          api.get('/files'),
        ]);
        setAnalysis(analysisRes.data);
        setFile(filesRes.data.find(f => f._id === fileId));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [fileId]);

  const handleDownload = () => {
    const report = {
      file: file?.originalName,
      analyzedAt: analysis?.createdAt,
      dataType: analysis?.dataType,
      summary: analysis?.summary,
      explanations: analysis?.explanations,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analysis-report-${fileId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="w-8 h-8 animate-spin text-brand-600" /></div>;
  if (!analysis) return <div className="max-w-4xl mx-auto px-4 py-8 text-center"><p className="text-gray-500">Analysis not found.</p><Link to="/dashboard" className="text-brand-600 hover:underline mt-2 inline-block">Back to Dashboard</Link></div>;

  const { summary, charts, explanations, dataType } = analysis;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link to="/dashboard" className="inline-flex items-center gap-1 text-brand-600 hover:text-brand-700 text-sm mb-2"><ArrowLeft className="w-4 h-4" /> Back to Dashboard</Link>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analysis Results</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">{file?.originalName} • <span className="capitalize">{dataType}</span> dataset</p>
        </div>
        <button onClick={handleDownload} className="flex items-center gap-2 bg-brand-600 text-white px-4 py-2 rounded-lg hover:bg-brand-700 transition"><Download className="w-4 h-4" /> Download Report</button>
      </div>

      {/* Summary cards */}
      {summary && typeof summary === 'object' && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {Object.entries(summary).filter(([k, v]) => typeof v !== 'object').slice(0, 8).map(([key, val]) => (
            <div key={key} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">{key.replace(/([A-Z])/g, ' $1')}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{typeof val === 'number' ? val.toLocaleString() : String(val)}</p>
            </div>
          ))}
        </div>
      )}

      {/* Explanations */}
      {explanations?.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8">
          <div className="flex items-center gap-2 mb-4"><MessageSquare className="w-5 h-5 text-brand-600" /><h2 className="text-lg font-semibold text-gray-900 dark:text-white">Analysis Insights</h2></div>
          <ul className="space-y-3">
            {explanations.map((exp, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">{i + 1}</span>
                <p className="text-gray-700 dark:text-gray-300">{exp}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Charts */}
      {charts && (
        <div className="grid md:grid-cols-2 gap-6">
          {charts.passFail && <ChartCard title="Pass vs Fail" type="pie" data={charts.passFail} />}
          {charts.subjectAverages && <ChartCard title="Subject-wise Averages" type="bar" data={charts.subjectAverages} />}
          {charts.topPerformers && <ChartCard title="Top Performers" type="bar" data={charts.topPerformers} />}
          {charts.scoreDistribution && <ChartCard title="Score Distribution" type="bar" data={charts.scoreDistribution} />}
          {charts.revenueTrend && <ChartCard title="Revenue Trend" type="line" data={charts.revenueTrend} />}
          {charts.expenseBreakdown && <ChartCard title="Expense Breakdown" type="pie" data={charts.expenseBreakdown} />}
          {charts.profitLoss && <ChartCard title="Revenue vs Expenses" type="comparison" data={charts.profitLoss} />}
          {charts.overview && <ChartCard title="Data Overview" type="bar" data={charts.overview} />}
          {charts.distribution && <ChartCard title="Distribution" type="area" data={charts.distribution} />}
          {charts.prediction && (
            <ChartCard
              title="Trend Prediction"
              type="line"
              data={{
                labels: [...(charts.prediction.actual?.labels || []), ...(charts.prediction.predicted?.labels || [])],
                values: [...(charts.prediction.actual?.values || []), ...(charts.prediction.predicted?.values || [])],
              }}
            />
          )}
          {Object.entries(charts).filter(([k]) => k.startsWith('category_')).map(([k, v]) => (
            <ChartCard key={k} title={k.replace('category_', 'Category: ')} type="pie" data={v} />
          ))}
        </div>
      )}
    </div>
  );
};

export default AnalysisResult;
