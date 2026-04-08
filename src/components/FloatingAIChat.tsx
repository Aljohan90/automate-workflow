import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Mic, X, Send, Bot, User, Sparkles, Loader2, Volume2, VolumeX, HardDrive, Settings, Plus, ChevronRight } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

export function FloatingAIChat() {
  const [isOpen, setIsOpen] = useState(() => {
    const saved = localStorage.getItem('taskflow_chat_open');
    return saved ? JSON.parse(saved) : false;
  });
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; content: string }[]>(() => {
    const saved = localStorage.getItem('taskflow_chat_messages');
    return saved ? JSON.parse(saved) : [
      { role: 'ai', content: 'Hello! I am your TaskFlow Assistant. How can I help you today?' }
    ];
  });
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join('');
        setInput(transcript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('taskflow_chat_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('taskflow_chat_open', JSON.stringify(isOpen));
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, isOpen]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: userMessage,
      });

      const aiResponse = response.text || "I'm sorry, I couldn't process that.";
      setMessages(prev => [...prev, { role: 'ai', content: aiResponse }]);
    } catch (error) {
      console.error("AI Chat Error:", error);
      setMessages(prev => [...prev, { role: 'ai', content: "Error: Could not connect to the AI service." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const toggleVoice = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      if (recognitionRef.current) {
        recognitionRef.current.start();
      } else {
        alert("Speech recognition is not supported in this browser.");
      }
    }
  };

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[9999] w-full max-w-4xl px-4">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-4 liquid-glass-strong rounded-[3rem] shadow-2xl border border-white/10 flex flex-col overflow-hidden h-[500px]"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-xl">
                  <Bot size={20} className="text-black" />
                </div>
                <h3 className="text-base font-heading italic text-white">TaskFlow <span className="text-white/40">AI</span></h3>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => {
                    const initialMessage = { role: 'ai' as const, content: 'Hello! I am your TaskFlow Assistant. How can I help you today?' };
                    setMessages([initialMessage]);
                  }}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/20 hover:text-white text-[10px] font-bold uppercase tracking-widest"
                >
                  Clear
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/20 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide"
            >
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-4 rounded-[1.5rem] text-sm font-body font-light leading-relaxed ${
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
                  <div className="bg-white/5 border border-white/5 p-4 rounded-[1.5rem] rounded-tl-none">
                    <Loader2 size={16} className="text-white/40 animate-spin" />
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tools Menu */}
      <AnimatePresence>
        {showTools && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-20 left-4 w-64 liquid-glass-strong rounded-[2rem] p-4 border border-white/10 shadow-2xl z-50"
          >
            <div className="space-y-2">
              <h4 className="text-[10px] font-body font-bold text-white/40 uppercase tracking-widest px-2 mb-2">Available Tools</h4>
              {[
                { name: 'Summarize Workflows', icon: HardDrive, command: 'Summarize my current active workflows and their status.' },
                { name: 'Check System Status', icon: Settings, command: 'Give me a quick status report on all system integrations.' },
                { name: 'Generate Prompt', icon: Sparkles, command: 'Help me architect a new prompt for a specific task.' },
                { name: 'Voice Dictation', icon: Mic, action: () => toggleVoice() },
              ].map((tool) => (
                <button 
                  key={tool.name}
                  onClick={() => {
                    if (tool.action) {
                      tool.action();
                    } else if (tool.command) {
                      setInput(tool.command);
                      if (!isOpen) setIsOpen(true);
                    }
                    setShowTools(false);
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all group"
                >
                  <tool.icon size={16} className="text-white/40 group-hover:text-white transition-colors" />
                  <span className="text-xs text-white/60 group-hover:text-white transition-colors font-body">{tool.name}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* The Gemini Bar (from image) */}
      <motion.div 
        layout
        className="liquid-glass-strong rounded-full border border-white/10 shadow-2xl p-2 flex items-center gap-2 group"
      >
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="w-10 h-10 rounded-full flex items-center justify-center text-white/40 hover:text-white hover:bg-white/5 transition-all"
        >
          <Plus size={20} className={isOpen ? 'rotate-45' : ''} />
        </button>

        <button 
          onClick={() => setShowTools(!showTools)}
          className="flex items-center gap-2 px-4 py-2 rounded-full text-white/60 hover:text-white hover:bg-white/5 transition-all text-sm font-body font-bold"
        >
          <Sparkles size={16} />
          Tools
        </button>

        <div className="flex-1 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            onFocus={() => !isOpen && setIsOpen(true)}
            placeholder="Ask Gemini 3"
            className="w-full bg-transparent px-4 py-2 text-white placeholder:text-white/20 focus:outline-none font-body font-light text-lg"
          />
        </div>

        <div className="flex items-center gap-2 pr-2">
          <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-white/5 border border-white/5 text-[10px] font-body font-bold text-white/40 uppercase tracking-widest cursor-pointer hover:bg-white/10 transition-all">
            Fast
            <ChevronRight size={12} className="rotate-90" />
          </div>
          
          <button 
            onClick={toggleVoice}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              isListening ? 'bg-red-500/10 text-red-400' : 'text-white/40 hover:text-white hover:bg-white/5'
            }`}
          >
            <Mic size={20} className={isListening ? 'animate-pulse' : ''} />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
