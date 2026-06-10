import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { runMITMAttack } from '../api';
import MITMTableVisualizer from './MITMTableVisualizer';
import AttackVisualization from './AttackVisualization';

export default function MITMPanel({ encryptResult }) {
  const [attackResult, setAttackResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({ phase: '', percent: 0 });
  const [error, setError] = useState('');

  const handleAttack = async () => {
    if (!encryptResult) {
      setError('Please run encryption first.');
      return;
    }

    setError('');
    setLoading(true);
    setAttackResult(null);

    // Simulate progress phases
    setProgress({ phase: 'Building Forward Table (Phase 1)', percent: 0 });

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev.percent < 45) {
          return { phase: 'Building Forward Table — Encrypting with all K1 values...', percent: prev.percent + 3 };
        } else if (prev.percent < 50) {
          return { phase: 'Phase 1 Complete. Starting Phase 2...', percent: 50 };
        } else if (prev.percent < 90) {
          return { phase: 'Searching Reverse Table — Decrypting with all K2 values...', percent: prev.percent + 3 };
        } else {
          return { phase: 'Verifying candidate key pairs...', percent: 95 };
        }
      });
    }, 60);

    try {
      const data = await runMITMAttack(encryptResult.plaintext, encryptResult.ciphertext);
      clearInterval(progressInterval);

      if (data.error) {
        setError(data.error);
        setProgress({ phase: '', percent: 0 });
      } else {
        setProgress({ phase: 'Attack Complete!', percent: 100 });
        setTimeout(() => {
          setAttackResult(data);
        }, 400);
      }
    } catch (e) {
      clearInterval(progressInterval);
      setError('Failed to connect to backend.');
      setProgress({ phase: '', percent: 0 });
    }

    setLoading(false);
  };

  return (
    <section className="py-16" id="mitm">
      <div className="page-container-wide">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">Meet-in-the-Middle Attack</h2>
          <p className="section-subtitle mb-10">
            Watch the MITM attack recover the encryption keys by building a forward table and
            searching for matches in the reverse direction.
          </p>
        </motion.div>

        {/* Attack Controls */}
        <div className="mb-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6">
            <button
              id="mitm-btn"
              className="btn-attack"
              onClick={handleAttack}
              disabled={loading || !encryptResult}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Running Attack...
                </span>
              ) : (
                'Run MITM Attack'
              )}
            </button>

            {!encryptResult && (
              <span className="text-sm text-amber-400">
                Encrypt plaintext first before running the attack.
              </span>
            )}

            {encryptResult && !loading && !attackResult && (
              <span className="text-sm text-slate-400">
                Ready to attack. Known: P = "{encryptResult.plaintext}", C = {encryptResult.ciphertext.toUpperCase()}
              </span>
            )}
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Progress */}
          <AnimatePresence>
            {loading && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <div className="mb-3">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-cyan-400 font-medium">{progress.phase}</span>
                    <span className="text-slate-400 font-mono">{progress.percent}%</span>
                  </div>
                  <div className="progress-bar-track">
                    <motion.div
                      className="progress-bar-fill"
                      style={{
                        width: `${progress.percent}%`,
                        background: progress.percent < 50
                          ? '#22d3ee'
                          : progress.percent < 95
                          ? '#3b82f6'
                          : '#10b981',
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mt-4">
                  <div className="text-center p-3 rounded-lg bg-cyan-500/5">
                    <div className="text-xl font-bold text-cyan-400 font-mono">
                      {progress.percent < 50 ? Math.floor(progress.percent * 5.12) : 256}
                    </div>
                    <div className="text-xs text-slate-500">Forward Encryptions</div>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-purple-500/5">
                    <div className="text-xl font-bold text-purple-400 font-mono">
                      {progress.percent > 50 ? Math.floor((progress.percent - 50) * 5.12) : 0}
                    </div>
                    <div className="text-xs text-slate-500">Reverse Decryptions</div>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-green-500/5">
                    <div className="text-xl font-bold text-green-400 font-mono">
                      {progress.percent >= 95 ? '?' : '0'}
                    </div>
                    <div className="text-xs text-slate-500">Matches Found</div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results Summary */}
          <AnimatePresence>
            {attackResult && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="p-5 rounded-xl bg-green-500/8">
                  <div className="flex items-center gap-3 mb-4">
                    <h3 className="text-lg font-bold text-green-400">
                      {attackResult.recovered ? 'Keys Successfully Recovered!' : 'Attack Complete'}
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold font-mono text-cyan-400">256</div>
                      <div className="text-xs text-slate-500">Forward Ops</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold font-mono text-purple-400">256</div>
                      <div className="text-xs text-slate-500">Reverse Ops</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold font-mono text-amber-400">
                        {attackResult.totalCandidates}
                      </div>
                      <div className="text-xs text-slate-500">Candidates</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold font-mono text-green-400">512</div>
                      <div className="text-xs text-slate-500">Total Ops (vs 65,536)</div>
                    </div>
                  </div>

                  {attackResult.recovered && (
                    <div className="mt-4 pt-4 flex flex-wrap gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-slate-400">Recovered K1:</span>
                        <span className="hex-display text-sm" style={{ color: '#22d3ee', background: 'rgba(34,211,238,0.08)' }}>
                          {attackResult.recovered.k1}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-slate-400">Recovered K2:</span>
                        <span className="hex-display text-sm" style={{ color: '#a78bfa', background: 'rgba(167,139,250,0.08)' }}>
                          {attackResult.recovered.k2}
                        </span>
                      </div>
                      {encryptResult && attackResult.recovered.k1 === encryptResult.k1 && attackResult.recovered.k2 === encryptResult.k2 && (
                        <span className="stat-badge bg-green-500/10 text-green-400">
                          ✓ Exact match with original keys
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Table Visualizer */}
        {attackResult && (
          <MITMTableVisualizer attackResult={attackResult} />
        )}

        {/* Attack Side-by-Side Visualization */}
        {attackResult && encryptResult && (
          <AttackVisualization attackResult={attackResult} encryptResult={encryptResult} />
        )}
      </div>
    </section>
  );
}
