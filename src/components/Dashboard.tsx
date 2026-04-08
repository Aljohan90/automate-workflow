import React from 'react';
import { motion } from 'motion/react';
import { Zap, TrendingUp, Clock, ArrowRight, Sparkles, Play, Shield, Cpu, Globe } from 'lucide-react';
import { ViewState } from '../types';

interface DashboardProps {
  onNavigate: (view: ViewState) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  return (
    <div className="relative h-[calc(100vh-200px)] w-full overflow-hidden rounded-[4rem] border border-white/10 shadow-2xl">
      {/* Background Image */}
      <img 
        src="https://ais-dev-sbff5expi27obnj3qic7dl-166776541091.europe-west2.run.app/api/files/input_file_0.png" 
        alt="Dashboard Background" 
        className="absolute inset-0 w-full h-full object-cover"
        referrerPolicy="no-referrer"
      />
      
      {/* Overlay for readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

      {/* Content */}
      <div className="relative h-full flex flex-col items-center justify-center text-center px-8 space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 max-w-4xl"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/20 border border-orange-500/30 text-orange-400 text-[10px] font-bold uppercase tracking-[0.3em] mb-4">
            <Sparkles size={12} />
            System Online
          </div>
          <h1 className="text-8xl md:text-9xl font-heading italic text-white tracking-tighter leading-[0.8] drop-shadow-2xl">
            UNLEASH <br />
            <span className="text-orange-500">POWER</span>
          </h1>
          <p className="text-white/70 text-xl font-body font-light max-w-2xl mx-auto leading-relaxed">
            The next evolution of AI-driven automation. Design, deploy, and dominate your workflows with unprecedented speed.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="flex items-center gap-6"
        >
          <button 
            onClick={() => onNavigate('visual-editor')}
            className="bg-white text-black px-12 py-6 rounded-full font-body font-bold text-xl hover:bg-orange-500 hover:text-white transition-all active:scale-95 shadow-2xl shadow-orange-500/20"
          >
            Enter Builder
          </button>
          <button 
            onClick={() => onNavigate('workflows')}
            className="bg-black/40 backdrop-blur-xl border border-white/10 text-white px-12 py-6 rounded-full font-body font-bold text-xl hover:bg-white/10 transition-all"
          >
            Active Flows
          </button>
        </motion.div>
      </div>

      {/* Bottom Stats Overlay */}
      <div className="absolute bottom-12 left-12 right-12 flex justify-between items-end">
        <div className="flex gap-12">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-1">Uptime</p>
            <p className="text-2xl font-heading italic text-white">99.9%</p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-1">Nodes</p>
            <p className="text-2xl font-heading italic text-white">1,284</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-1">Status</p>
          <p className="text-2xl font-heading italic text-orange-500 animate-pulse">Operational</p>
        </div>
      </div>
    </div>
  );
}
