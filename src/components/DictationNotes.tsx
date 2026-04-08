import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Copy, Trash2, Save, History, Sparkles, Volume2, Download, FileText, Send, Bot, User, Loader2, X } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

export function DictationNotes() {
  const [isListening, setIsListening] = useState(false);
  const [text, setText] = useState('');
  const [status, setStatus] = useState('Klar');
  const [history, setHistory] = useState<{ text: string; date: string; type: 'draft' | 'saved' }[]>([]);
  
  // Chat state
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'ai'; content: string }[]>(() => {
    const saved = localStorage.getItem('taskflow_dictation_chat');
    return saved ? JSON.parse(saved) : [
      { role: 'ai', content: 'I am your Note Assistant. I can help you summarize, translate, or refine your dictations. How can I help?' }
    ];
  });
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

  useEffect(() => {
    localStorage.setItem('taskflow_dictation_chat', JSON.stringify(chatMessages));
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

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

  const handleChatSend = async () => {
    if (!chatInput.trim()) return;

    const userMsg = chatInput.trim();
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setChatInput('');
    setIsTyping(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Context: The user is working on a dictation note. Current note text: "${text}"\n\nUser message: ${userMsg}`,
      });

      const aiResponse = response.text || "I'm sorry, I couldn't process that.";
      setChatMessages(prev => [...prev, { role: 'ai', content: aiResponse }]);
    } catch (error) {
      console.error("Chat Error:", error);
      setChatMessages(prev => [...prev, { role: 'ai', content: "Error: Could not connect to AI service." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-700">
      <div className="text-center space-y-4">
        <h1 className="text-6xl font-heading italic text-white tracking-tight">
          Diktafon <span className="text-white/40">Notes</span>
        </h1>
        <p className="text-white/40 text-lg max-w-2xl mx-auto font-body font-light">
          Trykk på "Start" og begynn å snakke på norsk. Din tale blir til tekst i sanntid.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: History (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="liquid-glass rounded-[2.5rem] p-6 space-y-6 border border-white/5 h-full">
            <h2 className="text-[10px] font-body font-bold uppercase tracking-[0.3em] text-white/40 flex items-center gap-2">
              <History size={14} />
              Historikk
            </h2>
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 scrollbar-hide">
              {history.length === 0 ? (
                <p className="text-xs text-white/20 italic font-body font-light">Ingen lagrede notater ennå...</p>
              ) : (
                history.map((item, i) => (
                  <div key={i} className="p-4 rounded-[1.25rem] bg-white/[0.02] border border-white/5 space-y-2 group hover:bg-white/5 transition-all relative overflow-hidden cursor-pointer" onClick={() => setText(item.text)}>
                    {item.type === 'draft' && (
                      <div className="absolute top-0 right-0 px-2 py-0.5 bg-amber-500/10 text-amber-400 text-[7px] font-bold uppercase tracking-widest rounded-bl-lg border-l border-b border-amber-500/20">
                        Utkast
                      </div>
                    )}
                    <p className="text-[11px] text-white/60 line-clamp-2 leading-relaxed font-body font-light">{item.text}</p>
                    <p className="text-[9px] text-white/20 font-body font-bold uppercase tracking-widest">{item.date}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Center: Editor (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className={`liquid-glass-strong rounded-[3.5rem] p-10 space-y-8 relative overflow-hidden border transition-all duration-500 ${isListening ? 'border-red-500/30 shadow-[0_0_50px_rgba(239,68,68,0.15)]' : 'border-white/10'}`}>
            <div className={`absolute top-0 right-0 w-96 h-96 blur-[120px] -mr-48 -mt-48 pointer-events-none transition-colors duration-500 ${isListening ? 'bg-red-500/10' : 'bg-white/5'}`} />
            
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="relative">
                    <motion.div
                      animate={isListening ? { scale: [1, 1.1, 1], opacity: [0.5, 0.8, 0.5] } : {}}
                      transition={{ duration: 2, repeat: Infinity }}
                      className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-500 ${
                        isListening ? 'bg-red-500 shadow-[0_0_30px_rgba(239,68,68,0.4)]' : 'bg-white/5 border border-white/10'
                      }`}
                    >
                      {isListening ? <Mic size={28} className="text-white" /> : <MicOff size={28} className="text-white/20" />}
                    </motion.div>
                    {isListening && (
                      <motion.div
                        animate={{ scale: [1, 1.8], opacity: [0.5, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="absolute inset-0 bg-red-500 rounded-full -z-10"
                      />
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${isListening ? 'bg-red-500 animate-pulse' : 'bg-white/20'}`} />
                      <span className={`text-[10px] font-body font-bold uppercase tracking-[0.4em] ${isListening ? 'text-red-400' : 'text-white/20'}`}>
                        {isListening ? 'LIVE RECORDING' : 'IDLE'}
                      </span>
                    </div>
                    <h2 className="text-2xl font-heading italic text-white">{status}</h2>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {isListening && (
                    <div className="flex items-end gap-1 px-4 py-2 bg-red-500/10 rounded-2xl border border-red-500/20">
                      {[1, 2, 3, 4, 5, 6].map(i => (
                        <motion.div
                          key={i}
                          animate={{ height: [6, 20, 6] }}
                          transition={{ duration: 0.4, repeat: Infinity, delay: i * 0.08 }}
                          className="w-1 bg-red-400 rounded-full"
                        />
                      ))}
                    </div>
                  )}
                  <button onClick={clearText} className="text-white/20 hover:text-red-400 transition-colors p-3 bg-white/5 rounded-full border border-white/5">
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>

              <div className={`relative rounded-[2.5rem] transition-all duration-500 ${isListening ? 'shadow-[0_0_40px_rgba(239,68,68,0.1)]' : ''}`}>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Din tekst vil dukke opp her..."
                  className={`w-full h-96 bg-black/20 border rounded-[2.5rem] p-10 text-white placeholder:text-white/10 focus:outline-none transition-all resize-none font-body font-light text-xl leading-relaxed shadow-inner ${
                    isListening ? 'border-red-500/20' : 'border-white/5 focus:border-white/20'
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                onClick={toggleListening}
                className={`col-span-1 md:col-span-2 flex items-center justify-center gap-4 py-6 rounded-full font-body font-bold transition-all shadow-xl ${
                  isListening 
                    ? 'bg-red-500 text-white shadow-[0_0_30px_rgba(239,68,68,0.3)] hover:bg-red-600' 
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
                  className="bg-indigo-500 text-white rounded-full hover:bg-indigo-600 transition-all flex items-center justify-center gap-3 font-body font-bold text-sm py-4 shadow-lg shadow-indigo-500/20"
                >
                  <Download size={18} />
                  Eksporter
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Chat Sidebar (3 cols) */}
        <div className="lg:col-span-3 space-y-6">
          <div className="liquid-glass-strong rounded-[2.5rem] border border-white/10 flex flex-col h-[700px] overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/5 bg-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
                  <Bot size={18} className="text-white" />
                </div>
                <h3 className="text-sm font-heading italic text-white">Note <span className="text-white/40">Assistant</span></h3>
              </div>
              <button onClick={() => setChatMessages([{ role: 'ai', content: 'Chat cleared. How can I help with your note?' }])} className="text-[10px] font-bold uppercase tracking-widest text-white/20 hover:text-white transition-colors">
                Clear
              </button>
            </div>

            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-hide"
            >
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[90%] p-4 rounded-2xl text-[13px] font-body font-light leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-white text-black rounded-tr-none' 
                      : 'bg-white/5 text-white/80 border border-white/5 rounded-tl-none'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/5 p-3 rounded-2xl rounded-tl-none">
                    <Loader2 size={14} className="text-white/40 animate-spin" />
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-white/5 border-t border-white/5">
              <div className="relative">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleChatSend()}
                  placeholder="Ask about your note..."
                  className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 text-xs text-white placeholder:text-white/20 focus:outline-none focus:border-white/30 transition-all pr-12"
                />
                <button 
                  onClick={handleChatSend}
                  disabled={!chatInput.trim() || isTyping}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-white/40 hover:text-white disabled:opacity-20 transition-all"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
