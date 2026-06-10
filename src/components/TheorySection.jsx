import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const topics = [
  {
    id: 'des',
    title: 'Data Encryption Standard (DES)',
    icon: 'DES',
    color: '#22d3ee',
    content: {
      description: 'DES is a symmetric-key block cipher that encrypts data in 64-bit blocks using a 56-bit key. It was adopted as a federal standard in 1977 and uses a Feistel network structure with 16 rounds of processing.',
      keyPoints: [
        'Block size: 64 bits',
        'Key size: 56 bits (64 bits with parity)',
        'Rounds: 16 Feistel rounds',
        'Structure: Feistel Network',
        'Mode used here: ECB (Electronic Codebook)',
      ],
      formula: 'C = E(K, P) where |P| = |C| = 64 bits, |K| = 56 bits',
      diagram: [
        'Plaintext (64 bits)',
        '       ↓',
        'Initial Permutation (IP)',
        '       ↓',
        '┌──────────────────┐',
        '│  16 Feistel      │',
        '│  Rounds with     │ ← Subkeys K₁..K₁₆',
        '│  S-box           │',
        '│  Substitution    │',
        '└──────────────────┘',
        '       ↓',
        'Final Permutation (IP⁻¹)',
        '       ↓',
        'Ciphertext (64 bits)',
      ],
    },
  },
  {
    id: 'double-des',
    title: 'Double DES Encryption',
    icon: '2DES',
    color: '#3b82f6',
    content: {
      description: 'Double DES applies DES encryption twice with two different keys, aiming to double the effective key length. The plaintext is first encrypted with K1, producing an intermediate value M, which is then encrypted with K2 to produce the ciphertext.',
      keyPoints: [
        'Uses two independent keys: K1 and K2',
        'Intermediate: M = E(K1, P)',
        'Ciphertext: C = E(K2, M) = E(K2, E(K1, P))',
        'Expected security: 2¹¹² (two 56-bit keys)',
        'Actual security: ≈ 2⁵⁷ (due to MITM attack)',
      ],
      formula: 'C = E(K2, E(K1, P))\nP = D(K1, D(K2, C))',
      diagram: [
        'Plaintext P',
        '    ↓',
        '┌────────┐',
        '│ DES    │ ← K1',
        '│ E(K1,P)│',
        '└────────┘',
        '    ↓',
        'Intermediate M',
        '    ↓',
        '┌────────┐',
        '│ DES    │ ← K2',
        '│ E(K2,M)│',
        '└────────┘',
        '    ↓',
        'Ciphertext C',
      ],
    },
  },
  {
    id: 'mitm',
    title: 'Meet-in-the-Middle Attack',
    icon: 'MITM',
    color: '#10b981',
    content: {
      description: 'The Meet-in-the-Middle attack exploits the structure of Double DES. Instead of trying all 2¹¹² key combinations, the attacker builds a lookup table of all possible intermediate values from one direction, then searches from the other direction for matches.',
      keyPoints: [
        'Phase 1: Compute E(K1, P) for all K1 → store in table',
        'Phase 2: Compute D(K2, C) for all K2 → check table',
        'Match found when E(K1, P) = D(K2, C)',
        'Time complexity: O(2ⁿ) instead of O(2²ⁿ)',
        'Space complexity: O(2ⁿ) for the lookup table',
      ],
      formula: 'Find K1, K2 such that:\nE(K1, P) = D(K2, C)\n\nTime: 2ⁿ + 2ⁿ = 2ⁿ⁺¹\nSpace: 2ⁿ entries',
      diagram: [
        'FORWARD:           REVERSE:',
        'P ──E(K1)──→ M₁    C ──D(K2)──→ M₂',
        '',
        'For ALL K1:         For ALL K2:',
        '  Store M₁ in        Check if M₂',
        '  lookup table        exists in table',
        '',
        'When M₁ = M₂ → Match Found!',
        '  → K1, K2 recovered',
      ],
    },
  },
  {
    id: 'why-fails',
    title: 'Why Double DES Fails',
    icon: 'FAIL',
    color: '#ef4444',
    content: {
      description: 'Double DES fails to provide the expected 2¹¹² security because of the Meet-in-the-Middle attack. This reduces the effective security to approximately 2⁵⁷, which is only marginally better than single DES (2⁵⁶). This is why Triple DES (3DES) was developed instead.',
      keyPoints: [
        'Expected: 2⁵⁶ × 2⁵⁶ = 2¹¹² brute force operations',
        'Actual: 2⁵⁶ + 2⁵⁶ ≈ 2⁵⁷ MITM operations',
        'Only ~2× harder than breaking single DES',
        'Trade-off: Time for Space (needs 2⁵⁶ memory)',
        'Solution: Triple DES uses 3 keys for 2¹¹² security',
      ],
      formula: 'Expected: 2^(56+56) = 2^112\nActual:   2^56 + 2^56 ≈ 2^57\n\nDouble DES ≈ Single DES in security!\n\nFix: 3DES → C = E(K3, D(K2, E(K1, P)))',
      diagram: [
        'Security Comparison:',
        '─────────────────────────────',
        'Single DES:    2⁵⁶  ████',
        'Double DES:    2⁵⁷  █████ (only 2× more!)',
        'Expected:      2¹¹² ████████████████████',
        'Triple DES:    2¹¹² ████████████████████',
        '─────────────────────────────',
        '',
        'Conclusion: Double DES provides',
        'negligible security improvement',
        'over single DES.',
      ],
    },
  },
];

