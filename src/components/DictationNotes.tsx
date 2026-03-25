import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Copy, Trash2, Save, History, Sparkles, Volume2, Download, FileText } from 'lucide-react';

export function DictationNotes() {
  const [isListening, setIsListening] = useState(false);
  const [text, setText] = useState('');
  const [status, setStatus] = useState('Klar');
  const [history, setHistory] = useState<{ text: string; date: string; type: 'draft' | 'saved' }[]>([]);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setStatus('Beklager, nettleseren din støtter ikke talegjenkjenning.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'no-NO';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
      setStatus('Lytter... 🔴');
    };

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript + ' ';
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      
      setText(prev => {
        return finalTranscript + interimTranscript;
      });
    };

    recognition.onerror = (event: any) => {
      setStatus(`Feil oppstod (${event.error})`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      setStatus('Stoppet');
    };

    recognitionRef.current = recognition;
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setText('');
      recognitionRef.current?.start();
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(text);
  };

  const saveToHistory = (type: 'draft' | 'saved' = 'saved') => {
    if (!text.trim()) return;
    setHistory([{ text, date: new Date().toLocaleString(), type }, ...history.slice(0, 9)]);
    if (type === 'saved') {
      setStatus('Lagret til historikk');
    } else {
      setStatus('Lagret som utkast');
    }
  };

  const exportToText = () => {
    if (!text.trim()) return;
    const element = document.createElement("a");
    const file = new Blob([text], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `notat-${new Date().getTime()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    setStatus('Eksportert til .txt');
  };

  const clearText = () => {
    setText('');
    setStatus('Klar');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700">
      <div className="text-center space-y-4">
        <h1 className="text-6xl font-heading italic text-white tracking-tight">
          Diktafon <span className="text-white/40">Notes</span>
        </h1>
        <p className="text-white/40 text-lg max-w-2xl mx-auto font-body font-light">
          Trykk på "Start" og begynn å snakke på norsk. Din tale blir til tekst i sanntid.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
        {/* Left: History */}
        <div className="lg:col-span-1 space-y-8">
          <div className="liquid-glass rounded-[3rem] p-8 space-y-6 border border-white/5">
            <h2 className="text-[10px] font-body font-bold uppercase tracking-[0.3em] text-white/40 flex items-center gap-2">
              <History size={14} />
              Historikk
            </h2>
            <div className="space-y-4">
              {history.length === 0 ? (
                <p className="text-xs text-white/20 italic font-body font-light">Ingen lagrede notater ennå...</p>
              ) : (
                history.map((item, i) => (
                  <div key={i} className="p-5 rounded-[1.5rem] bg-white/[0.02] border border-white/5 space-y-2 group hover:bg-white/5 transition-all relative overflow-hidden">
                    {item.type === 'draft' && (
                      <div className="absolute top-0 right-0 px-3 py-1 bg-amber-500/10 text-amber-400 text-[8px] font-bold uppercase tracking-widest rounded-bl-xl border-l border-b border-amber-500/20">
                        Utkast
                      </div>
                    )}
                    <p className="text-xs text-white/60 line-clamp-2 leading-relaxed font-body font-light">{item.text}</p>
                    <p className="text-[10px] text-white/20 font-body font-bold uppercase tracking-widest">{item.date}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Center: Editor */}
        <div className="lg:col-span-3 space-y-8">
          <div className="liquid-glass-strong rounded-[4rem] p-12 space-y-8 relative overflow-hidden border border-white/10">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 blur-[120px] -mr-48 -mt-48 pointer-events-none" />
            
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative flex items-center justify-center">
                    <div className={`w-3 h-3 rounded-full ${isListening ? 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 'bg-white/20'}`} />
                    {isListening && (
                      <>
                        <motion.div 
                          animate={{ scale: [1, 2], opacity: [0.5, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                          className="absolute w-3 h-3 bg-red-500 rounded-full"
                        />
                        <motion.div 
                          animate={{ scale: [1, 2.5], opacity: [0.3, 0] }}
                          transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                          className="absolute w-3 h-3 bg-red-500 rounded-full"
                        />
                      </>
                    )}
                  </div>
                  <span className={`text-[10px] font-body font-bold uppercase tracking-[0.3em] ${isListening ? 'text-red-400' : 'text-white/40'}`}>
                    {status}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {isListening && (
                    <div className="flex items-center gap-1 px-3 py-1 bg-white/5 rounded-full border border-white/10">
                      {[1, 2, 3, 4].map(i => (
                        <motion.div
                          key={i}
                          animate={{ height: [4, 12, 4] }}
                          transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                          className="w-0.5 bg-red-400 rounded-full"
                        />
                      ))}
                    </div>
                  )}
                  <button onClick={clearText} className="text-white/20 hover:text-red-400 transition-colors p-2 bg-white/5 rounded-full border border-white/5">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Din tekst vil dukke opp her..."
                className="w-full h-80 bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-10 text-white placeholder:text-white/10 focus:outline-none focus:border-white/20 transition-all resize-none font-body font-light text-xl leading-relaxed shadow-inner"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                onClick={toggleListening}
                className={`col-span-1 md:col-span-2 flex items-center justify-center gap-4 py-6 rounded-full font-body font-bold transition-all shadow-xl ${
                  isListening 
                    ? 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20' 
                    : 'bg-white text-black hover:bg-zinc-200'
                }`}
              >
                {isListening ? (
                  <>
                    <MicOff size={24} />
                    Stopp opptak
                  </>
                ) : (
                  <>
                    <Mic size={24} />
                    Start opptak
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 gap-4 col-span-1 md:col-span-2">
                <button
                  onClick={copyToClipboard}
                  className="bg-white/5 border border-white/10 rounded-full text-white hover:bg-white/10 transition-all flex items-center justify-center gap-3 font-body font-bold text-sm py-4"
                >
                  <Copy size={18} />
                  Kopier
                </button>

                <button
                  onClick={() => saveToHistory('draft')}
                  className="bg-white/5 border border-white/10 rounded-full text-white hover:bg-white/10 transition-all flex items-center justify-center gap-3 font-body font-bold text-sm py-4"
                >
                  <FileText size={18} />
                  Utkast
                </button>

                <button
                  onClick={() => saveToHistory('saved')}
                  className="bg-white/5 border border-white/10 rounded-full text-white hover:bg-white/10 transition-all flex items-center justify-center gap-3 font-body font-bold text-sm py-4"
                >
                  <Save size={18} />
                  Lagre
                </button>

                <button
                  onClick={exportToText}
                  className="bg-white text-black rounded-full hover:bg-zinc-200 transition-all flex items-center justify-center gap-3 font-body font-bold text-sm py-4"
                >
                  <Download size={18} />
                  Eksporter
                </button>
              </div>
            </div>
          </div>

          <div className="liquid-glass rounded-[3rem] p-10 flex items-center gap-8 border border-white/5">
            <div className="p-5 bg-white/10 rounded-[1.5rem] text-white border border-white/10">
              <Sparkles size={28} />
            </div>
            <div>
              <h3 className="text-white font-body font-bold text-lg">Tips for bedre resultat</h3>
              <p className="text-white/40 text-sm font-body font-light mt-1">Snakk tydelig og bruk en god mikrofon for best mulig gjenkjenning av norsk tale.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
