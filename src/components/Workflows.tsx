import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Play, Pause, MoreVertical, Search } from 'lucide-react';
import { ViewState, Workflow } from '../types';

interface WorkflowsProps {
  onNavigate: (view: ViewState) => void;
}

const mockWorkflows: Workflow[] = [
  // Tasker Tasks (10)
  { id: 't1', name: 'Auto-Silence at Work', description: 'Mutes phone when connected to office Wi-Fi.', status: 'active', trigger: 'Wi-Fi Connected: Office_Guest', actions: ['Set Media Volume: 0', 'Set Ringer: Vibrate'], runs: 42, type: 'tasker' },
  { id: 't2', name: 'Night Mode Battery Save', description: 'Disables Bluetooth and lowers brightness at 11 PM.', status: 'active', trigger: 'Time: 23:00', actions: ['Bluetooth: Off', 'Brightness: 10%'], runs: 15, type: 'tasker' },
  { id: 't3', name: 'Car Mode Navigation', description: 'Opens Maps when connected to Car Bluetooth.', status: 'inactive', trigger: 'BT Connected: MyCar', actions: ['Launch App: Maps', 'Set Volume: 100%'], runs: 8, type: 'tasker' },
  { id: 't4', name: 'Shake to Flashlight', description: 'Toggles LED when phone is shaken twice.', status: 'active', trigger: 'Sensor: Shake', actions: ['Toggle LED'], runs: 124, type: 'tasker' },
  { id: 't5', name: 'Low Battery Alert', description: 'Texts partner when battery is below 5%.', status: 'active', trigger: 'Battery < 5%', actions: ['Send SMS: "Battery low, home soon"'], runs: 3, type: 'tasker' },
  { id: 't6', name: 'Auto-Rotate in YouTube', description: 'Enables auto-rotate only when YouTube is open.', status: 'active', trigger: 'App Open: YouTube', actions: ['Auto-Rotate: On'], runs: 89, type: 'tasker' },
  { id: 't7', name: 'Morning News Read', description: 'Reads top headlines aloud at 7 AM.', status: 'active', trigger: 'Time: 07:00', actions: ['Fetch RSS', 'Say: Headlines'], runs: 22, type: 'tasker' },
  { id: 't8', name: 'Wi-Fi Off when Away', description: 'Disables Wi-Fi when disconnected from home cell tower.', status: 'active', trigger: 'Cell Near: HomeTower', actions: ['Wi-Fi: Off'], runs: 56, type: 'tasker' },
  { id: 't9', name: 'Auto-Reply while Driving', description: 'Replies to SMS with "I am driving" if moving > 20km/h.', status: 'inactive', trigger: 'Speed > 20km/h', actions: ['SMS Reply: "Driving"'], runs: 0, type: 'tasker' },
  { id: 't10', name: 'Headphones Volume Limit', description: 'Caps volume at 60% when headphones are plugged in.', status: 'active', trigger: 'Headset Plugged', actions: ['Max Volume: 60%'], runs: 112, type: 'tasker' },

  // MacroDroid Macros (10)
  { id: 'm1', name: 'Flip to Mute', description: 'Mutes incoming calls when phone is face down.', status: 'active', trigger: 'Proximity: Near + Face Down', actions: ['Mute Call'], runs: 34, type: 'macrodroid' },
  { id: 'm2', name: 'Screenshot to Cloud', description: 'Uploads new screenshots to Dropbox automatically.', status: 'active', trigger: 'File Created: /Screenshots', actions: ['Upload to Dropbox'], runs: 210, type: 'macrodroid' },
  { id: 'm3', name: 'Smart Home Welcome', description: 'Turns on lights when arriving home via Geofence.', status: 'active', trigger: 'Geofence: Home Enter', actions: ['HTTP Request: Lights On'], runs: 45, type: 'macrodroid' },
  { id: 'm4', name: 'App Lock Timer', description: 'Locks Instagram after 30 mins of daily use.', status: 'active', trigger: 'App Usage: 30m', actions: ['Kill App: Instagram'], runs: 12, type: 'macrodroid' },
  { id: 'm5', name: 'Voice Command: Coffee', description: 'Triggers smart coffee machine via voice.', status: 'active', trigger: 'Voice: "Make Coffee"', actions: ['Webhook: Coffee'], runs: 67, type: 'macrodroid' },
  { id: 'm6', name: 'NFC Desk Mode', description: 'Sets desk profile when tapping NFC tag.', status: 'active', trigger: 'NFC Tag: Desk', actions: ['Set Profile: Desk'], runs: 88, type: 'macrodroid' },
  { id: 'm7', name: 'Auto-Sync on Charge', description: 'Enables cloud sync only when charging.', status: 'active', trigger: 'Power Connected', actions: ['Sync: On'], runs: 156, type: 'macrodroid' },
  { id: 'm8', name: 'Spam Call Blocker', description: 'Rejects calls from unknown numbers after 8 PM.', status: 'active', trigger: 'Call: Unknown + Time > 20:00', actions: ['Reject Call'], runs: 9, type: 'macrodroid' },
  { id: 'm9', name: 'Workout Playlist', description: 'Starts Spotify workout playlist at the gym.', status: 'active', trigger: 'Geofence: Gym Enter', actions: ['Spotify: Play Workout'], runs: 28, type: 'macrodroid' },
  { id: 'm10', name: 'Battery Full Notification', description: 'Speaks "Battery Charged" when reaching 100%.', status: 'active', trigger: 'Battery: 100%', actions: ['Say: "Full"'], runs: 44, type: 'macrodroid' },
];