export default function TheorySection() {
  const [activeId, setActiveId] = useState('des');
  const activeTopic = topics.find(t => t.id === activeId);

  return (
    <section className="py-16" id="theory">
      <div className="page-container-wide">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">Theory & Concepts</h2>
          <p className="section-subtitle mb-8">
            Understand the cryptographic concepts behind this demonstration.
          </p>
        </motion.div>

        {/* Topic Tabs */}
        <div className="flex flex-wrap gap-3 mb-8">
          {topics.map(topic => (
            <button
              key={topic.id}
              onClick={() => setActiveId(topic.id)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl border cursor-pointer transition-all text-sm font-medium
                ${activeId === topic.id
                  ? 'border-opacity-40 bg-opacity-10'
                  : 'border-white/10 bg-transparent text-slate-400 hover:text-white hover:border-white/20'
                }`}
              style={activeId === topic.id ? {
                borderColor: topic.color + '60',
                background: topic.color + '10',
                color: topic.color,
              } : {}}
            >
              <span>{topic.icon}</span>
              <span>{topic.title}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTopic && (
            <motion.div
              key={activeTopic.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="glass-card p-8"
            >
              <div className="flex items-center gap-3 mb-5">
                <span className="text-sm font-bold font-mono px-2 py-1 rounded" style={{ color: activeTopic.color, background: activeTopic.color + '15', border: `1px solid ${activeTopic.color}30` }}>{activeTopic.icon}</span>
                <h3 className="text-xl font-bold" style={{ color: activeTopic.color }}>
                  {activeTopic.title}
                </h3>
              </div>

              <p className="text-slate-300 leading-relaxed mb-6">
                {activeTopic.content.description}
              </p>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Key Points */}
                <div>
                  <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3">
                    Key Points
                  </h4>
                  <ul className="space-y-2">
                    {activeTopic.content.keyPoints.map((point, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-start gap-2 text-sm text-slate-400"
                      >
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: activeTopic.color }} />
                        <span>{point}</span>
                      </motion.li>
                    ))}
                  </ul>

                  {/* Formula */}
                  <div className="mt-5">
                    <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Formula
                    </h4>
                    <div className="code-block whitespace-pre text-xs" style={{ color: activeTopic.color + 'cc' }}>
                      {activeTopic.content.formula}
                    </div>
                  </div>
                </div>

                {/* Diagram */}
                <div>
                  <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3">
                    Diagram
                  </h4>
                  <div className="code-block whitespace-pre text-xs leading-6">
                    {activeTopic.content.diagram.join('\n')}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
