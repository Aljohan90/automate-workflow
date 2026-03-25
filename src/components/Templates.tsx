import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutTemplate, Download, Star, Sparkles, Loader2, Bot, Plus, Play, ArrowRight } from 'lucide-react';
import { Template } from '../types';
import { GoogleGenAI, Type } from "@google/genai";

const mockTemplates: Template[] = [
  { id: '1', name: 'Smart Home Welcome', description: 'Turns on lights and plays music when you arrive home.', category: 'Home', uses: 1240, type: 'visual', trigger: 'Geofence: Home', actions: ['Lights: On', 'Spotify: Play'] },
  { id: '2', name: 'AI Meeting Assistant', description: 'Transcribes and summarizes meetings automatically.', category: 'Productivity', uses: 3850, type: 'visual', trigger: 'Calendar: Meeting Start', actions: ['Record Audio', 'Gemini: Summarize'] },
  { id: '3', name: 'Battery Guard', description: 'Optimizes settings when battery drops below 20%.', category: 'System', uses: 2100, type: 'tasker', trigger: 'Battery < 20%', actions: ['Bluetooth: Off', 'Brightness: 20%'] },
  { id: '4', name: 'Auto-Reply Driver', description: 'Sends SMS auto-replies while driving.', category: 'Safety', uses: 950, type: 'macrodroid', trigger: 'Speed > 30km/h', actions: ['SMS: "Driving"'] },
  { id: '5', name: 'Social Media Sync', description: 'Cross-posts Instagram photos to Twitter.', category: 'Marketing', uses: 1500, type: 'visual', trigger: 'New IG Post', actions: ['Post to Twitter'] },
  { id: '6', name: 'Expense AI Scanner', description: 'Scans receipts and adds to Google Sheets.', category: 'Finance', uses: 4200, type: 'visual', trigger: 'New Photo: Receipt', actions: ['Gemini: Extract Data', 'Add to Sheet'] },
  { id: '7', name: 'Focus Mode', description: 'Blocks distracting apps during work hours.', category: 'Productivity', uses: 890, type: 'macrodroid', trigger: 'Time: 09:00-17:00', actions: ['Block: Social Media'] },
  { id: '8', name: 'Night Owl', description: 'Enables blue light filter and mutes notifications.', category: 'System', uses: 1100, type: 'tasker', trigger: 'Time: 22:00', actions: ['Filter: On', 'Mute: All'] },
  { id: '9', name: 'Morning Briefing', description: 'Reads weather and calendar aloud at 8 AM.', category: 'Productivity', uses: 2300, type: 'visual', trigger: 'Alarm: Dismiss', actions: ['Say: Weather', 'Say: Calendar'] },
  { id: '10', name: 'Spam SMS Filter', description: 'Uses AI to detect and delete spam messages.', category: 'Safety', uses: 5600, type: 'visual', trigger: 'New SMS', actions: ['Gemini: Check Spam', 'Delete if Spam'] },
];