export function Workflows({ onNavigate }: WorkflowsProps) {
  const [filter, setFilter] = useState<'all' | 'tasker' | 'macrodroid' | 'visual'>('all');

  const filteredWorkflows = filter === 'all' 
    ? mockWorkflows 
    : mockWorkflows.filter(w => w.type === filter);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">My Automations</h1>
          <p className="text-zinc-500 mt-1">Manage your Tasker tasks, Macros, and Visual flows.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onNavigate('visual-editor')}
            className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus size={20} />
            Visual Builder
          </button>
          <button
            onClick={() => onNavigate('editor')}
            className="bg-white border border-zinc-200 text-zinc-700 px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 hover:bg-zinc-50 transition-colors shadow-sm"
          >
            <Plus size={20} />
            Quick Task
          </button>
        </div>
      </div>

      <div className="flex gap-2 bg-white p-1 rounded-xl border border-zinc-200 w-fit">
        {(['all', 'tasker', 'macrodroid', 'visual'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              filter === f ? 'bg-zinc-900 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="divide-y divide-zinc-100">
          {filteredWorkflows.map((workflow, i) => (
            <motion.div
              key={workflow.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="p-6 hover:bg-zinc-50 transition-colors flex flex-col sm:flex-row sm:items-center gap-6"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="text-lg font-semibold text-zinc-900">{workflow.name}</h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    workflow.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-zinc-100 text-zinc-600'
                  }`}>
                    {workflow.status === 'active' ? 'Active' : 'Paused'}
                  </span>
                </div>
                <p className="text-zinc-500 text-sm mb-3">{workflow.description}</p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                  <span className="font-medium text-zinc-700">{workflow.trigger}</span>
                  <ArrowRight size={14} className="text-zinc-300" />
                  {workflow.actions.map((action, idx) => (
                    <React.Fragment key={idx}>
                      <span className="bg-zinc-100 px-2 py-1 rounded-md">{action}</span>
                      {idx < workflow.actions.length - 1 && <ArrowRight size={14} className="text-zinc-300" />}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4 sm:border-l sm:border-zinc-200 sm:pl-6">
                <div className="text-center px-4">
                  <p className="text-2xl font-bold text-zinc-900">{workflow.runs}</p>
                  <p className="text-xs text-zinc-500 uppercase tracking-wider font-medium">Runs</p>
                </div>
                <div className="flex items-center gap-2">
                  <button className={`p-2 rounded-lg border transition-colors ${
                    workflow.status === 'active' 
                      ? 'border-zinc-200 text-zinc-600 hover:bg-zinc-100' 
                      : 'border-emerald-200 text-emerald-600 bg-emerald-50 hover:bg-emerald-100'
                  }`}>
                    {workflow.status === 'active' ? <Pause size={18} /> : <Play size={18} />}
                  </button>
                  <button className="p-2 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-100 transition-colors">
                    <MoreVertical size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Re-usable arrow component for this file
function ArrowRight({ size, className }: { size: number, className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}
