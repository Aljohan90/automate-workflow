import React from 'react';
import { motion } from 'motion/react';
import { Zap, TrendingUp, Clock, ArrowRight, Sparkles, Play, Shield, Cpu, Globe } from 'lucide-react';
import { ViewState } from '../types';

interface DashboardProps {
  onNavigate: (view: ViewState) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const stats = [
    { label: 'Tasks Automated', value: '1,284', icon: Zap, color: 'text-amber-400', bg: 'bg-amber-400/10' },
    { label: 'Hours Saved', value: '42.5', icon: Clock, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { label: 'Active Workflows', value: '8', icon: TrendingUp, color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
  ];

  const aiSuggestions = [
    { title: 'Invoice Follow-up', desc: 'Automatically send reminders for unpaid invoices after 7 days.', icon: '💰' },
    { title: 'Client Onboarding', desc: 'Create a welcome folder and send an intro email when a new client is added to CRM.', icon: '👋' },
  ];

  const logos = [
    { name: 'Google', icon: Globe },
    { name: 'Stripe', icon: Shield },
    { name: 'OpenAI', icon: Cpu },
    { name: 'Slack', icon: Zap },
    { name: 'GitHub', icon: Globe },
    { name: 'Discord', icon: Zap },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-20 pb-32">
      {/* Hero Section with Video Placeholder */}
      <section className="relative rounded-[4rem] overflow-hidden group liquid-glass-strong border border-white/10">
        <div className="aspect-[21/9] bg-black flex items-center justify-center relative">
          {/* Placeholder for Video */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent z-10" />
          <img 
            src="https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=2000" 
            alt="Hero Background" 
            className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:scale-110 transition-transform duration-[2000ms]"
            referrerPolicy="no-referrer"
          />
          
          <div className="relative z-20 text-center space-y-8 px-8 max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="section-badge"
            >
              <Sparkles size={12} className="inline mr-2" />
              Next-Gen Automation
            </motion.div>
            <h1 className="text-7xl md:text-8xl lg:text-9xl font-heading italic text-white tracking-tight leading-[0.85]">
              Automate <span className="text-white/40">Everything</span>
            </h1>
            <p className="text-white/60 text-xl max-w-2xl mx-auto font-body font-light leading-relaxed">
              The world's first AI-native automation platform for Android and Cloud.
            </p>
            <div className="flex items-center justify-center gap-6 pt-6">
              <button 
                onClick={() => onNavigate('visual-editor')}
                className="bg-white text-black px-10 py-5 rounded-full font-body font-bold text-lg hover:bg-zinc-200 transition-all active:scale-95 shadow-[0_0_40px_rgba(255,255,255,0.1)]"
              >
                Start Building
              </button>
              <button className="liquid-glass border border-white/10 text-white px-10 py-5 rounded-full font-body font-bold text-lg hover:bg-white/10 transition-all flex items-center gap-3">
                <Play size={20} fill="currentColor" />
                Watch Demo
              </button>
            </div>
          </div>
        </div>

        {/* Animated Logo Cloud Section */}
        <div className="bg-white/[0.02] border-t border-white/5 py-10 overflow-hidden">
          <div className="flex items-center gap-16 animate-marquee whitespace-nowrap opacity-30">
            {[...logos, ...logos].map((logo, i) => (
              <div key={i} className="flex items-center gap-4 text-white hover:opacity-100 transition-opacity cursor-default">
                <logo.icon size={28} />
                <span className="font-heading italic text-2xl tracking-tight">{logo.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="liquid-glass p-10 rounded-[3rem] flex flex-col gap-6 group hover:bg-white/[0.05] transition-all border border-white/5"
          >
            <div className={`w-16 h-16 rounded-2xl ${stat.bg} flex items-center justify-center group-hover:scale-110 transition-transform border border-white/10`}>
              <stat.icon size={32} className={stat.color} />
            </div>
            <div>
              <p className="text-white/40 text-xs font-body font-bold uppercase tracking-[0.2em] mb-2">{stat.label}</p>
              <p className="text-5xl font-heading italic text-white tracking-tight">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="liquid-glass-strong rounded-[4rem] p-12 text-white border border-white/10 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-16 opacity-5 group-hover:rotate-12 transition-transform duration-1000">
            <Sparkles size={200} />
          </div>
          <div className="relative z-10">
            <div className="section-badge">
              <Sparkles size={12} className="inline mr-2" />
              AI Assistant
            </div>
            <h2 className="text-5xl md:text-6xl font-heading italic mb-6 tracking-tight leading-[0.9]">Create a workflow with AI</h2>
            <p className="text-white/60 mb-12 max-w-md text-xl font-body font-light leading-relaxed">
              Just describe what you want to automate in plain English, and our AI will build the workflow for you in seconds.
            </p>
            <button
              onClick={() => onNavigate('editor')}
              className="bg-white text-black px-10 py-5 rounded-full font-body font-bold flex items-center gap-3 hover:bg-zinc-100 transition-all shadow-xl active:scale-95"
            >
              Try it now <ArrowRight size={20} />
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="liquid-glass rounded-[4rem] p-12 border border-white/5"
        >
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-3xl font-heading italic text-white tracking-tight">AI Suggestions</h2>
            <button onClick={() => onNavigate('templates')} className="text-white/40 text-xs font-body font-bold hover:text-white transition-colors uppercase tracking-[0.2em]">
              View all
            </button>
          </div>
          <div className="space-y-6">
            {aiSuggestions.map((suggestion, i) => (
              <div key={i} className="flex items-center gap-8 p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] hover:border-white/10 transition-all cursor-pointer group">
                <div className="text-4xl bg-white/[0.05] w-20 h-20 rounded-3xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform border border-white/5">
                  {suggestion.icon}
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-heading italic text-white group-hover:text-white/80 transition-colors">{suggestion.title}</h3>
                  <p className="text-sm text-white/40 mt-2 font-body font-light leading-relaxed">{suggestion.desc}</p>
                </div>
                <div className="text-white/20 group-hover:text-white transition-colors">
                  <ArrowRight size={28} />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
      
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          display: flex;
          animation: marquee 30s linear infinite;
          width: max-content;
        }
      `}</style>
    </div>
  );
}
