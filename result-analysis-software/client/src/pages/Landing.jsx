import React from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Upload, Brain, PieChart, FileText, Shield, Zap, TrendingUp, ArrowRight, Sparkles, Search, Download, GitCompare, AlertTriangle } from 'lucide-react';

const features = [
  { icon: Upload, title: 'Universal File Upload', desc: 'CSV, Excel, JSON, and PDF with automatic format detection and drag-and-drop.', color: 'from-blue-500 to-blue-600' },
  { icon: Brain, title: 'AI-Powered Insights', desc: 'ML models detect trends, anomalies, and key patterns automatically.', color: 'from-purple-500 to-purple-600' },
  { icon: PieChart, title: 'Dynamic Visualizations', desc: 'Auto-generated bar, line, pie, area charts and correlation heatmaps.', color: 'from-pink-500 to-pink-600' },
  { icon: TrendingUp, title: 'Predictive Analytics', desc: 'Linear regression forecasting with trend analysis and R² scoring.', color: 'from-green-500 to-green-600' },
  { icon: AlertTriangle, title: 'Outlier Detection', desc: 'Z-score and IQR-based anomaly detection across all numeric columns.', color: 'from-orange-500 to-orange-600' },
  { icon: GitCompare, title: 'Multi-Dataset Compare', desc: 'Compare multiple datasets to identify trends and differences.', color: 'from-teal-500 to-teal-600' },
  { icon: Search, title: 'Custom Queries', desc: 'Filter, sort, and explore data with custom query analysis.', color: 'from-indigo-500 to-indigo-600' },
  { icon: Download, title: 'Export Reports', desc: 'Download analysis as PDF or CSV reports with full insights.', color: 'from-cyan-500 to-cyan-600' },
  { icon: Shield, title: 'Secure & Private', desc: 'JWT authentication, encrypted storage, and data validation.', color: 'from-red-500 to-red-600' },
  { icon: Sparkles, title: 'Smart Cleaning', desc: 'AI suggestions for handling missing values, duplicates, and formats.', color: 'from-amber-500 to-amber-600' },
  { icon: FileText, title: 'Data Preview', desc: 'Preview uploaded data before processing to ensure correctness.', color: 'from-emerald-500 to-emerald-600' },
  { icon: Zap, title: 'Real-Time Status', desc: 'Live processing feedback: uploading, validating, analyzing, done.', color: 'from-violet-500 to-violet-600' },
];

const Landing = () => (
  <div className="min-h-screen">
    {/* Hero */}
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-brand-600 via-brand-700 to-indigo-900" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.1),transparent_50%)]" />
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-gray-50 dark:from-gray-950 to-transparent" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-36">
        <div className="text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-full px-5 py-2 mb-8 border border-white/20">
            <Sparkles className="w-4 h-4 text-yellow-300" />
            <span className="text-sm font-medium text-white/90">AI-Powered Data Analysis Platform</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-[1.1] tracking-tight">
            Transform Data Into<br />
            <span className="bg-gradient-to-r from-blue-200 via-purple-200 to-pink-200 bg-clip-text text-transparent">Actionable Insights</span>
          </h1>
          <p className="text-lg md:text-xl text-blue-100/80 mb-10 max-w-2xl mx-auto leading-relaxed">
            Upload any dataset — student results, business reports, or general data. Our ML engine automatically analyzes, visualizes, predicts, and explains your data.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="inline-flex items-center gap-2 bg-white text-brand-700 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-blue-50 transition-all shadow-2xl hover:shadow-white/25 hover:scale-105">
              Get Started Free <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/login" className="inline-flex items-center gap-2 border-2 border-white/30 text-white px-8 py-4 rounded-2xl font-semibold text-lg hover:bg-white/10 backdrop-blur transition-all">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </section>

    {/* Features */}
    <section className="py-24 bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="badge-info mb-4 inline-block">20 Powerful Features</span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">Everything You Need</h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-lg">Comprehensive data analysis suite powered by machine learning and modern visualization.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {features.map((f, i) => (
            <div key={i} className="card-hover p-5 group">
              <div className={'w-10 h-10 rounded-xl bg-gradient-to-br ' + f.color + ' flex items-center justify-center mb-3 shadow-lg group-hover:scale-110 transition-transform'}>
                <f.icon className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{f.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* How it works */}
    <section className="py-24 bg-white dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-4xl font-bold text-center text-gray-900 dark:text-white mb-16">How It Works</h2>
        <div className="grid md:grid-cols-4 gap-8">
          {[
            { step: '1', title: 'Upload', desc: 'Drag & drop CSV, Excel, JSON, or PDF', icon: Upload },
            { step: '2', title: 'Validate', desc: 'Auto-detect format, check data quality', icon: Shield },
            { step: '3', title: 'Analyze', desc: 'ML models find patterns & predict trends', icon: Brain },
            { step: '4', title: 'Visualize', desc: 'Interactive charts, reports & exports', icon: PieChart },
          ].map((s, i) => (
            <div key={i} className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-brand-500 to-brand-700 text-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-brand group-hover:scale-110 transition-transform">
                <s.icon className="w-7 h-7" />
              </div>
              <div className="text-xs font-bold text-brand-600 mb-1">STEP {s.step}</div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-1">{s.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Footer */}
    <footer className="bg-gray-900 text-gray-400 py-12 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <div className="flex items-center justify-center gap-2 text-white mb-3">
          <div className="w-7 h-7 bg-gradient-to-br from-brand-500 to-brand-700 rounded-lg flex items-center justify-center">
            <BarChart3 className="w-4 h-4" />
          </div>
          <span className="font-bold">ResultAnalyzer</span>
        </div>
        <p className="text-sm">Intelligent Data Analysis Platform &bull; All 20 Features Included</p>
        <p className="text-xs mt-2 text-gray-500">&copy; 2026 Result Analysis Software. All rights reserved.</p>
      </div>
    </footer>
  </div>
);

export default Landing;
