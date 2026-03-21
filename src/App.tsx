import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, 
  History, 
  RefreshCw, 
  Download, 
  Sparkles, 
  ChevronRight, 
  Hourglass, 
  User, 
  ArrowLeft, 
  Zap, 
  Shield, 
  Cpu, 
  Layers,
  Settings2,
  Wand2
} from 'lucide-react';
import { ERAS, HistoricalEra, timeTravelPhoto } from './services/geminiService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type AppState = 'IDLE' | 'UPLOADING' | 'SELECTING_ERA' | 'PROCESSING' | 'RESULT';

// Custom Icon Component for a more "branded" feel
const LabIcon = ({ icon: Icon, color = "emerald" }: { icon: any, color?: string }) => (
  <div className={cn(
    "relative w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110",
    color === "emerald" ? "bg-emerald-500/10 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.1)]" : "bg-blue-500/10 text-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.1)]"
  )}>
    <div className={cn(
      "absolute inset-0 rounded-2xl blur-md opacity-0 group-hover:opacity-40 transition-opacity duration-500",
      color === "emerald" ? "bg-emerald-500" : "bg-blue-500"
    )} />
    <Icon className="w-6 h-6 relative z-10" />
  </div>
);

const SwirlingHourglass = ({ className, size = 24 }: { className?: string, size?: number }) => (
  <motion.div
    animate={{ 
      rotate: [0, 180, 180, 360, 360],
    }}
    transition={{ 
      duration: 4, 
      repeat: Infinity, 
      ease: "easeInOut",
      times: [0, 0.4, 0.5, 0.9, 1]
    }}
    className={cn("relative flex items-center justify-center", className)}
  >
    <Hourglass size={size} className="relative z-10" />
    <motion.div 
      animate={{ 
        scale: [1, 1.2, 1],
        opacity: [0.3, 0.6, 0.3]
      }}
      transition={{ duration: 2, repeat: Infinity }}
      className="absolute inset-0 bg-emerald-500/20 blur-md rounded-full"
    />
  </motion.div>
);

