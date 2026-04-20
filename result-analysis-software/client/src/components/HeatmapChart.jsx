export default function HeatmapChart({ data, columns }) {
  if (!data || !columns) return null;
  const getColor = (val) => {
    if (val >= 0.8) return "bg-blue-500";
    if (val >= 0.5) return "bg-blue-400/70";
    if (val >= 0.2) return "bg-blue-300/40";
    if (val >= -0.2) return "bg-surface-300/20";
    if (val >= -0.5) return "bg-red-300/40";
    if (val >= -0.8) return "bg-red-400/70";
    return "bg-red-500";
  };

  return (
    <div className="overflow-x-auto">
      <table className="text-xs">
        <thead>
          <tr><th className="p-2" />{columns.map((c) => <th key={c} className="p-2 text-surface-300 font-medium truncate max-w-[80px]">{c}</th>)}</tr>
        </thead>
        <tbody>
          {columns.map((row) => (
            <tr key={row}>
              <td className="p-2 text-surface-300 font-medium truncate max-w-[80px]">{row}</td>
              {columns.map((col) => {
                const val = data[row]?.[col] ?? 0;
                return <td key={col} className={`p-2 text-center rounded ${getColor(val)}`} title={`${row} × ${col}: ${val}`}><span className="text-white font-mono">{val.toFixed(2)}</span></td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
