import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Copy, Trash2, Plus, Save, Wand2, MessageSquare, History, ChevronRight, Loader2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface PromptTemplate {
  id: string;
  name: string;
  content: string;
  category: string;
}

export function PromptBuilder() {
  const [prompt, setPrompt] = useState('');
  const [variables, setVariables] = useState<{ [key: string]: string }>({});
  const [history, setHistory] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiDescription, setAiDescription] = useState('');

  const handleAiGenerate = async () => {
    if (!aiDescription.trim()) return;
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate a high-quality AI prompt based on this description: ${aiDescription}. 
        Use [VARIABLE_NAME] for dynamic parts that the user should fill in. 
        The prompt should be structured, detailed, and effective.`,
      });
      const generatedText = response.text || "";
      setPrompt(generatedText);
      setAiDescription('');
      // Automatically add to history when generated
      setHistory(prev => [generatedText, ...prev.slice(0, 9)]);
    } catch (error) {
      console.error("AI Generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const templates: PromptTemplate[] = [
    { id: '1', name: 'Code Reviewer', content: 'Act as an expert software engineer. Review the following code for performance, security, and readability: [CODE]', category: 'Coding' },
    { id: '2', name: 'Content Creator', content: 'Write a [TONE] blog post about [TOPIC]. Include a catchy title and 5 key takeaways.', category: 'Marketing' },
    { id: '3', name: 'Data Analyst', content: 'Analyze the following data set and identify 3 major trends: [DATA]', category: 'Analysis' },
  ];

  const extractVariables = (text: string) => {
    const matches = text.match(/\[(.*?)\]/g);
    return matches ? matches.map(m => m.slice(1, -1)) : [];
  };

  const handleTemplateSelect = (template: PromptTemplate) => {
    setPrompt(template.content);
    const vars = extractVariables(template.content);
    const newVars: { [key: string]: string } = {};
    vars.forEach(v => newVars[v] = variables[v] || '');
    setVariables(newVars);
  };

  const finalPrompt = prompt.replace(/\[(.*?)\]/g, (match, p1) => variables[p1] || match);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(finalPrompt);
    setHistory([finalPrompt, ...history.slice(0, 9)]);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-5xl font-heading italic text-white tracking-tight">Prompt <span className="text-white/40">Architect</span></h1>
          <p className="text-white/40 text-sm font-body font-light mt-2">Engineer high-performance prompts with AI assistance.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={copyToClipboard} className="liquid-glass border border-white/10 px-6 py-3 rounded-full text-sm font-body font-bold hover:bg-white/10 transition-all flex items-center gap-2">
            <Copy size={16} />
            Copy Final
          </button>
          <button className="bg-white text-black px-6 py-3 rounded-full text-sm font-body font-bold hover:bg-zinc-200 transition-all flex items-center gap-2">
            <Save size={16} />
            Save Draft
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left: AI Generation & Templates & History */}
        <div className="space-y-8">
          <div className="liquid-glass-strong rounded-[3rem] p-8 border border-white/10 space-y-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-white/10 rounded-2xl flex items-center justify-center text-white border border-white/10">
                <Wand2 size={20} />
              </div>
              <h3 className="text-xl font-heading italic text-white">AI Generator</h3>
            </div>
            <div className="space-y-4">
              <textarea
                value={aiDescription}
                onChange={(e) => setAiDescription(e.target.value)}
                placeholder="Describe the prompt you want to generate..."
                className="w-full bg-white/[0.02] border border-white/5 rounded-[2rem] p-5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-white/20 transition-all resize-none h-32 font-body font-light leading-relaxed"
              />
              <button
                onClick={handleAiGenerate}
                disabled={isGenerating || !aiDescription.trim()}
                className="w-full bg-white text-black font-body font-bold py-4 rounded-full text-sm flex items-center justify-center gap-2 hover:bg-zinc-200 transition-all disabled:opacity-50"
              >
                {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                {isGenerating ? 'Architecting...' : 'Generate Structure'}
              </button>
            </div>
          </div>

          <div className="liquid-glass rounded-[3rem] p-8 border border-white/5 space-y-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-white/10 rounded-2xl flex items-center justify-center text-white border border-white/10">
                <Sparkles size={20} />
              </div>
              <h3 className="text-xl font-heading italic text-white">Templates</h3>
            </div>
            <div className="space-y-3">
              {templates.map(t => (
                <button
                  key={t.id}
                  onClick={() => handleTemplateSelect(t)}
                  className="w-full text-left p-5 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] hover:border-white/10 transition-all group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-body font-bold text-white group-hover:text-white/80 transition-colors">{t.name}</span>
                    <span className="text-[10px] bg-white/10 text-white/60 px-2.5 py-1 rounded-full uppercase font-body font-bold tracking-widest">{t.category}</span>
                  </div>
                  <p className="text-xs text-white/40 font-body font-light line-clamp-1 group-hover:text-white/60 transition-colors">{t.content}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="liquid-glass rounded-[3rem] p-8 border border-white/5 space-y-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-white/10 rounded-2xl flex items-center justify-center text-white border border-white/10">
                <History size={20} />
              </div>
              <h3 className="text-xl font-heading italic text-white">Recent</h3>
            </div>
            <div className="space-y-3">
              {history.length === 0 ? (
                <p className="text-sm text-white/20 font-body font-light italic text-center py-4">No history yet...</p>
              ) : (
                history.map((h, i) => (
                  <div key={i} className="p-5 rounded-[1.5rem] bg-white/[0.02] border border-white/5 text-xs text-white/40 font-body font-light line-clamp-2">
                    {h}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Center: Editor */}
        <div className="lg:col-span-2 space-y-8">
          <div className="liquid-glass rounded-[4rem] p-10 border border-white/5 space-y-8 relative overflow-hidden">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-body font-bold text-white/40 uppercase tracking-[0.2em]">Prompt Structure</label>
                <button onClick={() => setPrompt('')} className="text-white/20 hover:text-white transition-colors p-2">
                  <Trash2 size={18} />
                </button>
              </div>
              <textarea
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  const vars = extractVariables(e.target.value);
                  const newVars: { [key: string]: string } = {};
                  vars.forEach(v => newVars[v] = variables[v] || '');
                  setVariables(newVars);
                }}
                placeholder="Type your prompt here... use [VARIABLE] for dynamic fields."
                className="w-full h-64 bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-8 text-white placeholder:text-white/10 focus:outline-none focus:border-white/20 transition-all resize-none font-body font-light text-lg leading-relaxed"
              />
            </div>

            <AnimatePresence>
              {Object.keys(variables).length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="space-y-6 pt-8 border-t border-white/5"
                >
                  <label className="text-xs font-body font-bold text-white/40 uppercase tracking-[0.2em]">Variables</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {Object.keys(variables).map(v => (
                      <div key={v} className="space-y-2">
                        <span className="text-[10px] font-body font-bold text-white/60 uppercase tracking-widest ml-1">{v}</span>
                        <input
                          type="text"
                          value={variables[v]}
                          onChange={(e) => setVariables({ ...variables, [v]: e.target.value })}
                          placeholder={`Enter ${v}...`}
                          className="w-full bg-white/[0.02] border border-white/5 rounded-2xl px-6 py-4 text-sm text-white focus:outline-none focus:border-white/20 transition-all font-body font-light"
                        />
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="pt-8 flex gap-4">
              <button
                onClick={copyToClipboard}
                className="flex-1 bg-white text-black font-body font-bold py-5 rounded-full hover:bg-zinc-200 transition-all flex items-center justify-center gap-3 text-lg"
              >
                <Copy size={22} />
                Copy Final Prompt
              </button>
            </div>
          </div>

          {/* Preview */}
          <div className="liquid-glass rounded-[3rem] p-10 border border-white/5 space-y-6">
            <h3 className="text-xs font-body font-bold text-white/40 uppercase tracking-[0.2em]">Live Preview</h3>
            <div className="text-white/60 text-lg leading-relaxed whitespace-pre-wrap italic font-body font-light opacity-80">
              {finalPrompt || 'Start building your prompt to see the preview...'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