export function Templates() {
  const [templates, setTemplates] = useState<Template[]>(mockTemplates);
  const [categories, setCategories] = useState(['All', 'Home', 'Productivity', 'System', 'Safety', 'Marketing', 'Finance']);
  const [activeCategory, setActiveCategory] = useState('All');
  const [isManagingCategories, setIsManagingCategories] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedTemplate, setGeneratedTemplate] = useState<Template | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate a workflow template for: ${prompt}`,
        config: {
          systemInstruction: "You are a workflow expert. Generate a structured template in JSON format.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              trigger: { type: Type.STRING },
              actions: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["name", "description", "trigger", "actions"]
          }
        }
      });

      const data = JSON.parse(response.text || "{}");
      setGeneratedTemplate({
        id: 'gen-' + Date.now(),
        name: data.name,
        description: data.description,
        category: 'AI Generated',
        uses: 1,
        type: 'visual',
        trigger: data.trigger,
        actions: data.actions
      });
    } catch (error) {
      console.error("AI Generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddToLibrary = () => {
    if (generatedTemplate) {
      setTemplates([generatedTemplate, ...templates]);
      setGeneratedTemplate(null);
      setPrompt('');
    }
  };

  const addCategory = () => {
    if (newCategoryName.trim() && !categories.includes(newCategoryName.trim())) {
      setCategories([...categories, newCategoryName.trim()]);
      setNewCategoryName('');
    }
  };

  const deleteCategory = (categoryToDelete: string) => {
    if (categoryToDelete === 'All') return;
    setCategories(categories.filter(cat => cat !== categoryToDelete));
    if (activeCategory === categoryToDelete) {
      setActiveCategory('All');
    }
  };

  const filteredTemplates = activeCategory === 'All' 
    ? templates 
    : templates.filter(t => t.category === activeCategory);

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-5xl font-heading italic text-white tracking-tight">Workflow <span className="text-white/40">Templates</span></h1>
          <p className="text-white/40 text-sm font-body font-light mt-2">Ready-to-use automations to save you time instantly.</p>
        </div>
        <div className="flex gap-3">
          <button className="liquid-glass border border-white/10 px-6 py-3 rounded-full text-sm font-body font-bold hover:bg-white/10 transition-all flex items-center gap-2">
            <Star size={16} />
            Featured
          </button>
          <button className="bg-white text-black px-6 py-3 rounded-full text-sm font-body font-bold hover:bg-zinc-200 transition-all flex items-center gap-2">
            <Plus size={16} />
            Create New
          </button>
        </div>
      </div>

      {/* AI Template Generator Section */}
      <section className="liquid-glass-strong rounded-[4rem] p-12 border border-white/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <Sparkles size={200} />
        </div>
        
        <div className="relative z-10 max-w-2xl space-y-8">
          <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full text-[10px] font-body font-bold tracking-widest uppercase text-white/60 border border-white/10">
            <Bot size={14} />
            AI Template Lab
          </div>
          <div>
            <h2 className="text-4xl font-heading italic text-white mb-4">Can't find what you need?</h2>
            <p className="text-white/40 font-body font-light text-lg leading-relaxed">Describe your ideal automation and our AI will craft a custom template just for you.</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. A template for tracking client feedback from emails..."
              className="flex-1 bg-white/[0.02] border border-white/5 rounded-full px-8 py-5 text-white placeholder:text-white/10 focus:outline-none focus:border-white/20 transition-all font-body font-light"
            />
            <button
              onClick={handleGenerate}
              disabled={!prompt.trim() || isGenerating}
              className="bg-white text-black px-10 py-5 rounded-full font-body font-bold flex items-center justify-center gap-3 hover:bg-zinc-200 transition-all disabled:opacity-50"
            >
              {isGenerating ? <Loader2 size={24} className="animate-spin" /> : <Sparkles size={24} />}
              {isGenerating ? 'Crafting...' : 'Generate'}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {generatedTemplate && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="mt-12 pt-12 border-t border-white/5"
            >
              <div className="liquid-glass border border-white/10 rounded-[3rem] p-10">
                <div className="flex flex-col md:flex-row items-center gap-8 mb-10">
                  <div className="p-6 bg-white/10 rounded-[2rem] border border-white/10">
                    <LayoutTemplate size={40} className="text-white" />
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <div className="text-[10px] font-body font-bold uppercase tracking-[0.3em] text-white/40 mb-2">New AI Template Ready</div>
                    <h3 className="text-3xl font-heading italic text-white">{generatedTemplate.name}</h3>
                    <p className="text-white/60 font-body font-light text-lg mt-2">{generatedTemplate.description}</p>
                  </div>
                  <div className="flex gap-4">
                    <button 
                      onClick={() => setGeneratedTemplate(null)}
                      className="px-8 py-4 rounded-full text-white/40 hover:text-white hover:bg-white/5 transition-all font-body font-bold"
                    >
                      Discard
                    </button>
                    <button 
                      onClick={handleAddToLibrary}
                      className="bg-white text-black px-8 py-4 rounded-full font-body font-bold flex items-center gap-3 hover:bg-zinc-200 transition-all"
                    >
                      <Plus size={20} />
                      Add to Library
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="bg-white/[0.02] border border-white/5 p-8 rounded-[2rem]">
                    <div className="flex items-center gap-3 text-white/40 text-[10px] font-body font-bold uppercase tracking-widest mb-4">
                      <Play size={14} /> Trigger
                    </div>
                    <div className="text-white font-body font-bold text-lg">{generatedTemplate.trigger}</div>
                  </div>
                  <div className="flex items-center justify-center text-white/10 hidden md:flex">
                    <ArrowRight size={32} />
                  </div>
                  <div className="bg-white/[0.02] border border-white/5 p-8 rounded-[2rem]">
                    <div className="flex items-center gap-3 text-white/40 text-[10px] font-body font-bold uppercase tracking-widest mb-4">
                      <Sparkles size={14} /> Actions
                    </div>
                    <div className="space-y-3">
                      {generatedTemplate.actions?.map((action, idx) => (
                        <div key={idx} className="text-white/80 font-body font-light flex items-center gap-3">
                          <div className="w-2 h-2 rounded-full bg-white/20" />
                          {action}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide flex-1">
            {categories.map((cat) => (
              <div key={cat} className="relative group shrink-0">
                <button
                  onClick={() => setActiveCategory(cat)}
                  className={`px-8 py-3 rounded-full text-sm font-body font-bold whitespace-nowrap transition-all flex items-center gap-3 border ${
                    activeCategory === cat 
                      ? 'bg-white text-black border-white' 
                      : 'bg-white/5 text-white/40 border-white/5 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {cat}
                  {isManagingCategories && cat !== 'All' && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteCategory(cat);
                      }}
                      className="hover:text-white transition-colors p-1"
                    >
                      <Plus size={14} className="rotate-45" />
                    </button>
                  )}
                </button>
              </div>
            ))}
          </div>
          <button 
            onClick={() => setIsManagingCategories(!isManagingCategories)}
            className={`ml-6 px-8 py-3 rounded-full text-sm font-body font-bold transition-all border ${
              isManagingCategories 
                ? 'bg-white/10 border-white/20 text-white' 
                : 'bg-transparent border-white/10 text-white/40 hover:text-white hover:border-white/20'
            }`}
          >
            {isManagingCategories ? 'Done' : 'Manage'}
          </button>
        </div>

        <AnimatePresence>
          {isManagingCategories && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="liquid-glass p-6 rounded-[2.5rem] border border-white/5 flex items-center gap-4">
                <input 
                  type="text" 
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="New category name..."
                  className="flex-1 bg-white/[0.02] border border-white/5 rounded-full px-6 py-3 text-sm text-white placeholder:text-white/10 focus:outline-none focus:border-white/20 font-body font-light"
                  onKeyDown={(e) => e.key === 'Enter' && addCategory()}
                />
                <button 
                  onClick={addCategory}
                  disabled={!newCategoryName.trim()}
                  className="bg-white text-black px-8 py-3 rounded-full text-sm font-body font-bold hover:bg-zinc-200 transition-all disabled:opacity-50"
                >
                  Add Category
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {filteredTemplates.map((template, i) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="liquid-glass rounded-[3rem] border border-white/5 p-10 hover:border-white/20 transition-all flex flex-col h-full group"
          >
            <div className="flex justify-between items-start mb-8">
              <div className="p-5 bg-white/10 text-white rounded-[1.5rem] border border-white/10">
                <LayoutTemplate size={28} />
              </div>
              <span className="text-[10px] font-body font-bold text-white/40 bg-white/5 px-3 py-1 rounded-full uppercase tracking-widest border border-white/5">
                {template.category}
              </span>
            </div>
            
            <h3 className="text-2xl font-heading italic text-white mb-4">{template.name}</h3>
            <p className="text-white/40 font-body font-light text-base flex-1 mb-8 leading-relaxed">{template.description}</p>
            
            <div className="flex items-center justify-between pt-8 border-t border-white/5">
              <div className="flex items-center gap-2 text-sm text-white/20 font-body font-bold">
                <Download size={16} />
                <span>{template.uses.toLocaleString()}</span>
              </div>
              <button className="text-white font-body font-bold text-sm flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                Use Template
                <ArrowRight size={16} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
