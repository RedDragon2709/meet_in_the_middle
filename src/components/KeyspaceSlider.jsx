import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts';

const keyOptions = [
  { bits: 8, label: '8-bit' },
  { bits: 10, label: '10-bit' },
  { bits: 12, label: '12-bit' },
  { bits: 16, label: '16-bit' },
];

export default function KeyspaceSlider() {
  const [bits, setBits] = useState(8);

  const stats = useMemo(() => {
    const keyspace = Math.pow(2, bits);
    const bruteForce = keyspace * keyspace;
    const mitm = keyspace + keyspace;
    const speedup = bruteForce / mitm;

    return { keyspace, bruteForce, mitm, speedup };
  }, [bits]);

  const chartData = [
    { name: 'Brute Force', operations: stats.bruteForce, fill: '#ef4444' },
    { name: 'MITM', operations: stats.mitm, fill: '#10b981' },
  ];

  return (
    <section className="py-16" id="keyspace">
      <div className="page-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">Keyspace Explorer</h2>
          <p className="section-subtitle mb-10">
            See how MITM advantage scales with different key sizes. Drag the slider to change the key length.
          </p>
        </motion.div>

        <div>
          {/* Slider */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-3">
              <label className="input-label mb-0">Key Size</label>
              <span className="text-lg font-bold text-cyan-400 font-mono">{bits}-bit</span>
            </div>
            <input
              type="range"
              min={8}
              max={16}
              step={2}
              value={bits}
              onChange={e => setBits(parseInt(e.target.value))}
              className="w-full accent-cyan-400"
            />
            <div className="flex justify-between mt-2">
              {keyOptions.map(opt => (
                <button
                  key={opt.bits}
                  onClick={() => setBits(opt.bits)}
                  className={`text-xs px-3 py-1 rounded-full border cursor-pointer transition-all
                    ${bits === opt.bits
                      ? 'bg-cyan-500/15 border-cyan-500/30 text-cyan-400'
                      : 'bg-transparent border-white/10 text-slate-500 hover:text-slate-300'
                    }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard label="Keyspace" value={`2^${bits}`} sub={stats.keyspace.toLocaleString()} color="#22d3ee" />
            <StatCard label="Brute Force" value={`2^${bits * 2}`} sub={stats.bruteForce.toLocaleString()} color="#ef4444" />
            <StatCard label="MITM" value={`2^${bits}+1`} sub={stats.mitm.toLocaleString()} color="#10b981" />
            <StatCard label="Speedup" value={`${stats.speedup.toLocaleString()}×`} sub="times faster" color="#f59e0b" />
          </div>

          {/* Dynamic Chart */}
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} barSize={50}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="name"
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              />
              <YAxis
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                tickFormatter={v => v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v >= 1000 ? `${(v/1000).toFixed(0)}K` : v}
              />
              <Tooltip
                contentStyle={{
                  background: 'rgba(17,24,39,0.95)',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#f1f5f9',
                  fontFamily: 'JetBrains Mono',
                  fontSize: '0.8rem',
                }}
              />
              <Bar dataKey="operations" radius={[8, 8, 0, 0]}>
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* Formulas */}
          <div className="mt-6 p-4 rounded-xl bg-slate-800/50">
            <div className="text-xs text-slate-500 uppercase tracking-wider mb-3 font-semibold">Formulas</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-sm">
              <div className="text-red-300">
                Brute Force = 2<sup>{bits}</sup> × 2<sup>{bits}</sup> = 2<sup>{bits * 2}</sup> = {stats.bruteForce.toLocaleString()}
              </div>
              <div className="text-green-300">
                MITM = 2<sup>{bits}</sup> + 2<sup>{bits}</sup> = 2<sup>{bits}+1</sup> = {stats.mitm.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StatCard({ label, value, sub, color }) {
  return (
    <div
      className="p-4 rounded-xl text-center"
      style={{ background: `${color}08` }}
    >
      <div className="text-xl font-bold font-mono" style={{ color }}>{value}</div>
      <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider mt-1">{label}</div>
      <div className="text-xs text-slate-500 mt-0.5">{sub}</div>
    </div>
  );
}
