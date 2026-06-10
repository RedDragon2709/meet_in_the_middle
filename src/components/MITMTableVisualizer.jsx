import { useState } from 'react';
import { motion } from 'framer-motion';

export default function MITMTableVisualizer({ attackResult }) {
  const [activeTab, setActiveTab] = useState('forward');
  const [forwardPage, setForwardPage] = useState(0);
  const [reversePage, setReversePage] = useState(0);
  const PAGE_SIZE = 20;

  if (!attackResult) return null;

  const { forwardEntries, reverseEntries, candidates } = attackResult;

  // Find matching entries
  const matchedIntermediates = new Set();
  const matchedK1s = new Set();
  const matchedK2s = new Set();

  if (candidates) {
    candidates.forEach(c => {
      matchedK1s.add(c.k1);
      matchedK2s.add(c.k2);
    });
  }

  reverseEntries.forEach(e => {
    if (e.match) matchedIntermediates.add(e.intermediate);
  });

  const forwardSlice = forwardEntries.slice(forwardPage * PAGE_SIZE, (forwardPage + 1) * PAGE_SIZE);
  const reverseSlice = reverseEntries.slice(reversePage * PAGE_SIZE, (reversePage + 1) * PAGE_SIZE);
  const totalForwardPages = Math.ceil(forwardEntries.length / PAGE_SIZE);
  const totalReversePages = Math.ceil(reverseEntries.length / PAGE_SIZE);

  // Auto-navigate to the page with the match
  const goToMatch = (type) => {
    if (type === 'forward' && candidates.length > 0) {
      const k1 = candidates[0].k1;
      const idx = forwardEntries.findIndex(e => e.k1 === k1);
      setForwardPage(Math.floor(idx / PAGE_SIZE));
      setActiveTab('forward');
    } else if (type === 'reverse') {
      const matchIdx = reverseEntries.findIndex(e => e.match);
      if (matchIdx >= 0) {
        setReversePage(Math.floor(matchIdx / PAGE_SIZE));
        setActiveTab('reverse');
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="overflow-hidden mb-8"
    >
      {/* Header */}
      <div className="p-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-2">
          MITM Table Visualizer
        </h3>
        <p className="text-sm text-slate-400">
          Inspect the forward encryption table and reverse decryption search.
          Matching intermediates are highlighted in green.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex">
        <button
          className={`tab-btn ${activeTab === 'forward' ? 'active' : ''}`}
          onClick={() => setActiveTab('forward')}
        >
          Forward Table ({forwardEntries.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'reverse' ? 'active' : ''}`}
          onClick={() => setActiveTab('reverse')}
        >
          Reverse Search ({reverseEntries.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'matches' ? 'active' : ''}`}
          onClick={() => setActiveTab('matches')}
        >
          Matches ({candidates.length})
        </button>
      </div>

      <div className="p-6">
        {/* Forward Table */}
        {activeTab === 'forward' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs text-slate-500">
                Phase 1: E(K1, P) for all K1 ∈ [0, 255]
              </span>
              {candidates.length > 0 && (
                <button
                  className="text-xs text-green-400 hover:text-green-300 cursor-pointer bg-transparent border-none"
                  onClick={() => goToMatch('forward')}
                >
                  → Jump to match
                </button>
              )}
            </div>

            <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
              <table className="crypto-table">
                <thead>
                  <tr>
                    <th style={{ width: '80px' }}>K1</th>
                    <th>Intermediate Value E(K1, P)</th>
                    <th style={{ width: '80px' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {forwardSlice.map((entry) => {
                    const isMatch = matchedIntermediates.has(entry.intermediate);
                    return (
                      <tr key={entry.k1} className={isMatch ? 'match-row' : ''}>
                        <td className="font-bold">{entry.k1}</td>
                        <td className="uppercase">{entry.intermediate}</td>
                        <td>
                          {isMatch && (
                            <span className="stat-badge bg-green-500/15 text-green-400 text-xs">
                              MATCH
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              current={forwardPage}
              total={totalForwardPages}
              onChange={setForwardPage}
            />
          </div>
        )}

        {/* Reverse Table */}
        {activeTab === 'reverse' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs text-slate-500">
                Phase 2: D(K2, C) for all K2 ∈ [0, 255]
              </span>
              {candidates.length > 0 && (
                <button
                  className="text-xs text-green-400 hover:text-green-300 cursor-pointer bg-transparent border-none"
                  onClick={() => goToMatch('reverse')}
                >
                  → Jump to match
                </button>
              )}
            </div>

            <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
              <table className="crypto-table">
                <thead>
                  <tr>
                    <th style={{ width: '80px' }}>K2</th>
                    <th>Decrypted Intermediate D(K2, C)</th>
                    <th style={{ width: '120px' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {reverseSlice.map((entry) => (
                    <tr key={entry.k2} className={entry.match ? 'match-row' : ''}>
                      <td className="font-bold">{entry.k2}</td>
                      <td className="uppercase">{entry.intermediate}</td>
                      <td>
                        {entry.match ? (
                          <span className="stat-badge bg-green-500/15 text-green-400 text-xs">
                            MATCH → K1={entry.matchedK1}
                          </span>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              current={reversePage}
              total={totalReversePages}
              onChange={setReversePage}
            />
          </div>
        )}

        {/* Matches */}
        {activeTab === 'matches' && (
          <div>
            <div className="mb-4">
              <span className="text-xs text-slate-500">
                Key pairs where E(K1, P) = D(K2, C)
              </span>
            </div>

            {candidates.length === 0 ? (
              <div className="text-center py-8 text-slate-500">No matches found.</div>
            ) : (
              <div className="grid gap-3">
                {candidates.map((c, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="p-4 rounded-xl bg-green-500/5"
                  >
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">K1</span>
                        <span className="text-lg font-bold font-mono text-cyan-400">{c.k1}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">K2</span>
                        <span className="text-lg font-bold font-mono text-purple-400">{c.k2}</span>
                      </div>
                      <div className="flex-1" />
                      <span className="stat-badge bg-green-500/15 text-green-400">
                        ✓ Verified Candidate
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function Pagination({ current, total, onChange }) {
  if (total <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-2 mt-4 pt-4">
      <button
        className="px-3 py-1.5 rounded-md text-xs bg-white/5 text-slate-400 hover:bg-white/10 disabled:opacity-30 border-none cursor-pointer"
        disabled={current === 0}
        onClick={() => onChange(current - 1)}
      >
        ← Prev
      </button>
      <span className="text-xs text-slate-500 font-mono">
        {current + 1} / {total}
      </span>
      <button
        className="px-3 py-1.5 rounded-md text-xs bg-white/5 text-slate-400 hover:bg-white/10 disabled:opacity-30 border-none cursor-pointer"
        disabled={current === total - 1}
        onClick={() => onChange(current + 1)}
      >
        Next →
      </button>
    </div>
  );
}
