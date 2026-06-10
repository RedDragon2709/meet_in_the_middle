import { useState } from 'react';
import HeroSection from './components/HeroSection';
import DoubleDESSimulator from './components/DoubleDESSimulator';
import EncryptionFlow from './components/EncryptionFlow';
import MITMPanel from './components/MITMPanel';
import ComplexityChart from './components/ComplexityChart';
import KeyspaceSlider from './components/KeyspaceSlider';

const navLinks = [
  { id: 'simulator', label: 'Simulator' },
  { id: 'flow', label: 'Flow' },
  { id: 'mitm', label: 'MITM Attack' },
  { id: 'complexity', label: 'Complexity' },
  { id: 'keyspace', label: 'Keyspace' },
];

export default function App() {
  const [encryptResult, setEncryptResult] = useState(null);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a]">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5"
        style={{ background: 'rgba(10,14,26,0.85)', backdropFilter: 'blur(12px)' }}
      >
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-bold text-white text-sm tracking-wide">
              DES & MITM Simulator
            </span>
          </div>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <button
                key={link.id}
                onClick={() => scrollTo(link.id)}
                className="px-3 py-1.5 rounded-md text-xs text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer bg-transparent border-none"
              >
                {link.label}
              </button>
            ))}
          </div>


        </div>
      </nav>

      {/* Spacer for fixed nav */}
      <div className="h-14" />



      {/* Sections */}
      <HeroSection />
      <div className="h-12" />
      <DoubleDESSimulator onEncryptResult={setEncryptResult} />
      <div className="h-16" />
      <EncryptionFlow encryptResult={encryptResult} />
      <div className="h-16" />
      <MITMPanel encryptResult={encryptResult} />
      <div className="h-16" />
      <ComplexityChart />
      <div className="h-16" />
      <KeyspaceSlider />

      {/* Footer */}
      <footer className="py-10 border-t border-white/5 text-center">
        <p className="text-sm text-slate-500">
          Double DES & Meet-in-the-Middle Attack Simulator
        </p>
        <p className="text-xs text-slate-600 mt-1">
          University Cryptography Project — Educational Demonstration
        </p>
      </footer>
    </div>
  );
}