export default function App() {
  const [state, setState] = useState<AppState>('IDLE');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [selectedEra, setSelectedEra] = useState<HistoricalEra | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [customInstructions, setCustomInstructions] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCapturedImage(reader.result as string);
        setState('SELECTING_ERA');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTimeTravel = async (era: HistoricalEra) => {
    if (!capturedImage) return;
    
    setSelectedEra(era);
    setState('PROCESSING');
    setIsProcessing(true);
    setError(null);

    try {
      const result = await timeTravelPhoto(capturedImage, era, customInstructions);
      setResultImage(result);
      setState('RESULT');
    } catch (err) {
      console.error(err);
      setError("The chronosphere is unstable. Please try again.");
      setState('SELECTING_ERA');
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setCapturedImage(null);
    setSelectedEra(null);
    setResultImage(null);
    setError(null);
    setCustomInstructions('');
    setState('IDLE');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-emerald-500/30 overflow-x-hidden">
      {/* Immersive Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-emerald-900/10 blur-[160px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-900/10 blur-[160px] rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03] mix-blend-overlay" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#050505]/50 to-[#050505]" />
      </div>

      <main className="relative z-10 max-w-5xl mx-auto px-6 py-8 min-h-screen flex flex-col">
        {/* Navigation / Header */}
        <header className="flex items-center justify-between mb-16">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4 group cursor-pointer"
            onClick={reset}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-emerald-500 blur-lg opacity-20 group-hover:opacity-40 transition-opacity" />
              <div className="relative w-12 h-12 bg-zinc-900 border border-white/10 rounded-2xl flex items-center justify-center overflow-hidden">
                <SwirlingHourglass className="text-emerald-400" size={24} />
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter uppercase italic leading-none">Chronos</h1>
              <p className="text-[10px] text-zinc-500 uppercase tracking-[0.3em] font-bold">Imaging Laboratory</p>
            </div>
          </motion.div>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-8 text-[10px] uppercase tracking-widest font-bold text-zinc-500">
              <span className="flex items-center gap-2 hover:text-white transition-colors cursor-default"><Shield className="w-3 h-3" /> Secure</span>
              <span className="flex items-center gap-2 hover:text-white transition-colors cursor-default"><Cpu className="w-3 h-3" /> Neural</span>
              <span className="flex items-center gap-2 hover:text-white transition-colors cursor-default"><Zap className="w-3 h-3" /> Instant</span>
            </div>
            {state !== 'IDLE' && (
              <button 
                onClick={reset}
                className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all border border-white/5 text-zinc-400 hover:text-white group"
              >
                <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-700" />
              </button>
            )}
          </div>
        </header>

        <div className="flex-1 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {state === 'IDLE' && (
              <motion.div 
                key="idle"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -40 }}
                transition={{ type: "spring", damping: 20 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center"
              >
                <div className="space-y-10">
                  <div className="space-y-6">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
                      <Sparkles className="w-3 h-3" /> Version 2.0 Manifested
                    </div>
                    <h2 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.85] uppercase italic">
                      History <br />
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-500">
                        Redefined.
                      </span>
                    </h2>
                    <p className="text-zinc-400 text-lg max-w-md leading-relaxed">
                      Our neural displacement engine allows you to anchor your likeness in any era. Precise, cinematic, and historically accurate.
                    </p>
                  </div>
                  
                  <div className="flex flex-wrap gap-4">
                    <button 
                      onClick={() => setState('UPLOADING')}
                      className="group relative px-10 py-5 bg-white text-black font-black uppercase italic tracking-tighter rounded-2xl overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-[0_20px_40px_rgba(255,255,255,0.1)]"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <span className="relative flex items-center gap-3 group-hover:text-white transition-colors">
                        Begin Displacement <ChevronRight className="w-6 h-6" />
                      </span>
                    </button>
                  </div>
                </div>

                <div className="relative hidden lg:block">
                  <div className="absolute -inset-4 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 blur-3xl rounded-full animate-pulse" />
                  <div className="relative aspect-square bg-zinc-900/50 border border-white/10 rounded-[40px] overflow-hidden p-8 flex items-center justify-center group">
                    <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/history/800/800')] opacity-20 grayscale group-hover:scale-110 transition-transform duration-1000" />
                    <div className="relative z-10 w-full h-full border border-white/20 rounded-[32px] flex items-center justify-center backdrop-blur-sm">
                      <Layers className="w-24 h-24 text-white/20" />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {state === 'UPLOADING' && (
              <motion.div 
                key="uploading"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                className="max-w-2xl mx-auto w-full space-y-8"
              >
                <div className="text-center space-y-2">
                  <h2 className="text-3xl font-black uppercase italic tracking-tighter">Source Likeness</h2>
                  <p className="text-zinc-500 uppercase text-[10px] tracking-[0.2em] font-bold">Upload your neural signature</p>
                </div>

                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="relative aspect-video bg-zinc-900/30 rounded-[40px] overflow-hidden border-2 border-dashed border-white/5 hover:border-emerald-500/40 transition-all cursor-pointer group flex flex-col items-center justify-center gap-6"
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept="image/*" 
                    className="hidden" 
                  />
                  <LabIcon icon={Upload} />
                  <div className="text-center space-y-1">
                    <p className="text-xl font-bold tracking-tight">Select Image File</p>
                    <p className="text-zinc-500 text-sm font-medium">PNG, JPG or WEBP up to 10MB</p>
                  </div>
                  
                  {/* Decorative corners */}
                  <div className="absolute top-8 left-8 w-4 h-4 border-t-2 border-l-2 border-white/10 group-hover:border-emerald-500/40 transition-colors" />
                  <div className="absolute top-8 right-8 w-4 h-4 border-t-2 border-r-2 border-white/10 group-hover:border-emerald-500/40 transition-colors" />
                  <div className="absolute bottom-8 left-8 w-4 h-4 border-b-2 border-l-2 border-white/10 group-hover:border-emerald-500/40 transition-colors" />
                  <div className="absolute bottom-8 right-8 w-4 h-4 border-b-2 border-r-2 border-white/10 group-hover:border-emerald-500/40 transition-colors" />
                </div>

                <div className="flex justify-center">
                  <button 
                    onClick={() => setState('IDLE')}
                    className="px-8 py-3 rounded-2xl bg-zinc-900 border border-white/5 text-xs font-bold uppercase tracking-widest hover:bg-zinc-800 transition-colors"
                  >
                    Abort Mission
                  </button>
                </div>
              </motion.div>
            )}

            {state === 'SELECTING_ERA' && (
              <motion.div 
                key="selecting"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-12"
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <button onClick={() => setState('UPLOADING')} className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all">
                        <ArrowLeft className="w-5 h-5" />
                      </button>
                      <div>
                        <h2 className="text-4xl font-black uppercase italic tracking-tighter leading-none">Destination</h2>
                        <p className="text-[10px] text-zinc-500 uppercase tracking-[0.2em] font-bold mt-1">Select temporal coordinates</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 p-4 bg-zinc-900/50 rounded-[32px] border border-white/5 backdrop-blur-md">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden border border-white/10 flex-shrink-0">
                      <img src={capturedImage!} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1">Likeness Ready</p>
                      <p className="text-zinc-500 text-xs font-medium">Neural anchor stabilized.</p>
                    </div>
                  </div>
                </div>

                {/* Temporal Modifiers Section */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                    <Settings2 className="w-3 h-3" /> Temporal Modifiers
                  </div>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
                      <Wand2 className="w-5 h-5 text-zinc-600 group-focus-within:text-emerald-500 transition-colors" />
                    </div>
                    <input 
                      type="text"
                      value={customInstructions}
                      onChange={(e) => setCustomInstructions(e.target.value)}
                      placeholder="e.g. Remove all accessories, add a subtle smile, change hair color..."
                      className="w-full bg-zinc-900/50 border border-white/5 rounded-2xl py-5 pl-14 pr-6 text-sm focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all placeholder:text-zinc-700"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {ERAS.map((era) => (
                    <button
                      key={era.id}
                      onClick={() => handleTimeTravel(era)}
                      className="group relative p-8 bg-zinc-900/30 border border-white/5 rounded-[32px] text-left hover:border-emerald-500/30 transition-all hover:bg-zinc-900/60 overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ChevronRight className="w-5 h-5 text-emerald-500" />
                      </div>
                      <div className="space-y-6 relative z-10">
                        <LabIcon icon={History} />
                        <div>
                          <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-2">{era.name}</h3>
                          <p className="text-sm text-zinc-500 leading-relaxed font-medium">{era.description}</p>
                        </div>
                      </div>
                      {/* Hover background effect */}
                      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>

                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-5 bg-red-500/5 border border-red-500/10 rounded-2xl text-red-400 text-xs font-bold uppercase tracking-widest text-center"
                  >
                    ⚠️ {error}
                  </motion.div>
                )}
              </motion.div>
            )}

            {state === 'PROCESSING' && (
              <motion.div 
                key="processing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center space-y-16"
              >
                <div className="relative w-64 h-64 mx-auto">
                  <div className="absolute inset-0 border-2 border-emerald-500/10 rounded-full" />
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 border-2 border-t-emerald-500 rounded-full shadow-[0_0_30px_rgba(16,185,129,0.2)]"
                  />
                  <motion.div 
                    animate={{ rotate: -360 }}
                    transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-4 border border-blue-500/20 rounded-full border-dashed"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center space-y-1">
                      <SwirlingHourglass className="text-emerald-500 mx-auto mb-2" size={48} />
                      <div className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Syncing</div>
                    </div>
                  </div>
                </div>
                <div className="space-y-6">
                  <h2 className="text-4xl font-black uppercase italic tracking-tighter">Displacing Likeness</h2>
                  <div className="flex flex-col items-center gap-4">
                    <p className="text-zinc-500 text-sm font-medium uppercase tracking-widest animate-pulse">
                      Anchoring in {selectedEra?.name}...
                    </p>
                    <div className="flex gap-2">
                      {[0, 1, 2, 3].map(i => (
                        <motion.div
                          key={i}
                          animate={{ 
                            scale: [1, 1.5, 1],
                            opacity: [0.2, 1, 0.2]
                          }}
                          transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                          className="w-2 h-2 bg-emerald-500 rounded-full"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {state === 'RESULT' && resultImage && (
              <motion.div 
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-start"
              >
                <div className="lg:col-span-3 space-y-8">
                  <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-[44px] blur-2xl opacity-20 group-hover:opacity-40 transition duration-1000" />
                    <div className="relative bg-zinc-900 rounded-[40px] overflow-hidden border border-white/10 shadow-2xl">
                      <img 
                        src={resultImage} 
                        alt="Time Travel Result" 
                        className="w-full aspect-[4/5] md:aspect-[4/3] object-cover"
                        referrerPolicy="no-referrer"
                      />
                      
                      {/* Overlay info */}
                      <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/80 to-transparent">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">Temporal Capture</p>
                            <h3 className="text-2xl font-black uppercase italic tracking-tighter">{selectedEra?.name}</h3>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Lab ID</p>
                            <p className="text-xs font-mono text-zinc-400">CHRN-2026-X</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-2 space-y-8">
                  <div className="space-y-6">
                    <h2 className="text-4xl font-black uppercase italic tracking-tighter">Manifestation Complete</h2>
                    <p className="text-zinc-500 text-sm leading-relaxed font-medium">
                      Your neural signature has been successfully anchored in the target era. Molecular stability is verified at 99.9%.
                    </p>
                  </div>

                  <div className="flex flex-col gap-4">
                    <a 
                      href={resultImage}
                      download={`chronos-${selectedEra?.id}.png`}
                      className="group relative w-full px-8 py-5 bg-white text-black font-black uppercase italic tracking-tighter rounded-2xl overflow-hidden transition-all hover:scale-[1.02] active:scale-95 text-center"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <span className="relative flex items-center justify-center gap-3 group-hover:text-white transition-colors">
                        <Download className="w-6 h-6" /> Save Manifestation
                      </span>
                    </a>
                    
                    <button 
                      onClick={reset}
                      className="w-full px-8 py-5 bg-zinc-900 border border-white/5 font-black uppercase italic tracking-tighter rounded-2xl flex items-center justify-center gap-3 hover:bg-zinc-800 transition-colors"
                    >
                      <RefreshCw className="w-5 h-5" /> New Displacement
                    </button>
                  </div>

                  <div className="p-8 bg-zinc-900/50 rounded-[32px] border border-white/5 space-y-6">
                    <div className="flex items-center gap-3 text-emerald-400 text-[10px] font-black uppercase tracking-[0.2em]">
                      <Shield className="w-4 h-4" /> Security Protocol
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                        <span>Identity Lock</span>
                        <span className="text-emerald-500">Verified</span>
                      </div>
                      <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: '100%' }}
                          transition={{ duration: 2 }}
                          className="h-full bg-emerald-500"
                        />
                      </div>
                      <p className="text-[11px] text-zinc-500 italic leading-relaxed">
                        "Identity preservation verified by Gemini-3.1-Pro neural analysis. Temporal displacement executed via Flash-Image engine."
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <footer className="mt-24 pt-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-8 text-zinc-700 text-[10px] font-black uppercase tracking-[0.3em]">
          <div className="flex flex-wrap justify-center items-center gap-8">
            <span className="flex items-center gap-2 hover:text-zinc-400 transition-colors cursor-default"><Sparkles className="w-3 h-3" /> Neural Engine</span>
            <span className="flex items-center gap-2 hover:text-zinc-400 transition-colors cursor-default"><Shield className="w-3 h-3" /> Data Secure</span>
            <span className="flex items-center gap-2 hover:text-zinc-400 transition-colors cursor-default"><User className="w-3 h-3" /> StayFocused</span>
          </div>
          <div className="flex items-center gap-4">
            <p>© 2026 Chronos Lab</p>
            <div className="w-1 h-1 bg-zinc-800 rounded-full" />
            <p>All Rights Reserved</p>
          </div>
        </footer>
      </main>
    </div>
  );
}
