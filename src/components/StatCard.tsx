interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueClass?: string;
  tint: 'sky' | 'emerald' | 'violet';
}

const tints: Record<StatCardProps['tint'], { chip: string; glow: string }> = {
  sky: {
    chip: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    glow: 'hover:shadow-sky-500/10 group-hover:bg-sky-500/25',
  },
  emerald: {
    chip: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    glow: 'hover:shadow-emerald-500/10 group-hover:bg-emerald-500/25',
  },
  violet: {
    chip: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
    glow: 'hover:shadow-violet-500/10 group-hover:bg-violet-500/25',
  },
};

export default function StatCard({ icon, label, value, valueClass, tint }: StatCardProps) {
  const t = tints[tint];
  return (
    <div className="group card-interactive rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur animate-fade-up">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors duration-300 ${t.chip} ${t.glow}`}>
          <span className="transition-transform duration-300 group-hover:scale-125 group-hover:-rotate-6 inline-block">{icon}</span>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
          <p className={`text-2xl font-bold ${valueClass ?? 'text-slate-100'}`}>{value}</p>
        </div>
      </div>
    </div>
  );
}
