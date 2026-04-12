interface Props {
  title: string;
  value: string;
  subtitle?: string;
  health: 'green' | 'yellow' | 'red';
  icon: string;
}

export default function StatCard({ title, value, subtitle, health, icon }: Props) {
  const healthColors = {
    green: 'border-green-500/50 bg-green-950/20',
    yellow: 'border-amber-500/50 bg-amber-950/20',
    red: 'border-red-500/50 bg-red-950/20',
  };

  const healthIndicators = {
    green: '🟢',
    yellow: '🟡',
    red: '🔴',
  };

  return (
    <div className={`p-4 border rounded-md ${healthColors[health]}`}>
      <div className="flex items-start justify-between mb-2">
        <div className="text-sm font-semibold text-slate-400 uppercase tracking-wide">
          {title}
        </div>
        <div className="flex items-center gap-1">
          <span className="text-lg">{icon}</span>
          <span className="text-sm">{healthIndicators[health]}</span>
        </div>
      </div>
      <div className="text-2xl font-bold text-white mb-1">{value}</div>
      {subtitle && (
        <div className="text-xs text-slate-500">{subtitle}</div>
      )}
    </div>
  );
}
