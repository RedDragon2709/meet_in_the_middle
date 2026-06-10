import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const stages = [
  { id: 'plaintext', label: 'Plaintext', key: 'plaintext', icon: 'P' },
  { id: 'des1', label: 'DES Encrypt (K1)', key: null, icon: 'E' },
  { id: 'intermediate', label: 'Intermediate (M)', key: 'intermediate', icon: 'M' },
  { id: 'des2', label: 'DES Encrypt (K2)', key: null, icon: 'E' },
  { id: 'ciphertext', label: 'Ciphertext (C)', key: 'ciphertext', icon: 'C' },
];

export default function EncryptionFlow({ encryptResult }) {
  const [activeStep, setActiveStep] = useState(-1);

  useEffect(() => {
    if (!encryptResult) {
      setActiveStep(-1);
      return;
    }

    let step = 0;
    setActiveStep(0);

    const interval = setInterval(() => {
      step++;
      if (step >= stages.length) {
        clearInterval(interval);
      } else {
        setActiveStep(step);
      }
    }, 600);

    return () => clearInterval(interval);
  }, [encryptResult]);

  const getValue = (stage) => {
    if (!encryptResult || !stage.key) return null;
    const val = encryptResult[stage.key];
    if (!val) return null;
    return typeof val === 'number' ? val.toString() : val.toUpperCase();
  };

  return (
    <section className="py-16" id="flow">
      <div className="page-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">Encryption Flow</h2>
          <p className="section-subtitle mb-10">
            Visualize how plaintext moves through the Double DES encryption pipeline.
          </p>
        </motion.div>

        <div>
          {!encryptResult ? (
            <div className="text-center py-12 text-slate-500">
              <p>Run the encryption above to see the animated flow.</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-0">
              {stages.map((stage, i) => (
                <div key={stage.id} className="flex flex-col items-center">
                  {/* Arrow */}
                  {i > 0 && (
                    <motion.div
                      initial={{ opacity: 0, scaleY: 0 }}
                      animate={{
                        opacity: activeStep >= i ? 1 : 0.2,
                        scaleY: activeStep >= i ? 1 : 0.5,
                      }}
                      transition={{ duration: 0.4 }}
                      className="flex flex-col items-center py-2"
                    >
                      <div
                        className="w-0.5 h-6"
                        style={{
                          background: activeStep >= i
                            ? 'linear-gradient(to bottom, #22d3ee, #3b82f6)'
                            : 'rgba(100,116,139,0.3)',
                        }}
                      />
                      <svg width="12" height="8" viewBox="0 0 12 8" className="mt-[-1px]">
                        <path
                          d="M6 8L0 0h12z"
                          fill={activeStep >= i ? '#3b82f6' : 'rgba(100,116,139,0.3)'}
                        />
                      </svg>
                    </motion.div>
                  )}

                  {/* Node */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{
                      opacity: activeStep >= i ? 1 : 0.3,
                      scale: activeStep === i ? 1.05 : 1,
                    }}
                    transition={{ duration: 0.4 }}
                    className={`flow-node ${activeStep === i ? 'active' : ''}`}
                    style={{
                      minWidth: '220px',
                      background: activeStep === i
                        ? 'rgba(34,211,238,0.06)'
                        : 'var(--bg-card)',
                    }}
                  >
                    <span className="text-sm font-bold text-cyan-400 mb-1 font-mono">{stage.icon}</span>
                    <span className="flow-node-label">{stage.label}</span>
                    {getValue(stage) && (
                      <span className="flow-node-value mt-1 text-xs">
                        {getValue(stage).length > 16
                          ? getValue(stage)
                          : getValue(stage)}
                      </span>
                    )}
                    {stage.id === 'des1' && encryptResult && (
                      <span className="text-xs text-blue-400 font-mono mt-1">
                        K1 = {encryptResult.k1}
                      </span>
                    )}
                    {stage.id === 'des2' && encryptResult && (
                      <span className="text-xs text-purple-400 font-mono mt-1">
                        K2 = {encryptResult.k2}
                      </span>
                    )}
                  </motion.div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
