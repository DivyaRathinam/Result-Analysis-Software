import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../utils/api";
import toast from "react-hot-toast";
import ChartCard from "../components/ChartCard";
import HeatmapChart from "../components/HeatmapChart";
import { motion } from "framer-motion";
import { ArrowLeft, FileText, Download, BarChart3, Brain, Sparkles, Shield, TrendingUp, Search, Lightbulb, AlertTriangle, Table2, Loader2 } from "lucide-react";

const TABS = [
  { id: "preview", label: "Preview", icon: Table2 },
  { id: "summary", label: "Summary", icon: FileText },
  { id: "insights", label: "AI Insights", icon: Brain },
  { id: "cleaning", label: "Cleaning", icon: Shield },
  { id: "visualize", label: "Visualizations", icon: BarChart3 },
  { id: "correlation", label: "Correlation", icon: TrendingUp },
  { id: "outliers", label: "Outliers", icon: AlertTriangle },
  { id: "predict", label: "Predict", icon: Sparkles },
  { id: "recommendations", label: "Recommendations", icon: Lightbulb },
  { id: "query", label: "Custom Query", icon: Search },
];

export default function DatasetView() {
  const { id } = useParams();
  const [dataset, setDataset] = useState(null);
  const [activeTab, setActiveTab] = useState("preview");
  const [results, setResults] = useState({});
  const [loadingTab, setLoadingTab] = useState(null);
  const [targetCol, setTargetCol] = useState("");
  const [queryStr, setQueryStr] = useState("");
  const [outlierMethod, setOutlierMethod] = useState("iqr");

  useEffect(() => {
    api.get(`/files/${id}`).then((res) => {
      setDataset(res.data.dataset);
      if (res.data.dataset.columns?.length > 0) setTargetCol(res.data.dataset.columns[0]);
    }).catch(() => toast.error("Failed to load dataset"));
  }, [id]);

  const runAnalysis = async (type, extra = {}) => {
    setLoadingTab(type);
    try {
      const res = await api.post(`/analysis/${id}/${type}`, extra);
      setResults((prev) => ({ ...prev, [type]: res.data }));
      toast.success(`${type} analysis complete`);
    } catch (err) {
      toast.error(err.response?.data?.error || "Analysis failed");
    } finally {
      setLoadingTab(null);
    }
  };

  const handleExport = async (format) => {
    try {
      const res = await api.get(`/export/${format}/${id}`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${dataset.originalName}_report.${format}`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success(`${format.toUpperCase()} exported!`);
    } catch (err) {
      toast.error("Export failed");
    }
  };

  if (!dataset) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-10 h-10 text-brand-500 animate-spin" /></div>;

  const numericCols = dataset.columns?.filter((c) => {
    const sample = dataset.data?.[0]?.[c];
    return typeof sample === "number";
  }) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <Link to="/" className="text-surface-300 hover:text-white transition-colors"><ArrowLeft className="w-5 h-5" /></Link>
          <div>
            <h1 className="text-2xl font-bold text-white">{dataset.originalName}</h1>
            <p className="text-sm text-surface-300">{dataset.rowCount} rows · {dataset.columnCount} columns · {dataset.fileType.toUpperCase()}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => handleExport("csv")} className="btn-secondary text-sm flex items-center gap-1.5"><Download className="w-4 h-4" />CSV</button>
          <button onClick={() => handleExport("pdf")} className="btn-primary text-sm flex items-center gap-1.5"><Download className="w-4 h-4" />PDF Report</button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-2 mb-6 scrollbar-hide">
        {TABS.map((tab) => (
          <button key={tab.id} onClick={() => { setActiveTab(tab.id); if (tab.id !== "preview" && tab.id !== "query" && !results[tab.id]) runAnalysis(tab.id, tab.id === "outliers" ? { method: outlierMethod } : tab.id === "predict" ? { target: targetCol } : {}); }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${activeTab === tab.id ? "bg-brand-600 text-white" : "text-surface-300 hover:bg-surface-200/10"}`}>
            <tab.icon className="w-4 h-4" />{tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        {loadingTab === activeTab ? (
          <div className="card flex items-center justify-center py-16"><Loader2 className="w-8 h-8 text-brand-500 animate-spin" /><span className="ml-3 text-surface-300">Analyzing...</span></div>
        ) : (
          <>
            {/* PREVIEW */}
            {activeTab === "preview" && dataset.data && (
              <div className="card overflow-x-auto">
                <h3 className="text-lg font-semibold text-white mb-4">Data Preview (First 50 Rows)</h3>
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-surface-300/20">{dataset.columns.map((col) => <th key={col} className="text-left py-2 px-3 text-surface-300 font-medium text-xs">{col}</th>)}</tr></thead>
                  <tbody>{dataset.data.slice(0, 50).map((row, i) => <tr key={i} className="border-b border-surface-300/10 hover:bg-surface-200/5">{dataset.columns.map((col) => <td key={col} className="py-2 px-3 text-surface-200 text-xs truncate max-w-[200px]">{row[col] != null ? String(row[col]) : <span className="text-surface-300/40">null</span>}</td>)}</tr>)}</tbody>
                </table>
              </div>
            )}

            {/* SUMMARY */}
            {activeTab === "summary" && results.summary?.summary && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[["Total Rows", results.summary.summary.totalRows, "text-brand-400"], ["Total Columns", results.summary.summary.totalColumns, "text-cyan-400"], ["Missing Values", results.summary.summary.totalMissing, "text-amber-400"], ["Duplicate Rows", results.summary.summary.duplicateRows, "text-red-400"]].map(([label, value, color]) => (
                    <div key={label} className="card text-center"><p className={`text-2xl font-bold ${color}`}>{value}</p><p className="text-xs text-surface-300 mt-1">{label}</p></div>
                  ))}
                </div>
                {results.summary.summary.statistics && (
                  <div className="card overflow-x-auto">
                    <h3 className="text-lg font-semibold text-white mb-4">Statistical Summary</h3>
                    <table className="w-full text-sm">
                      <thead><tr className="border-b border-surface-300/20"><th className="text-left py-2 px-3 text-surface-300 text-xs">Column</th>{["Mean", "Median", "Std", "Min", "Max", "Q1", "Q3"].map((h) => <th key={h} className="text-right py-2 px-3 text-surface-300 text-xs">{h}</th>)}</tr></thead>
                      <tbody>{Object.entries(results.summary.summary.statistics).map(([col, stats]) => (
                        <tr key={col} className="border-b border-surface-300/10"><td className="py-2 px-3 text-brand-400 font-medium text-xs">{col}</td>{["mean", "median", "std", "min", "max", "q1", "q3"].map((k) => <td key={k} className="text-right py-2 px-3 text-surface-200 text-xs font-mono">{stats[k]}</td>)}</tr>
                      ))}</tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* INSIGHTS */}
            {activeTab === "insights" && results.insights?.insights && (
              <div className="space-y-3">{results.insights.insights.length === 0 ? <div className="card text-center py-8 text-surface-300">No significant insights found</div> : results.insights.insights.map((insight, i) => (
                <div key={i} className={`card border-l-4 ${insight.severity === "warning" ? "border-l-amber-500" : insight.severity === "important" ? "border-l-red-500" : "border-l-brand-500"}`}>
                  <div className="flex items-start gap-3">
                    <span className={insight.severity === "warning" ? "badge-warning" : insight.severity === "important" ? "badge-danger" : "badge-info"}>{insight.type}</span>
                    <p className="text-sm text-surface-200">{insight.message}</p>
                  </div>
                </div>
              ))}</div>
            )}

            {/* CLEANING */}
            {activeTab === "cleaning" && results.cleaning?.suggestions && (
              <div className="space-y-3">{results.cleaning.suggestions.length === 0 ? <div className="card text-center py-8 text-surface-300">Your data looks clean!</div> : results.cleaning.suggestions.map((s, i) => (
                <div key={i} className="card flex items-center gap-4">
                  <span className={s.priority === "high" ? "badge-danger" : s.priority === "medium" ? "badge-warning" : "badge-success"}>{s.priority}</span>
                  <div><p className="text-sm font-medium text-white">{s.column}</p><p className="text-xs text-surface-300">{s.action}</p></div>
                </div>
              ))}</div>
            )}

            {/* VISUALIZATIONS */}
            {activeTab === "visualize" && results.visualize?.charts && (
              <div className="grid gap-4 md:grid-cols-2">{results.visualize.charts.map((chart, i) => <ChartCard key={i} chart={chart} />)}</div>
            )}

            {/* CORRELATION */}
            {activeTab === "correlation" && results.correlation && (
              <div className="card">
                <h3 className="text-lg font-semibold text-white mb-4">Correlation Heatmap</h3>
                {results.correlation.matrix ? <HeatmapChart data={results.correlation.matrix} columns={results.correlation.columns} /> : <p className="text-surface-300 text-sm">{results.correlation.error || "Need at least 2 numeric columns"}</p>}
              </div>
            )}

            {/* OUTLIERS */}
            {activeTab === "outliers" && (
              <div className="space-y-4">
                <div className="card flex items-center gap-4">
                  <span className="text-sm text-surface-300">Method:</span>
                  <select value={outlierMethod} onChange={(e) => setOutlierMethod(e.target.value)} className="input-field w-40 text-sm">
                    <option value="iqr">IQR</option><option value="zscore">Z-Score</option>
                  </select>
                  <button onClick={() => runAnalysis("outliers", { method: outlierMethod })} className="btn-primary text-sm">Re-run</button>
                </div>
                {results.outliers?.outliers && Object.entries(results.outliers.outliers).map(([col, info]) => (
                  <div key={col} className="card">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-white">{col}</h4>
                      <span className={info.count > 0 ? "badge-danger" : "badge-success"}>{info.count} outlier(s)</span>
                    </div>
                    {info.values.length > 0 && <p className="text-xs text-surface-300 font-mono">Values: {info.values.slice(0, 15).join(", ")}{info.values.length > 15 ? "..." : ""}</p>}
                  </div>
                ))}
              </div>
            )}

            {/* PREDICT */}
            {activeTab === "predict" && (
              <div className="space-y-4">
                <div className="card flex items-center gap-4 flex-wrap">
                  <span className="text-sm text-surface-300">Target column:</span>
                  <select value={targetCol} onChange={(e) => setTargetCol(e.target.value)} className="input-field w-48 text-sm">
                    {numericCols.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <button onClick={() => runAnalysis("predict", { target: targetCol })} className="btn-primary text-sm">Run Prediction</button>
                </div>
                {results.predict && results.predict.success !== false && (
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="card">
                      <h4 className="font-semibold text-white mb-3">Model Performance</h4>
                      <div className="space-y-2">
                        <div><span className="text-xs text-surface-300">Model: </span><span className="text-sm text-white">{results.predict.model}</span></div>
                        <div><span className="text-xs text-surface-300">Training Score: </span><span className="text-sm font-mono text-emerald-400">{results.predict.trainScore}</span></div>
                        <div><span className="text-xs text-surface-300">Test Score: </span><span className="text-sm font-mono text-brand-400">{results.predict.testScore}</span></div>
                      </div>
                    </div>
                    {results.predict.featureImportance && (
                      <div className="card">
                        <h4 className="font-semibold text-white mb-3">Feature Importance</h4>
                        {Object.entries(results.predict.featureImportance).sort((a, b) => b[1] - a[1]).map(([feat, imp]) => (
                          <div key={feat} className="flex items-center gap-2 mb-2">
                            <span className="text-xs text-surface-300 w-24 truncate">{feat}</span>
                            <div className="flex-1 h-2 bg-dark-900 rounded-full"><div className="h-full bg-brand-500 rounded-full" style={{ width: `${Math.min(imp / Math.max(...Object.values(results.predict.featureImportance)) * 100, 100)}%` }} /></div>
                            <span className="text-xs font-mono text-surface-200 w-12 text-right">{imp}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {results.predict?.success === false && <div className="card text-red-400 text-sm">{results.predict.error}</div>}
              </div>
            )}

            {/* RECOMMENDATIONS */}
            {activeTab === "recommendations" && results.recommendations?.recommendations && (
              <div className="space-y-3">{results.recommendations.recommendations.map((rec, i) => (
                <div key={i} className="card border-l-4 border-l-brand-500">
                  <div className="flex items-start gap-3">
                    <span className="badge-info">{rec.category}</span>
                    <div><p className="text-sm text-white font-medium">{rec.recommendation}</p><p className="text-xs text-surface-300 mt-1">Impact: {rec.impact}</p></div>
                  </div>
                </div>
              ))}</div>
            )}

            {/* CUSTOM QUERY */}
            {activeTab === "query" && (
              <div className="space-y-4">
                <div className="card">
                  <h3 className="text-lg font-semibold text-white mb-2">Custom Query</h3>
                  <p className="text-xs text-surface-300 mb-3">Use pandas query syntax. Example: <code className="bg-dark-900 px-1.5 py-0.5 rounded text-brand-400">age &gt; 30 and salary &gt; 50000</code></p>
                  <div className="flex gap-2">
                    <input value={queryStr} onChange={(e) => setQueryStr(e.target.value)} className="input-field flex-1" placeholder="Enter query..." />
                    <button onClick={() => runAnalysis("query", { query: queryStr })} className="btn-primary text-sm">Run</button>
                  </div>
                </div>
                {results.query?.data && (
                  <div className="card overflow-x-auto">
                    <p className="text-sm text-surface-300 mb-3">{results.query.resultCount} of {results.query.totalCount} rows matched</p>
                    <table className="w-full text-sm">
                      <thead><tr className="border-b border-surface-300/20">{Object.keys(results.query.data[0] || {}).map((col) => <th key={col} className="text-left py-2 px-3 text-surface-300 text-xs">{col}</th>)}</tr></thead>
                      <tbody>{results.query.data.slice(0, 50).map((row, i) => <tr key={i} className="border-b border-surface-300/10">{Object.values(row).map((val, j) => <td key={j} className="py-2 px-3 text-surface-200 text-xs">{val != null ? String(val) : ""}</td>)}</tr>)}</tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}
