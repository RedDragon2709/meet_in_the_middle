import { motion } from 'framer-motion';

export default function AttackVisualization({ attackResult, encryptResult }) {
  if (!attackResult || !attackResult.recovered) return null;

  const { recovered } = attackResult;

  // Find the matching intermediate from the forward table
  const matchEntry = attackResult.forwardEntries.find(e => e.k1 === recovered.k1);
  const matchIntermediate = matchEntry ? matchEntry.intermediate : '???';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="p-8 glow-green"
    >
      <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
        Attack Visualization — Meet in the Middle
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left: Forward Path */}
        <div className="flex flex-col items-center gap-3">
          <div className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">
            Forward Path
          </div>

          <div className="flow-node w-full">
            <span className="flow-node-label">Plaintext (P)</span>
            <span className="flow-node-value">{encryptResult.plaintext}</span>
          </div>

          <Arrow color="#22d3ee" />

          <div className="flow-node w-full active" style={{ borderColor: '#22d3ee' }}>
            <span className="flow-node-label">DES Encrypt</span>
            <span className="text-xs text-cyan-400 font-mono">K1 = {recovered.k1}</span>
          </div>

          <Arrow color="#22d3ee" />

          <motion.div
            animate={{ boxShadow: ['0 0 10px rgba(16,185,129,0.2)', '0 0 30px rgba(16,185,129,0.5)', '0 0 10px rgba(16,185,129,0.2)'] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flow-node w-full"
            style={{ borderColor: '#10b981', background: 'rgba(16,185,129,0.08)' }}
          >
            <span className="flow-node-label" style={{ color: '#10b981' }}>Intermediate</span>
            <span className="flow-node-value text-xs" style={{ color: '#10b981' }}>
              {matchIntermediate.toUpperCase()}
            </span>
          </motion.div>
        </div>

        {/* Center: Match */}
        <div className="flex flex-col items-center justify-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
            className="text-center"
          >
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="w-24 h-24 mx-auto mb-4 rounded-full flex items-center justify-center"
              style={{
                border: 'none',
              }}
            >
              <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center">
                <span className="text-lg font-bold text-green-400 font-mono">=</span>
              </div>
            </motion.div>

            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-lg font-bold text-green-400 mb-2"
            >
              MEET IN THE MIDDLE
            </motion.div>

            <div className="text-sm text-slate-400 mb-1">
              E(K1, P) = D(K2, C)
            </div>

            <div className="text-xs text-slate-500 font-mono">
              {matchIntermediate.toUpperCase()}
            </div>

            {/* Connection lines (simplified visual) */}
            <div className="flex items-center justify-center gap-6 mt-4">
              <div className="flex items-center gap-1">
                <div className="w-8 h-0.5 bg-cyan-400" />
                <div className="w-2 h-2 rounded-full bg-cyan-400" />
              </div>
              <span className="text-green-400 text-lg">=</span>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-purple-400" />
                <div className="w-8 h-0.5 bg-purple-400" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right: Reverse Path */}
        <div className="flex flex-col items-center gap-3">
          <div className="text-xs font-semibold text-purple-400 uppercase tracking-wider">
            Reverse Path
          </div>

          <div className="flow-node w-full">
            <span className="flow-node-label">Ciphertext (C)</span>
            <span className="flow-node-value text-xs">{encryptResult.ciphertext.toUpperCase()}</span>
          </div>

          <Arrow color="#a78bfa" />

          <div className="flow-node w-full active" style={{ borderColor: '#a78bfa' }}>
            <span className="flow-node-label">DES Decrypt</span>
            <span className="text-xs text-purple-400 font-mono">K2 = {recovered.k2}</span>
          </div>

          <Arrow color="#a78bfa" />

          <motion.div
            animate={{ boxShadow: ['0 0 10px rgba(16,185,129,0.2)', '0 0 30px rgba(16,185,129,0.5)', '0 0 10px rgba(16,185,129,0.2)'] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flow-node w-full"
            style={{ borderColor: '#10b981', background: 'rgba(16,185,129,0.08)' }}
          >
            <span className="flow-node-label" style={{ color: '#10b981' }}>Intermediate</span>
            <span className="flow-node-value text-xs" style={{ color: '#10b981' }}>
              {matchIntermediate.toUpperCase()}
            </span>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

function Arrow({ color }) {
  return (
    <div className="flex flex-col items-center">
      <div className="w-0.5 h-4" style={{ background: color }} />
      <svg width="10" height="6" viewBox="0 0 10 6">
        <path d="M5 6L0 0h10z" fill={color} />
      </svg>
    </div>
  );
}
