import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Share2, CheckCircle2, XCircle, ExternalLink, Plus, Search, Filter, MoreVertical, Trash2, RefreshCw, AlertCircle } from 'lucide-react';

interface AppConnection {
  id: string;
  name: string;
  icon: string;
  status: 'connected' | 'disconnected' | 'error';
  lastSync?: string;
  category: 'productivity' | 'communication' | 'social' | 'development';
  description: string;
}

export function ConnectedApps() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<AppConnection['category'] | 'all'>('all');
  
  const [connections, setConnections] = useState<AppConnection[]>([
    {
      id: 'google',
      name: 'Google Workspace',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg',
      status: 'connected',
      lastSync: '2 minutes ago',
      category: 'productivity',
      description: 'Sync your Calendar, Drive, and Gmail for automated task management.'
    },
    {
      id: 'spotify',
      name: 'Spotify',
      icon: 'https://www.vectorlogo.zone/logos/spotify/spotify-icon.svg',
      status: 'connected',
      lastSync: '1 hour ago',
      category: 'social',
      description: 'Control playback and sync playlists with your daily workflows.'
    },
    {
      id: 'slack',
      name: 'Slack',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/slack/slack-original.svg',
      status: 'disconnected',
      category: 'communication',
      description: 'Send notifications and receive commands directly from your Slack channels.'
    },
    {
      id: 'github',
      name: 'GitHub',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg',
      status: 'error',
      category: 'development',
      description: 'Monitor repositories and trigger workflows on code pushes or PRs.'
    },
    {
      id: 'notion',
      name: 'Notion',
      icon: 'https://www.vectorlogo.zone/logos/notion/notion-icon.svg',
      status: 'disconnected',
      category: 'productivity',
      description: 'Sync your databases and pages for seamless knowledge management.'
    }
  ]);

  const filteredConnections = connections.filter(conn => {
    const matchesSearch = conn.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filter === 'all' || conn.category === filter;
    return matchesSearch && matchesFilter;
  });

  const toggleConnection = (id: string) => {
    setConnections(prev => prev.map(conn => {
      if (conn.id === id) {
        return {
          ...conn,
          status: conn.status === 'connected' ? 'disconnected' : 'connected',
          lastSync: conn.status === 'disconnected' ? 'Just now' : conn.lastSync
        };
      }
      return conn;
    }));
  };

  const getStatusColor = (status: AppConnection['status']) => {
    switch (status) {
      case 'connected': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'disconnected': return 'text-white/20 bg-white/5 border-white/10';
      case 'error': return 'text-rose-400 bg-rose-400/10 border-rose-400/20';
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-6xl font-heading italic text-white tracking-tight">Connected <span className="text-white/40">Apps</span></h1>
          <p className="text-white/40 text-lg font-body font-light mt-4">Manage your integrations and external data sources.</p>
        </div>
        <button className="flex items-center gap-3 px-8 py-4 bg-white text-black rounded-full font-body font-bold text-sm hover:bg-zinc-200 transition-all shadow-xl shadow-white/5">
          <Plus size={20} /> Add New Integration
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex items-center gap-6">
        <div className="flex-1 relative group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white/60 transition-colors" size={20} />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search integrations..."
            className="w-full bg-white/[0.02] border border-white/5 rounded-full px-16 py-5 text-white placeholder:text-white/20 focus:outline-none focus:border-white/20 transition-all font-body font-light"
          />
        </div>
        <div className="flex items-center gap-2 bg-white/[0.02] border border-white/5 p-2 rounded-full">
          {(['all', 'productivity', 'communication', 'social', 'development'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-6 py-3 rounded-full text-[10px] font-body font-bold uppercase tracking-widest transition-all ${
                filter === cat ? 'bg-white text-black' : 'text-white/40 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Apps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence mode="popLayout">
          {filteredConnections.map((conn) => (
            <motion.div
              layout
              key={conn.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="liquid-glass rounded-[3rem] p-10 border border-white/5 group hover:border-white/20 transition-all relative overflow-hidden"
            >
              {/* Background Glow */}
              <div className={`absolute -top-20 -right-20 w-40 h-40 blur-[80px] rounded-full transition-opacity duration-700 opacity-0 group-hover:opacity-20 ${
                conn.status === 'connected' ? 'bg-emerald-500' : conn.status === 'error' ? 'bg-rose-500' : 'bg-white'
              }`} />

              <div className="flex items-start justify-between relative z-10">
                <div className="w-20 h-20 rounded-[2rem] bg-white/5 border border-white/10 flex items-center justify-center p-4 group-hover:scale-110 transition-transform duration-500">
                  <img src={conn.icon} alt={conn.name} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                </div>
                <div className={`px-4 py-2 rounded-full border text-[10px] font-body font-bold uppercase tracking-widest flex items-center gap-2 ${getStatusColor(conn.status)}`}>
                  {conn.status === 'connected' ? <CheckCircle2 size={12} /> : conn.status === 'error' ? <AlertCircle size={12} /> : <XCircle size={12} />}
                  {conn.status}
                </div>
              </div>

              <div className="mt-8 relative z-10">
                <h3 className="text-2xl font-heading italic text-white tracking-tight">{conn.name}</h3>
                <p className="text-white/40 text-sm font-body font-light mt-3 leading-relaxed">
                  {conn.description}
                </p>
              </div>

              <div className="mt-10 pt-8 border-t border-white/5 flex items-center justify-between relative z-10">
                <div className="flex flex-col">
                  <span className="text-[10px] text-white/20 font-body font-bold uppercase tracking-widest">Last Sync</span>
                  <span className="text-xs text-white/60 font-body font-light mt-1">{conn.lastSync || 'Never'}</span>
                </div>
                <div className="flex items-center gap-3">
                  {conn.status === 'connected' && (
                    <button className="p-3 bg-white/5 border border-white/10 rounded-2xl text-white/40 hover:text-white hover:bg-white/10 transition-all">
                      <RefreshCw size={18} />
                    </button>
                  )}
                  <button 
                    onClick={() => toggleConnection(conn.id)}
                    className={`px-6 py-3 rounded-2xl text-xs font-body font-bold transition-all ${
                      conn.status === 'connected' 
                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20' 
                        : 'bg-white text-black hover:bg-zinc-200'
                    }`}
                  >
                    {conn.status === 'connected' ? 'Disconnect' : 'Connect'}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Empty State */}
      {filteredConnections.length === 0 && (
        <div className="py-32 flex flex-col items-center justify-center text-center">
          <div className="w-24 h-24 rounded-[2.5rem] bg-white/5 border border-white/10 flex items-center justify-center text-white/20 mb-8">
            <Share2 size={40} />
          </div>
          <h3 className="text-3xl font-heading italic text-white tracking-tight">No integrations found</h3>
          <p className="text-white/40 font-body font-light mt-4 max-w-md">
            We couldn't find any connected apps matching your search. Try adjusting your filters or search query.
          </p>
          <button 
            onClick={() => { setSearchQuery(''); setFilter('all'); }}
            className="mt-8 text-indigo-400 text-sm font-body font-bold hover:text-indigo-300 transition-colors"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
