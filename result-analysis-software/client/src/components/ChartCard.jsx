import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

const COLORS = ["#3b82f6", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#14b8a6"];

export default function ChartCard({ chart }) {
  const renderChart = () => {
    switch (chart.type) {
      case "bar":
        return (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chart.data}><CartesianGrid strokeDasharray="3 3" stroke="#334155" /><XAxis dataKey={chart.xKey || "name"} tick={{ fill: "#94a3b8", fontSize: 10 }} angle={-30} textAnchor="end" height={60} /><YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} /><Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: "8px", color: "#e2e8f0" }} /><Bar dataKey={chart.yKey || "value"} fill="#3b82f6" radius={[4, 4, 0, 0]} /></BarChart>
          </ResponsiveContainer>
        );
      case "line":
        return (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chart.data}><CartesianGrid strokeDasharray="3 3" stroke="#334155" /><XAxis dataKey={chart.xKey || "x"} tick={{ fill: "#94a3b8", fontSize: 10 }} /><YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} /><Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: "8px", color: "#e2e8f0" }} /><Line type="monotone" dataKey={chart.yKey || "y"} stroke="#8b5cf6" strokeWidth={2} dot={{ fill: "#8b5cf6", r: 3 }} /></LineChart>
          </ResponsiveContainer>
        );
      case "pie":
        return (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart><Pie data={chart.data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={{ stroke: "#64748b" }}>{chart.data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: "8px", color: "#e2e8f0" }} /><Legend /></PieChart>
          </ResponsiveContainer>
        );
      default:
        return <p className="text-surface-300 text-sm">Unsupported chart type</p>;
    }
  };

  return (
    <div className="card">
      <h3 className="text-sm font-semibold text-white mb-4">{chart.title}</h3>
      {renderChart()}
    </div>
  );
}
