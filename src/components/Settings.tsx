import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings as SettingsIcon, Palette, Bot, Shield, Bell, Globe, Cpu, Cloud, Smartphone, ChevronRight, Check, Zap } from 'lucide-react';

interface SettingsProps {
  onBack: () => void;
}

export function Settings({ onBack }: SettingsProps) {
  const [activeTab, setActiveTab] = useState<'general' | 'themes' | 'ai'>('general');

  const tabs = [
    { id: 'general', label: 'General', icon: Globe },
    { id: 'themes', label: 'Themes', icon: Palette },
    { id: 'ai', label: 'AI Integration', icon: Bot },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-8">
          <button 
            onClick={onBack}
            className="p-4 liquid-glass hover:bg-white/10 rounded-[1.5rem] border border-white/10 transition-all text-white/40 hover:text-white"
          >
            <SettingsIcon size={24} />
          </button>
          <div>
            <h1 className="text-5xl font-heading italic text-white tracking-tight">System <span className="text-white/40">Settings</span></h1>
            <p className="text-white/40 text-sm font-body font-light mt-2">Configure your TaskFlow AI experience.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
        {/* Tabs */}
        <div className="lg:col-span-1 space-y-3">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center gap-4 px-6 py-5 rounded-[1.5rem] transition-all duration-300 border ${
                  isActive
                    ? 'bg-white text-black font-body font-bold border-white'
                    : 'text-white/40 border-transparent hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon size={20} />
                <span className="text-sm font-body font-bold">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="lg:col-span-3 space-y-8">
          <AnimatePresence mode="wait">
            {activeTab === 'general' && (
              <motion.div
                key="general"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="liquid-glass rounded-[3rem] p-10 space-y-10 border border-white/5">
                  <div className="space-y-6">
                    <h3 className="text-[10px] font-body font-bold text-white/40 uppercase tracking-[0.3em]">Core Settings</h3>
                    {[
                      { name: 'Accessibility Service', desc: 'Required for UI interaction and automation.', status: 'Active' },
                      { name: 'Notification Access', desc: 'Required to read and intercept notifications.', status: 'Pending' },
                      { name: 'Device Admin', desc: 'Required for screen lock and security features.', status: 'Active' },
                    ].map(setting => (
                      <div key={setting.name} className="flex items-center justify-between p-8 bg-white/[0.02] rounded-[2rem] border border-white/5 hover:bg-white/5 transition-all group">
                        <div>
                          <span className="font-heading italic text-white block text-2xl mb-1">{setting.name}</span>
                          <span className="text-sm text-white/40 font-body font-light">{setting.desc}</span>
                        </div>
                        <div className="flex items-center gap-6">
                          <span className={`text-[10px] font-body font-bold uppercase tracking-widest px-4 py-1.5 rounded-full border ${setting.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
                            {setting.status}
                          </span>
                          <button className="px-8 py-3 bg-white text-black rounded-full text-sm font-body font-bold hover:bg-zinc-200 transition-all">
                            {setting.status === 'Active' ? 'Manage' : 'Grant'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'themes' && (
              <motion.div
                key="themes"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="liquid-glass rounded-[3rem] p-10 space-y-10 border border-white/5">
                  <div className="space-y-8">
                    <h3 className="text-[10px] font-body font-bold text-white/40 uppercase tracking-[0.3em]">Appearance</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {[
                        { name: 'Midnight Glass', color: 'bg-zinc-900', active: true },
                        { name: 'Deep Purple', color: 'bg-purple-900', active: false },
                        { name: 'Ocean Blue', color: 'bg-blue-900', active: false },
                        { name: 'Cyber Neon', color: 'bg-indigo-900', active: false },
                      ].map(theme => (
                        <button key={theme.name} className={`p-8 rounded-[2rem] border transition-all flex items-center justify-between group ${theme.active ? 'bg-white/10 border-white/20' : 'bg-white/[0.02] border-white/5 hover:bg-white/5'}`}>
                          <div className="flex items-center gap-6">
                            <div className={`w-14 h-14 rounded-[1.25rem] ${theme.color} shadow-2xl`} />
                            <span className="font-body font-bold text-white text-lg">{theme.name}</span>
                          </div>
                          {theme.active && <Check size={24} className="text-white" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'ai' && (
              <motion.div
                key="ai"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="liquid-glass rounded-[3rem] p-10 space-y-10 border border-white/5">
                  <div className="space-y-8">
                    <h3 className="text-[10px] font-body font-bold text-white/40 uppercase tracking-[0.3em]">AI Engine Configuration</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="p-10 bg-white/[0.02] rounded-[2.5rem] border border-white/5 space-y-6 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
                          <Cloud size={80} className="text-white" />
                        </div>
                        <div className="w-14 h-14 bg-white/10 rounded-[1.25rem] flex items-center justify-center text-white border border-white/10">
                          <Cloud size={28} />
                        </div>
                        <div>
                          <h4 className="text-2xl font-heading italic text-white">Cloud AI (ASI)</h4>
                          <p className="text-sm text-white/40 font-body font-light mt-1">High-performance Gemini 1.5 Pro models.</p>
                        </div>
                        <div className="space-y-3 pt-4">
                          <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest">API Key</label>
                          <input 
                            type="password" 
                            value="••••••••••••••••" 
                            readOnly
                            className="w-full bg-white/[0.02] border border-white/5 rounded-full px-6 py-3 text-sm text-white focus:outline-none focus:border-white/20 font-body font-light"
                          />
                        </div>
                        <button className="w-full py-4 bg-white text-black rounded-full font-body font-bold text-sm hover:bg-zinc-200 transition-all">
                          Update Key
                        </button>
                      </div>

                      <div className="p-10 bg-white/[0.02] rounded-[2.5rem] border border-white/5 space-y-6 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
                          <Cpu size={80} className="text-white" />
                        </div>
                        <div className="w-14 h-14 bg-white/10 rounded-[1.25rem] flex items-center justify-center text-white border border-white/10">
                          <Cpu size={28} />
                        </div>
                        <div>
                          <h4 className="text-2xl font-heading italic text-white">Local AI (ASI)</h4>
                          <p className="text-sm text-white/40 font-body font-light mt-1">Privacy-first on-device Gemini Nano.</p>
                        </div>
                        <div className="flex items-center justify-between pt-4">
                          <span className="text-xs text-white/40 font-body font-light">Model Status</span>
                          <span className="text-[10px] font-body font-bold text-emerald-400 bg-emerald-500/10 px-4 py-1.5 rounded-full border border-emerald-500/20 uppercase tracking-widest">Downloaded</span>
                        </div>
                        <button className="w-full py-4 bg-white/5 border border-white/10 text-white rounded-full font-body font-bold text-sm hover:bg-white/10 transition-all">
                          Manage Models
                        </button>
                      </div>
                    </div>

                    <div className="p-8 bg-white/[0.02] border border-white/5 rounded-[2.5rem] flex items-center gap-8">
                      <div className="w-14 h-14 bg-white/10 rounded-[1.25rem] flex items-center justify-center text-white border border-white/10">
                        <Zap size={28} />
                      </div>
                      <div className="flex-1">
                        <h5 className="text-lg font-body font-bold text-white">Hybrid Intelligence</h5>
                        <p className="text-sm text-white/40 font-body font-light mt-0.5">Automatically switch between local and cloud AI based on task complexity.</p>
                      </div>
                      <div className="w-14 h-7 bg-white rounded-full relative cursor-pointer">
                        <div className="absolute right-1 top-1 w-5 h-5 bg-black rounded-full shadow-lg" />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
