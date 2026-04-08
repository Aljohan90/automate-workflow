import React from 'react';
import { motion } from 'motion/react';
import { LayoutDashboard, GitMerge, LayoutTemplate, Users, Settings, Zap, Terminal, Search, Mic, Share2 } from 'lucide-react';
import { ViewState } from '../types';

interface SidebarProps {
  currentView: ViewState;
  onViewChange: (view: ViewState) => void;
}

export function Sidebar({ currentView, onViewChange }: SidebarProps) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'prompt-builder', label: 'Prompt Builder', icon: Terminal },
    { id: 'research-hub', label: 'Research Hub', icon: Search },
    { id: 'templates', label: 'Templates', icon: LayoutTemplate },
    { id: 'workflows', label: 'My Workflows', icon: GitMerge },
    { id: 'community', label: 'Community', icon: Users },
    { id: 'dictation-notes', label: 'Dictation Notes', icon: Mic },
    { id: 'connected-apps', label: 'Connected Apps', icon: Share2 },
  ];

  return (
    <div className="w-64 bg-black/40 backdrop-blur-2xl text-white/50 flex flex-col h-full border-r border-white/5 relative z-50">
      <div className="p-8 flex items-center gap-3 text-white">
        <div className="liquid-glass p-2 rounded-2xl border border-white/10">
          <Zap size={24} className="text-white" />
        </div>
        <span className="font-heading italic text-2xl tracking-tight">TaskFlow AI</span>
      </div>

      <nav className="flex-1 px-4 space-y-1 mt-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id || (currentView === 'editor' && item.id === 'workflows');
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id as ViewState)}
              className={`w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl transition-all duration-500 group relative ${
                isActive
                  ? 'bg-white/5 text-white font-medium shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]'
                  : 'hover:bg-white/5 hover:text-white/80'
              }`}
            >
              <div className={`transition-colors ${isActive ? 'text-white' : 'text-white/30 group-hover:text-white/50'}`}>
                <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className={`text-sm tracking-wide ${isActive ? 'font-medium' : 'font-light'}`}>{item.label}</span>
              {isActive && (
                <motion.div 
                  layoutId="active-pill"
                  className="absolute left-0 w-1 h-6 bg-white rounded-full"
                />
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-6 border-t border-white/5 space-y-6">
        <button 
          onClick={() => onViewChange('settings')}
          className={`w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl transition-all duration-500 group ${
            currentView === 'settings'
              ? 'bg-white/5 text-white font-medium shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]'
              : 'hover:bg-white/5 hover:text-white/80'
          }`}
        >
          <Settings size={18} className={currentView === 'settings' ? 'text-white' : 'text-white/30'} />
          <span className="text-sm font-light">Settings</span>
        </button>
        
        <div className="flex items-center gap-4 px-4 py-4 liquid-glass rounded-3xl border border-white/10">
          <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white font-heading italic text-lg border border-white/20">
            AJ
          </div>
          <div className="flex flex-col text-left overflow-hidden">
            <span className="text-sm font-medium text-white truncate">Aljohan</span>
            <span className="text-[10px] text-white/40 uppercase tracking-[0.2em] font-bold">Pro</span>
          </div>
        </div>
      </div>
    </div>
  );
}
