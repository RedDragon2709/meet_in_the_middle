import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { encryptDoubleDES } from '../api';

export default function DoubleDESSimulator({ onEncryptResult }) {
  const [plaintext, setPlaintext] = useState('HELLO123');
  const [k1, setK1] = useState(58);
  const [k2, setK2] = useState(199);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleEncrypt = async () => {
    setError('');
    if (plaintext.length !== 8) {
      setError('Plaintext must be exactly 8 characters.');
      return;
    }
    if (k1 < 0 || k1 > 255 || k2 < 0 || k2 > 255) {
      setError('Keys must be between 0 and 255.');
      return;
    }

    setLoading(true);
    try {
      const data = await encryptDoubleDES(plaintext, k1, k2);
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data);
        onEncryptResult?.(data);
      }
    } catch (e) {
      setError('Failed to connect to backend. Make sure the server is running.');
    }
    setLoading(false);
  };

  const handleReset = () => {
    setPlaintext('HELLO123');
    setK1(58);
    setK2(199);
    setResult(null);
    setError('');
    onEncryptResult?.(null);
  };

  return (
    <section className="py-16" id="simulator">
      <div className="page-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">Double DES Simulator</h2>
          <p className="section-subtitle mb-10">
            Enter an 8-character plaintext and two keys (K1, K2) to perform Double DES encryption.
          </p>
        </motion.div>

        <div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {/* Plaintext */}
            <div className="md:col-span-3">
              <label className="input-label">Plaintext (8 characters)</label>
              <input
                id="plaintext-input"
                type="text"
                className="crypto-input"
                value={plaintext}
                onChange={e => setPlaintext(e.target.value)}
                maxLength={8}
                placeholder="Enter exactly 8 characters"
              />
              <div className="flex justify-between mt-1.5">
                <span className="text-xs text-slate-500">
                  {plaintext.length}/8 characters
                </span>
                {plaintext.length === 8 && (
                  <span className="text-xs text-green-400">✓ Valid</span>
                )}
              </div>
            </div>

            {/* K1 */}
            <div>
              <label className="input-label">Key K1 (0–255)</label>
              <input
                id="k1-input"
                type="number"
                className="crypto-input"
                value={k1}
                onChange={e => setK1(parseInt(e.target.value) || 0)}
                min={0}
                max={255}
              />
              <div className="mt-2">
                <input
                  type="range"
                  min={0}
                  max={255}
                  value={k1}
                  onChange={e => setK1(parseInt(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>
            </div>

            {/* K2 */}
            <div>
              <label className="input-label">Key K2 (0–255)</label>
              <input
                id="k2-input"
                type="number"
                className="crypto-input"
                value={k2}
                onChange={e => setK2(parseInt(e.target.value) || 0)}
                min={0}
                max={255}
              />
              <div className="mt-2">
                <input
                  type="range"
                  min={0}
                  max={255}
                  value={k2}
                  onChange={e => setK2(parseInt(e.target.value))}
                  className="w-full accent-blue-400"
                />
              </div>
            </div>

            {/* Key info */}
            <div className="flex flex-col justify-center">
              <div className="text-xs text-slate-500 mb-2">DES Key (hex)</div>
              <div className="hex-display text-xs">
                K1 → {k1.toString(16).padStart(2, '0').toUpperCase().padStart(16, '0')}
              </div>
              <div className="hex-display text-xs mt-2">
                K2 → {k2.toString(16).padStart(2, '0').toUpperCase().padStart(16, '0')}
              </div>
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-lg bg-red-500/10 text-red-400 text-sm"
            >
              {error}
            </motion.div>
          )}

          <div className="flex gap-4 mt-2">
            <button
              id="encrypt-btn"
              className="btn-primary"
              onClick={handleEncrypt}
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Encrypting...
                </span>
              ) : (
                'Encrypt'
              )}
            </button>
            <button className="btn-secondary" onClick={handleReset}>
              Reset
            </button>
          </div>
        </div>

        {/* Results */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="mt-10 glow-cyan"
            >
              <h3 className="text-lg font-semibold text-white mb-5">
                Encryption Result
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ResultCard label="Plaintext" value={result.plaintext} subValue={result.plaintextHex} color="cyan" />
                <ResultCard label="K1" value={result.k1} subValue={`0x${result.k1.toString(16).padStart(2, '0')}`} color="blue" />
                <ResultCard label="K2" value={result.k2} subValue={`0x${result.k2.toString(16).padStart(2, '0')}`} color="purple" />
                <ResultCard label="Intermediate (M)" value={result.intermediate} color="amber" mono />
                <ResultCard label="Ciphertext (C)" value={result.ciphertext} color="green" mono full />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function ResultCard({ label, value, subValue, color, mono, full }) {
  const colors = {
    cyan: { bg: 'rgba(34,211,238,0.08)', text: '#22d3ee' },
    blue: { bg: 'rgba(59,130,246,0.08)', text: '#3b82f6' },
    green: { bg: 'rgba(16,185,129,0.08)', text: '#10b981' },
    purple: { bg: 'rgba(167,139,250,0.08)', text: '#a78bfa' },
    amber: { bg: 'rgba(245,158,11,0.08)', text: '#f59e0b' },
  };
  const c = colors[color] || colors.cyan;

  return (
    <div
      className={`p-4 rounded-xl ${full ? 'md:col-span-2' : ''}`}
      style={{ background: c.bg }}
    >
      <div className="text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: c.text }}>
        {label}
      </div>
      <div
        className={`text-lg font-bold ${mono ? 'font-mono text-sm' : ''} break-all`}
        style={{ color: c.text }}
      >
        {typeof value === 'number' ? value : (mono ? value?.toUpperCase() : value)}
      </div>
      {subValue && <div className="text-xs text-slate-500 mt-1 font-mono">{subValue}</div>}
    </div>
  );
}
