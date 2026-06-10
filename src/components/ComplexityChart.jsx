import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, Legend
} from 'recharts';

const data = [
  { name: 'Brute Force', operations: 65536, fill: '#ef4444' },
  { name: 'MITM Attack', operations: 512, fill: '#10b981' },
];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card p-3">
        <p className="text-sm font-semibold text-white">{payload[0].payload.name}</p>
        <p className="text-sm font-mono" style={{ color: payload[0].payload.fill }}>
          {payload[0].value.toLocaleString()} operations
        </p>
      </div>
    );
  }
  return null;
};

export default function ComplexityChart() {
  return (
    <section className="py-16" id="complexity">
      <div className="page-container-wide">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">Complexity Comparison</h2>
          <p className="section-subtitle mb-10">
            See how the Meet-in-the-Middle attack dramatically reduces the computational effort
            compared to brute force.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="glass-card p-6"
          >
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-6">
              Operations Required (8-bit key demo)
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data} barSize={60}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#94a3b8', fontSize: 13 }}
                  axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                />
                <YAxis
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  tickFormatter={v => v.toLocaleString()}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="operations" radius={[8, 8, 0, 0]}>
                  {data.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>

            <div className="text-center mt-4">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 text-green-400 font-bold text-lg">
                128× Faster
              </span>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 gap-4">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-1">
                    Brute Force
                  </div>
                  <div className="text-3xl font-bold font-mono text-red-400">65,536</div>
                </div>
                <div className="text-right text-sm text-slate-500 font-mono">
                  256 × 256
                </div>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                Try every possible (K1, K2) pair. For n-bit keys: 2ⁿ × 2ⁿ = 2²ⁿ operations.
              </p>
              <div className="mt-3 p-3 rounded-lg bg-red-500/5 font-mono text-xs text-red-300">
                for k1 in range(256):<br />
                &nbsp;&nbsp;for k2 in range(256):<br />
                &nbsp;&nbsp;&nbsp;&nbsp;test(k1, k2)  # 65,536 tests
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="text-xs font-semibold text-green-400 uppercase tracking-wider mb-1">
                    MITM Attack
                  </div>
                  <div className="text-3xl font-bold font-mono text-green-400">512</div>
                </div>
                <div className="text-right text-sm text-slate-500 font-mono">
                  256 + 256
                </div>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                Build forward table + search reverse. For n-bit keys: 2ⁿ + 2ⁿ = 2ⁿ⁺¹ operations.
              </p>
              <div className="mt-3 p-3 rounded-lg bg-green-500/5 font-mono text-xs text-green-300">
                for k1 in range(256):<br />
                &nbsp;&nbsp;table[E(k1,P)] = k1  # 256 ops<br />
                for k2 in range(256):<br />
                &nbsp;&nbsp;lookup D(k2,C)  # 256 ops
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="glass-card p-6"
            >
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Operations Saved</div>
                  <div className="text-xl font-bold font-mono text-amber-400">65,024</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Memory Used</div>
                  <div className="text-xl font-bold font-mono text-blue-400">256</div>
                  <div className="text-xs text-slate-500">table entries</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Speedup</div>
                  <div className="text-xl font-bold font-mono text-green-400">128×</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
