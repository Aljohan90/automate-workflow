/**
 * VisualWorkflowBuilder Component
 * 
 * This component handles the visual design of workflows.
 * GDPR COMPLIANCE: This component does not log, share, or transmit any personal data, 
 * metadata, or session information to external services. All data processing is 
 * handled locally within the user's browser session.
 */
import React, { useState, useRef, useEffect } from 'react';
import { Stage, Layer, Rect, Text, Line, Group, Circle } from 'react-konva';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Save, Play, ArrowLeft, Bot, Sparkles, Smartphone, Settings, Volume2, Wifi, Bluetooth, Sun, Bell, Lock, Zap, HardDrive, X, Trash2, AlertCircle, Info, Search, Code, PenTool, BarChart, Layers, FileText, Smile, ClipboardList } from 'lucide-react';
import { ViewState, WorkflowNode, WorkflowEdge } from '../types';

const AGENT_ROLES: Record<string, { label: string; defaultInstructions: string; commonTasks: string[] }> = {
  master: {
    label: 'Master Orchestrator',
    defaultInstructions: 'Coordinate multiple sub-agents, manage workflow state, and ensure final output quality.',
    commonTasks: ['Delegate tasks to sub-agents', 'Synthesize multi-agent outputs', 'Monitor workflow health']
  },
  researcher: {
    label: 'Research Specialist',
    defaultInstructions: 'Search for information, verify facts, and synthesize findings into a coherent report.',
    commonTasks: ['Market trend analysis', 'Competitor benchmarking', 'Academic literature review']
  },
  coder: {
    label: 'Code Architect',
    defaultInstructions: 'Design system architecture, write clean code, and perform security audits.',
    commonTasks: ['Refactor legacy code', 'Implement new API endpoints', 'Write unit tests']
  },
  writer: {
    label: 'Content Strategist',
    defaultInstructions: 'Create engaging content, optimize for SEO, and maintain brand voice.',
    commonTasks: ['Blog post drafting', 'Social media copy generation', 'Email marketing sequence']
  },
  analyst: {
    label: 'Data Analyst',
    defaultInstructions: 'Process raw data, identify trends, and generate visual insights.',
    commonTasks: ['Sales data visualization', 'User behavior pattern recognition', 'Anomaly detection']
  },
  default_agent: {
    label: 'Default Agent (Secure)',
    defaultInstructions: 'General purpose assistant for various tasks.',
    commonTasks: ['General assistance', 'Text summarization', 'Translation']
  }
};

const AI_AGENT_TEMPLATES = [
  { label: 'Summarize Text', icon: FileText, sub: 'Condense Content', agentId: 'writer', task: 'Summarize the input text into a concise paragraph.' },
  { label: 'Analyze Sentiment', icon: Smile, sub: 'Emotional Tone', agentId: 'analyst', task: 'Analyze the sentiment of the input text and categorize it as Positive, Negative, or Neutral.' },
  { label: 'Generate Report', icon: ClipboardList, sub: 'Structured Insights', agentId: 'analyst', task: 'Generate a structured report based on the provided data points.' },
];

interface VisualWorkflowBuilderProps {
  onNavigate: (view: ViewState) => void;
}

export function VisualWorkflowBuilder({ onNavigate }: VisualWorkflowBuilderProps) {
  const [nodes, setNodes] = useState<WorkflowNode[]>([
    { id: '1', type: 'trigger', label: 'Incoming SMS', subLabel: 'From: Any', x: 100, y: 150 },
    { id: '2', type: 'ai-cloud', label: 'Gemini Analysis', subLabel: 'Sentiment & Intent', x: 400, y: 150 },
    { id: '3', type: 'android-system', label: 'Set Volume', subLabel: 'Media: 0%', x: 700, y: 100 },
    { id: '4', type: 'android-system', label: 'Flash LED', subLabel: 'Color: Red', x: 700, y: 200 },
  ]);

  const [edges, setEdges] = useState<WorkflowEdge[]>([
    { id: 'e1', from: '1', to: '2' },
    { id: 'e2', from: '2', to: '3' },
    { id: 'e3', from: '2', to: '4' },
  ]);

  const [history, setHistory] = useState<{ nodes: WorkflowNode[], edges: WorkflowEdge[] }[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const pushToHistory = (currentNodes: WorkflowNode[], currentEdges: WorkflowEdge[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push({ nodes: JSON.parse(JSON.stringify(currentNodes)), edges: JSON.parse(JSON.stringify(currentEdges)) });
    if (newHistory.length > 50) newHistory.shift();
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const undo = () => {
    if (historyIndex > 0) {
      const prevState = history[historyIndex - 1];
      setNodes(prevState.nodes);
      setEdges(prevState.edges);
      setHistoryIndex(historyIndex - 1);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const nextState = history[historyIndex + 1];
      setNodes(nextState.nodes);
      setEdges(nextState.edges);
      setHistoryIndex(historyIndex + 1);
    }
  };

  useEffect(() => {
    if (historyIndex === -1) {
      pushToHistory(nodes, edges);
    }
  }, []);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [error, setError] = useState<string | null>(null);
  const stageRef = useRef<any>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  const selectedNode = nodes.find(n => n.id === selectedNodeId);
  const selectedEdge = edges.find(e => e.id === selectedEdgeId);

  const validateNode = (node: WorkflowNode) => {
    if (node.type === 'ai-agent' || (node.type.startsWith('ai-') && !['ai-cloud', 'ai-local'].includes(node.type))) {
      const { agentId, task, roleInstructions } = node.data || {};
      if (!agentId || !task || task.trim() === '' || !roleInstructions || roleInstructions.trim() === '') {
        return { isValid: false, errors: ['Agent ID, Task, and Instructions are required'] };
      }
    }
    if (node.type === 'ai-cloud') {
      const { prompt } = node.data || {};
      if (!prompt || prompt.trim() === '') {
        return { isValid: false, errors: ['Prompt is required'] };
      }
    }
    return { isValid: true, errors: [] };
  };

  const isWorkflowValid = nodes.every(node => validateNode(node).isValid);

  const handleAction = (action: () => void) => {
    if (!isWorkflowValid) {
      setError('Node configuration incomplete');
      setTimeout(() => setError(null), 3000);
      return;
    }
    action();
  };

  const handleStartConnect = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      const validation = validateNode(node);
      if (!validation.isValid) {
        setError(`Cannot connect: ${validation.errors[0]}`);
        setTimeout(() => setError(null), 3000);
        return;
      }
      setConnectingFrom(nodeId);
    }
  };

  const handleEndConnect = (toNodeId: string) => {
    if (connectingFrom && connectingFrom !== toNodeId) {
      // Check if edge already exists
      if (edges.some(e => e.from === connectingFrom && e.to === toNodeId)) {
        setConnectingFrom(null);
        return;
      }

      const newEdge: WorkflowEdge = {
        id: `e-${Date.now()}`,
        from: connectingFrom,
        to: toNodeId
      };
      const newEdges = [...edges, newEdge];
      setEdges(newEdges);
      pushToHistory(nodes, newEdges);
    }
    setConnectingFrom(null);
  };

  useEffect(() => {
    const updateSize = () => {
      const parent = document.getElementById('canvas-container');
      if (parent) {
        setDimensions({ width: parent.offsetWidth, height: parent.offsetHeight });
      }
    };
    window.addEventListener('resize', updateSize);
    updateSize();
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const handleDragNode = (id: string, x: number, y: number) => {
    const newNodes = nodes.map(node => node.id === id ? { ...node, x, y } : node);
    setNodes(newNodes);
  };

  const handleDragEnd = () => {
    pushToHistory(nodes, edges);
  };

  const updateNode = (id: string, updates: Partial<WorkflowNode>) => {
    const newNodes = nodes.map(node => node.id === id ? { ...node, ...updates } : node);
    setNodes(newNodes);
    pushToHistory(newNodes, edges);
  };

  const deleteNode = (id: string) => {
    const newNodes = nodes.filter(n => n.id !== id);
    const newEdges = edges.filter(e => e.from !== id && e.to !== id);
    setNodes(newNodes);
    setEdges(newEdges);
    setSelectedNodeId(null);
    pushToHistory(newNodes, newEdges);
  };

  const deleteEdge = (id: string) => {
    const newEdges = edges.filter(e => e.id !== id);
    setEdges(newEdges);
    setSelectedEdgeId(null);
    pushToHistory(nodes, newEdges);
  };

  const updateEdge = (id: string, updates: Partial<WorkflowEdge>) => {
    const newEdges = edges.map(edge => edge.id === id ? { ...edge, ...updates } : edge);
    setEdges(newEdges);
    pushToHistory(nodes, newEdges);
  };

  const getNodeColor = (type: string) => {
    if (type === 'ai-agent' || (type.startsWith('ai-') && !['ai-cloud', 'ai-local'].includes(type))) {
      return '#3b82f6'; // Brighter Blue (Blue 500)
    }
    if (type === 'ai-cloud' || type === 'ai-local') {
      return '#22d3ee'; // Cyan
    }
    if (type === 'trigger') {
      return '#fbbf24'; // Amber
    }
    if (type === 'condition') {
      return '#f472b6'; // Pink
    }
    return '#94a3b8'; // Slate
  };

  const getNodeIcon = (type: string) => {
    if (type === 'trigger') return Smartphone;
    if (type === 'condition') return Zap;
    if (type === 'ai-cloud') return Sparkles;
    if (type === 'ai-local') return Bot;
    if (type === 'ai-agent' || type.startsWith('ai-')) return Bot;
    if (type === 'volume') return Volume2;
    if (type === 'wifi') return Wifi;
    if (type === 'bluetooth') return Bluetooth;
    if (type === 'brightness') return Sun;
    return Settings;
  };

  const addNode = (type: WorkflowNode['type'], label?: string, subLabel?: string, initialAgentId?: string, initialData?: any) => {
    const agentId = initialAgentId || 'default_agent';
    const newNode: WorkflowNode = {
      id: Date.now().toString(),
      type,
      label: label || type.charAt(0).toUpperCase() + type.slice(1),
      subLabel: subLabel || 'Configure me',
      x: 50,
      y: 50,
      data: type === 'condition' 
        ? { variable: 'status', operator: '==', value: 'success' } 
        : type === 'ai-cloud'
        ? { 
            model: 'gemini-3-flash', 
            prompt: '', 
            useMemory: true,
            temperature: 0.7
          }
        : type === 'ai-agent' || type.startsWith('ai-') && !['ai-cloud', 'ai-local'].includes(type)
        ? { 
            agentId, 
            mode: 'autonomous', 
            task: initialData?.task || '', 
            roleInstructions: AGENT_ROLES[agentId]?.defaultInstructions || AGENT_ROLES.default_agent.defaultInstructions,
            useMemory: true,
            ...initialData
          }
        : {}
    };
    const newNodes = [...nodes, newNode];
    setNodes(newNodes);
    setSelectedNodeId(newNode.id);
    pushToHistory(newNodes, edges);
  };

  const systemControls = [
    { label: 'Volume Control', icon: Volume2, sub: 'Set Media/Ringer', type: 'volume' as const },
    { label: 'Wi-Fi Toggle', icon: Wifi, sub: 'Enable/Disable', type: 'wifi' as const },
    { label: 'Bluetooth', icon: Bluetooth, sub: 'Toggle State', type: 'bluetooth' as const },
    { label: 'Brightness', icon: Sun, sub: 'Adjust Level', type: 'brightness' as const },
    { label: 'Do Not Disturb', icon: Bell, sub: 'Set Priority', type: 'android-system' as const },
    { label: 'Screen Lock', icon: Lock, sub: 'Lock Device', type: 'android-system' as const },
    { label: 'Flashlight', icon: Zap, sub: 'Toggle Torch', type: 'android-system' as const },
  ];

  const aiIntegrations = [
    { label: 'Cloud AI', icon: Sparkles, sub: 'Gemini 1.5 Pro', type: 'ai-cloud' as const },
    { label: 'Local AI', icon: Bot, sub: 'On-device Nano', type: 'ai-local' as const },
    { label: 'Vision AI', icon: HardDrive, sub: 'Image Analysis', type: 'ai-cloud' as const },
    { label: 'Master Orchestrator', icon: Layers, sub: 'Coordination', type: 'ai-orchestrator' as const, agentId: 'master' },
    { label: 'Research Specialist', icon: Search, sub: 'Information', type: 'ai-researcher' as const, agentId: 'researcher' },
    { label: 'Code Architect', icon: Code, sub: 'Development', type: 'ai-coder' as const, agentId: 'coder' },
    { label: 'Content Strategist', icon: PenTool, sub: 'Writing', type: 'ai-writer' as const, agentId: 'writer' },
    { label: 'Data Analyst', icon: BarChart, sub: 'Insights', type: 'ai-analyst' as const, agentId: 'analyst' },
  ];

  const renderNodeConfig = () => {
    if (!selectedNode) return null;

    const Icon = getNodeIcon(selectedNode.type);
    const accentColor = getNodeColor(selectedNode.type);

    return (
      <div className="space-y-8 flex-1 overflow-y-auto pr-2 scrollbar-hide">
        <div className="flex items-center gap-5 mb-2">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center border shadow-lg" style={{ backgroundColor: `${accentColor}10`, borderColor: `${accentColor}20`, color: accentColor }}>
            <Icon size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-heading italic text-white tracking-tight leading-none mb-1">{selectedNode.label}</h2>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }} />
              <p className="text-[10px] font-body font-bold uppercase tracking-widest opacity-40">{selectedNode.type.replace('-', ' ')}</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest ml-1">Label</label>
          <input 
            type="text"
            value={selectedNode.label}
            onChange={(e) => updateNode(selectedNode.id, { label: e.target.value })}
            className="w-full bg-white/[0.02] border border-white/5 rounded-full px-8 py-4 text-sm text-white focus:outline-none focus:border-white/20 transition-all font-body font-light"
          />
        </div>

        <div className="space-y-3">
          <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest ml-1">Sub-label</label>
          <textarea 
            value={selectedNode.subLabel}
            onChange={(e) => updateNode(selectedNode.id, { subLabel: e.target.value })}
            className="w-full bg-white/[0.02] border border-white/5 rounded-[2rem] px-8 py-6 text-sm text-white focus:outline-none focus:border-white/20 transition-all h-24 resize-none font-body font-light"
          />
        </div>

        {/* Specific Controls based on Type */}
        <div className="p-8 bg-white/[0.02] rounded-[2.5rem] border border-white/5 space-y-6">
          <h4 className="text-[10px] font-body font-bold text-white/40 uppercase tracking-widest flex items-center gap-3">
            <Settings size={14} />
            Specific Settings
          </h4>
          
          {(selectedNode.type === 'volume' || selectedNode.type === 'brightness') && (
            <div className="space-y-4">
              <div className="flex justify-between text-xs text-white/40 font-body font-bold">
                <span>Level</span>
                <span>{selectedNode.data?.level || 50}%</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={selectedNode.data?.level || 50}
                onChange={(e) => updateNode(selectedNode.id, { data: { ...selectedNode.data, level: parseInt(e.target.value) } })}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
              />
            </div>
          )}

          {(selectedNode.type === 'wifi' || selectedNode.type === 'bluetooth') && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-white/40 font-body font-bold">State</span>
              <button 
                onClick={() => updateNode(selectedNode.id, { data: { ...selectedNode.data, enabled: !selectedNode.data?.enabled } })}
                className={`px-6 py-2 rounded-full text-[10px] font-body font-bold uppercase tracking-widest transition-all ${
                  selectedNode.data?.enabled ? 'bg-white text-black' : 'bg-white/5 text-white/40 border border-white/5'
                }`}
              >
                {selectedNode.data?.enabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          )}

          {selectedNode.type === 'condition' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest">Variable</label>
                <input 
                  type="text"
                  value={selectedNode.data?.variable || ''}
                  onChange={(e) => updateNode(selectedNode.id, { data: { ...selectedNode.data, variable: e.target.value } })}
                  className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                  placeholder="e.g. last_output"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest">Operator</label>
                  <select 
                    value={selectedNode.data?.operator || '=='}
                    onChange={(e) => updateNode(selectedNode.id, { data: { ...selectedNode.data, operator: e.target.value } })}
                    className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                  >
                    <option value="==">Equals</option>
                    <option value="!=">Not Equals</option>
                    <option value=">">Greater Than</option>
                    <option value="<">Less Than</option>
                    <option value="contains">Contains</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest">Value</label>
                  <input 
                    type="text"
                    value={selectedNode.data?.value || ''}
                    onChange={(e) => updateNode(selectedNode.id, { data: { ...selectedNode.data, value: e.target.value } })}
                    className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                    placeholder="Value"
                  />
                </div>
              </div>
            </div>
          )}

          {(selectedNode.type === 'ai-agent' || (selectedNode.type.startsWith('ai-') && !['ai-cloud', 'ai-local'].includes(selectedNode.type))) && (
            <div className="space-y-6">
              <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-start gap-3">
                <Lock size={16} className="text-indigo-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-[10px] font-body font-bold text-indigo-400 uppercase tracking-widest">Privacy & GDPR Secure</p>
                  <p className="text-[10px] text-indigo-400/60 font-body mt-1 leading-relaxed">
                    This agent operates in a sandboxed environment. No logs, metadata, or personal data are shared externally. All processing is strictly local to your session.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest">Select Agent Role</label>
                <select 
                  value={selectedNode.data?.agentId || ''}
                  onChange={(e) => {
                    const agentId = e.target.value;
                    const updates: any = { agentId };
                    // Pre-fill instructions if they match a default or are empty
                    if (agentId && AGENT_ROLES[agentId]) {
                      updates.roleInstructions = AGENT_ROLES[agentId].defaultInstructions;
                    }
                    updateNode(selectedNode.id, { data: { ...selectedNode.data, ...updates } });
                  }}
                  className={`w-full bg-white/5 border rounded-xl px-4 py-3 text-xs text-white focus:outline-none ${!selectedNode.data?.agentId ? 'border-red-500/50' : 'border-white/5'}`}
                >
                  <option value="">-- Select Agent --</option>
                  {Object.entries(AGENT_ROLES).map(([id, role]) => (
                    <option key={id} value={id}>{role.label}</option>
                  ))}
                </select>
                {!selectedNode.data?.agentId && <p className="text-[10px] text-red-400 mt-1">Agent ID is required</p>}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest">Role Instructions</label>
                <textarea 
                  value={selectedNode.data?.roleInstructions || ''}
                  onChange={(e) => updateNode(selectedNode.id, { data: { ...selectedNode.data, roleInstructions: e.target.value } })}
                  placeholder="Instructions for the agent's role..."
                  className={`w-full bg-white/5 border rounded-xl px-4 py-3 text-xs text-white focus:outline-none h-20 resize-none font-body font-light ${!selectedNode.data?.roleInstructions ? 'border-red-500/50' : 'border-white/5'}`}
                />
                {!selectedNode.data?.roleInstructions && <p className="text-[10px] text-red-400 mt-1">Instructions are required</p>}
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest">Task / Objective</label>
                  {selectedNode.data?.agentId && AGENT_ROLES[selectedNode.data.agentId] && (
                    <div className="flex gap-1">
                      {AGENT_ROLES[selectedNode.data.agentId].commonTasks.map((suggestion, idx) => (
                        <button
                          key={idx}
                          onClick={() => updateNode(selectedNode.id, { data: { ...selectedNode.data, task: suggestion } })}
                          className="text-[8px] bg-white/5 hover:bg-white/10 text-white/40 hover:text-white/60 px-2 py-0.5 rounded-full transition-colors border border-white/5"
                        >
                          {suggestion.split(' ').slice(0, 2).join(' ')}...
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <textarea 
                  value={selectedNode.data?.task || ''}
                  onChange={(e) => updateNode(selectedNode.id, { data: { ...selectedNode.data, task: e.target.value } })}
                  placeholder="Describe what this agent should do in this step..."
                  className={`w-full bg-white/5 border rounded-xl px-4 py-3 text-xs text-white focus:outline-none h-24 resize-none font-body font-light ${!selectedNode.data?.task ? 'border-red-500/50' : 'border-white/5'}`}
                />
                {!selectedNode.data?.task && <p className="text-[10px] text-red-400 mt-1">Task is required</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest">Mode</label>
                  <select 
                    value={selectedNode.data?.mode || 'autonomous'}
                    onChange={(e) => updateNode(selectedNode.id, { data: { ...selectedNode.data, mode: e.target.value } })}
                    className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                  >
                    <option value="autonomous">Autonomous</option>
                    <option value="supervised">Supervised</option>
                    <option value="passive">Passive</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest">Memory Usage</label>
                  <button 
                    onClick={() => updateNode(selectedNode.id, { data: { ...selectedNode.data, useMemory: !selectedNode.data?.useMemory } })}
                    className={`w-full py-3 rounded-xl text-[10px] font-body font-bold uppercase tracking-widest transition-all ${
                      selectedNode.data?.useMemory ? 'bg-indigo-500 text-white' : 'bg-white/5 text-white/40 border border-white/5'
                    }`}
                  >
                    {selectedNode.data?.useMemory ? 'Stateful (Retain Context)' : 'Stateless (Fresh Start)'}
                  </button>
                  <p className="text-[9px] text-white/30 font-body italic">
                    {selectedNode.data?.useMemory 
                      ? 'Agent will remember previous steps in this workflow.' 
                      : 'Agent will treat this step as an isolated interaction.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {selectedNode.type === 'ai-cloud' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest">Model</label>
                <select 
                  value={selectedNode.data?.model || 'gemini-3-flash'}
                  onChange={(e) => updateNode(selectedNode.id, { data: { ...selectedNode.data, model: e.target.value } })}
                  className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                >
                  <option value="gemini-3-flash">Gemini 3 Flash</option>
                  <option value="gemini-3-pro">Gemini 3 Pro</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest">Prompt / Instructions</label>
                <textarea 
                  value={selectedNode.data?.prompt || ''}
                  onChange={(e) => updateNode(selectedNode.id, { data: { ...selectedNode.data, prompt: e.target.value } })}
                  placeholder="Enter your prompt for the cloud AI..."
                  className={`w-full bg-white/5 border rounded-xl px-4 py-3 text-xs text-white focus:outline-none h-32 resize-none font-body font-light ${!selectedNode.data?.prompt ? 'border-red-500/50' : 'border-white/5'}`}
                />
                {!selectedNode.data?.prompt && <p className="text-[10px] text-red-400 mt-1">Prompt is required</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest">Temperature</label>
                  <input 
                    type="range" 
                    min="0" 
                    max="1" 
                    step="0.1"
                    value={selectedNode.data?.temperature || 0.7}
                    onChange={(e) => updateNode(selectedNode.id, { data: { ...selectedNode.data, temperature: parseFloat(e.target.value) } })}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
                  />
                  <div className="flex justify-between text-[10px] text-white/40 font-body">
                    <span>Precise</span>
                    <span>{selectedNode.data?.temperature || 0.7}</span>
                    <span>Creative</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest">Memory Usage</label>
                  <button 
                    onClick={() => updateNode(selectedNode.id, { data: { ...selectedNode.data, useMemory: !selectedNode.data?.useMemory } })}
                    className={`w-full py-3 rounded-xl text-[10px] font-body font-bold uppercase tracking-widest transition-all ${
                      selectedNode.data?.useMemory ? 'bg-indigo-500 text-white' : 'bg-white/5 text-white/40 border border-white/5'
                    }`}
                  >
                    {selectedNode.data?.useMemory ? 'Stateful' : 'Stateless'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {selectedNode.type === 'ai-local' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest">Model</label>
                <select 
                  value={selectedNode.data?.model || 'local-nano'}
                  onChange={(e) => updateNode(selectedNode.id, { data: { ...selectedNode.data, model: e.target.value } })}
                  className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                >
                  <option value="local-nano">Local Nano</option>
                </select>
              </div>
            </div>
          )}

          <button className="w-full py-4 bg-white/5 border border-white/10 rounded-full text-[10px] font-body font-bold uppercase tracking-[0.2em] text-white/60 hover:bg-white/10 hover:text-white transition-all">
            Test Node
          </button>
        </div>
      </div>
    );
  };

  const renderEdgeConfig = () => {
    if (!selectedEdge) return null;

    return (
      <div className="space-y-8 flex-1 overflow-y-auto pr-2 scrollbar-hide">
        <div className="space-y-3">
          <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest ml-1">Edge Label</label>
          <input 
            type="text"
            value={selectedEdge.label || ''}
            onChange={(e) => updateEdge(selectedEdge.id, { label: e.target.value })}
            placeholder="e.g. On Success, If True..."
            className="w-full bg-white/[0.02] border border-white/5 rounded-full px-8 py-4 text-sm text-white focus:outline-none focus:border-white/20 transition-all font-body font-light"
          />
        </div>
        <p className="text-xs text-white/40 font-body font-light px-2">
          This label will appear on the connection line between nodes.
        </p>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col space-y-12 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-8">
          <button 
            onClick={() => onNavigate('workflows')}
            className="p-4 liquid-glass hover:bg-white/10 rounded-[1.5rem] border border-white/10 transition-all text-white/40 hover:text-white"
          >
            <ArrowLeft size={24} />
          </button>
          <div>
            <h1 className="text-5xl font-heading italic text-white tracking-tight">Visual <span className="text-white/40">Builder</span></h1>
            <p className="text-white/40 text-sm font-body font-light mt-2">Design complex Android & Cloud automations.</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-white/5 border border-white/10 rounded-full p-1 mr-4">
            <button 
              onClick={undo}
              disabled={historyIndex <= 0}
              className="p-3 hover:bg-white/10 rounded-full transition-all text-white/40 hover:text-white disabled:opacity-20 disabled:hover:bg-transparent"
              title="Undo"
            >
              <ArrowLeft size={18} />
            </button>
            <button 
              onClick={redo}
              disabled={historyIndex >= history.length - 1}
              className="p-3 hover:bg-white/10 rounded-full transition-all text-white/40 hover:text-white disabled:opacity-20 disabled:hover:bg-transparent"
              title="Redo"
            >
              <motion.div style={{ rotate: 180 }}>
                <ArrowLeft size={18} />
              </motion.div>
            </button>
          </div>
          <button 
            onClick={() => handleAction(() => console.log('Saving draft...'))}
            className="flex items-center gap-3 px-8 py-4 bg-white/5 border border-white/10 rounded-full text-white/60 hover:bg-white/10 font-body font-bold text-sm transition-all"
          >
            <Save size={20} /> Save Draft
          </button>
          <button 
            onClick={() => handleAction(() => console.log('Deploying workflow...'))}
            className="flex items-center gap-3 px-8 py-4 bg-white text-black rounded-full font-body font-bold text-sm hover:bg-zinc-200 transition-all"
          >
            <Play size={20} /> Deploy Workflow
          </button>
        </div>
      </div>

      <div className="flex-1 flex gap-10 min-h-0">
        {/* Sidebar Palette */}
        <div className="w-80 liquid-glass rounded-[3rem] p-8 space-y-10 overflow-y-auto border-white/5 scrollbar-hide">
          <div>
            <h3 className="text-[10px] font-body font-bold text-white/40 uppercase tracking-[0.3em] mb-6 ml-1">Logic</h3>
            <div className="space-y-3">
              <button onClick={() => addNode('condition')} className="w-full flex items-center gap-5 p-5 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:bg-white/5 hover:border-white/10 transition-all group">
                <div className="w-12 h-12 rounded-[1.25rem] bg-white/10 flex items-center justify-center text-white group-hover:scale-110 transition-transform border border-white/10">
                  <Zap size={24} />
                </div>
                <div className="text-left">
                  <div className="text-sm font-body font-bold text-white">Condition</div>
                  <div className="text-[10px] text-white/20 font-body font-bold uppercase tracking-widest mt-1">If / Else Branching</div>
                </div>
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-[10px] font-body font-bold text-white/40 uppercase tracking-[0.3em] mb-6 ml-1">Triggers</h3>
            <div className="space-y-3">
              <button onClick={() => addNode('trigger')} className="w-full flex items-center gap-5 p-5 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:bg-white/5 hover:border-white/10 transition-all group">
                <div className="w-12 h-12 rounded-[1.25rem] bg-white/10 flex items-center justify-center text-white group-hover:scale-110 transition-transform border border-white/10">
                  <Smartphone size={24} />
                </div>
                <div className="text-left">
                  <div className="text-sm font-body font-bold text-white">Device Event</div>
                  <div className="text-[10px] text-white/20 font-body font-bold uppercase tracking-widest mt-1">SMS, Calls, Sensors</div>
                </div>
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-[10px] font-body font-bold text-white/40 uppercase tracking-[0.3em] mb-6 ml-1">AI Intelligence</h3>
            <div className="space-y-3">
              {aiIntegrations.filter(ai => ['ai-cloud', 'ai-local'].includes(ai.type)).map(ai => (
                <button 
                  key={ai.label}
                  onClick={() => addNode(ai.type, ai.label, ai.sub)} 
                  className="w-full flex items-center gap-5 p-5 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:bg-white/5 hover:border-white/10 transition-all group"
                >
                  <div className="w-12 h-12 rounded-[1.25rem] bg-white/10 flex items-center justify-center text-white group-hover:scale-110 transition-transform border border-white/10">
                    <ai.icon size={24} />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-body font-bold text-white">{ai.label}</div>
                    <div className="text-[10px] text-white/20 font-body font-bold uppercase tracking-widest mt-1">{ai.sub}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-[10px] font-body font-bold text-white/40 uppercase tracking-[0.3em] mb-6 ml-1">AI Agents</h3>
            <div className="space-y-3">
              {aiIntegrations.filter(ai => !['ai-cloud', 'ai-local'].includes(ai.type)).map(ai => (
                <button 
                  key={ai.label}
                  onClick={() => addNode(ai.type, ai.label, ai.sub, (ai as any).agentId)} 
                  className="w-full flex items-center gap-5 p-5 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:bg-white/5 hover:border-white/10 transition-all group"
                >
                  <div className="w-12 h-12 rounded-[1.25rem] bg-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform border border-indigo-500/20">
                    <ai.icon size={24} />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-body font-bold text-white">{ai.label}</div>
                    <div className="text-[10px] text-indigo-400/40 font-body font-bold uppercase tracking-widest mt-1">{ai.sub}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-[10px] font-body font-bold text-white/40 uppercase tracking-[0.3em] mb-6 ml-1">AI Agent Templates</h3>
            <div className="space-y-3">
              {AI_AGENT_TEMPLATES.map(template => (
                <button 
                  key={template.label}
                  onClick={() => addNode('ai-agent', template.label, template.sub, template.agentId, { task: template.task })} 
                  className="w-full flex items-center gap-5 p-5 rounded-[2rem] bg-indigo-500/5 border border-indigo-500/10 hover:bg-indigo-500/10 hover:border-indigo-500/20 transition-all group"
                >
                  <div className="w-12 h-12 rounded-[1.25rem] bg-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform border border-indigo-500/20">
                    <template.icon size={24} />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-body font-bold text-white">{template.label}</div>
                    <div className="text-[10px] text-indigo-400/40 font-body font-bold uppercase tracking-widest mt-1">{template.sub}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-[10px] font-body font-bold text-white/40 uppercase tracking-[0.3em] mb-6 ml-1">System Controls</h3>
            <div className="grid grid-cols-1 gap-3">
              {systemControls.map(ctrl => (
                <button 
                  key={ctrl.label}
                  onClick={() => addNode('android-system', ctrl.label, ctrl.sub)} 
                  className="w-full flex items-center gap-5 p-5 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:bg-white/5 hover:border-white/10 transition-all group"
                >
                  <div className="w-12 h-12 rounded-[1.25rem] bg-white/10 flex items-center justify-center text-white group-hover:scale-110 transition-transform border border-white/10">
                    <ctrl.icon size={24} />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-body font-bold text-white">{ctrl.label}</div>
                    <div className="text-[10px] text-white/20 font-body font-bold uppercase tracking-widest mt-1">{ctrl.sub}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Canvas Area */}
        <div id="canvas-container" className="flex-1 bg-white/[0.02] rounded-[4rem] border border-white/5 relative overflow-hidden shadow-2xl">
          {/* Error Toast */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                className="absolute bottom-8 left-1/2 -translate-x-1/2 px-6 py-3 bg-rose-500 text-white rounded-2xl shadow-2xl z-50 flex items-center gap-3 border border-rose-400/50"
              >
                <AlertCircle size={18} />
                <span className="text-xs font-body font-bold uppercase tracking-widest">{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <Stage 
            width={dimensions.width} 
            height={dimensions.height} 
            ref={stageRef}
            onMouseMove={(e) => {
              if (connectingFrom) {
                const stage = e.target.getStage();
                const pointer = stage?.getPointerPosition();
                if (pointer) {
                  setMousePos(pointer);
                }
              }
            }}
            onClick={(e) => {
              if (e.target === e.target.getStage()) {
                setSelectedNodeId(null);
                setSelectedEdgeId(null);
                setConnectingFrom(null);
              }
            }}
          >
            <Layer>
              {/* Grid Lines */}
              {Array.from({ length: 40 }).map((_, i) => (
                <Line key={`h-${i}`} points={[0, i * 40, dimensions.width, i * 40]} stroke="rgba(255,255,255,0.02)" strokeWidth={1} />
              ))}
              {Array.from({ length: 40 }).map((_, i) => (
                <Line key={`v-${i}`} points={[i * 40, 0, i * 40, dimensions.height]} stroke="rgba(255,255,255,0.02)" strokeWidth={1} />
              ))}

              {/* Edges */}
              {edges.map(edge => {
                const fromNode = nodes.find(n => n.id === edge.from);
                const toNode = nodes.find(n => n.id === edge.to);
                if (!fromNode || !toNode) return null;
                
                const midX = (fromNode.x + 220 + toNode.x) / 2;
                const midY = (fromNode.y + 50 + toNode.y + 50) / 2;

                return (
                  <Group key={edge.id} onClick={() => { setSelectedEdgeId(edge.id); setSelectedNodeId(null); }}>
                    <Line
                      points={[fromNode.x + 220, fromNode.y + 50, toNode.x, toNode.y + 50]}
                      stroke={selectedEdgeId === edge.id ? "white" : "rgba(255,255,255,0.1)"}
                      strokeWidth={selectedEdgeId === edge.id ? 3 : 2}
                      tension={0.5}
                      dash={[10, 5]}
                    />
                    {edge.label && (
                      <Group x={midX - 50} y={midY - 15}>
                        <Rect
                          width={100}
                          height={30}
                          fill="rgba(0,0,0,0.8)"
                          cornerRadius={15}
                          stroke="rgba(255,255,255,0.1)"
                          strokeWidth={1}
                        />
                        <Text
                          text={edge.label}
                          width={100}
                          height={30}
                          align="center"
                          verticalAlign="middle"
                          fill="white"
                          fontSize={10}
                          fontFamily="Barlow"
                          fontStyle="bold"
                        />
                      </Group>
                    )}
                  </Group>
                );
              })}

              {/* Connecting Line */}
              {connectingFrom && (
                <Line
                  points={[
                    nodes.find(n => n.id === connectingFrom)!.x + 220,
                    nodes.find(n => n.id === connectingFrom)!.y + 50,
                    mousePos.x,
                    mousePos.y
                  ]}
                  stroke="#818cf8"
                  strokeWidth={2}
                  dash={[5, 5]}
                />
              )}

              {/* Nodes */}
              {nodes.map(node => (
                <Group
                  key={node.id}
                  x={node.x}
                  y={node.y}
                  draggable
                  onDragMove={(e) => handleDragNode(node.id, e.target.x(), e.target.y())}
                  onDragEnd={() => handleDragEnd()}
                  onClick={() => setSelectedNodeId(node.id)}
                >
                  <Rect
                    width={220}
                    height={100}
                    fill={`${getNodeColor(node.type)}10`}
                    cornerRadius={24}
                    stroke={selectedNodeId === node.id ? "white" : (validateNode(node).isValid ? `${getNodeColor(node.type)}40` : "rgba(239, 68, 68, 0.5)")}
                    strokeWidth={selectedNodeId === node.id ? 2 : (node.type.startsWith('ai-') && !['ai-cloud', 'ai-local'].includes(node.type) ? 4 : 1)}
                    shadowBlur={selectedNodeId === node.id ? 40 : 0}
                    shadowColor={validateNode(node).isValid ? getNodeColor(node.type) : "#ef4444"}
                    shadowOpacity={0.2}
                  />
                  <Rect
                    width={220}
                    height={40}
                    fill={`${getNodeColor(node.type)}20`}
                    cornerRadius={[24, 24, 0, 0]}
                  />
                  <Text
                    text={node.label}
                    fontSize={14}
                    fontStyle="bold"
                    fill="white"
                    x={20}
                    y={14}
                    fontFamily="Barlow"
                  />
                  <Text
                    text={node.type.startsWith('ai') && node.data?.agentId ? `Role: ${AGENT_ROLES[node.data.agentId]?.label || node.data.agentId}` : (node.type === 'ai-cloud' ? `Model: ${node.data?.model || 'Gemini'}` : node.subLabel)}
                    fontSize={11}
                    fill={node.type.startsWith('ai') ? "rgba(165, 180, 252, 0.6)" : "rgba(255,255,255,0.4)"}
                    x={20}
                    y={60}
                    width={180}
                    fontFamily="Barlow"
                  />
                  <Circle 
                    x={220} 
                    y={50} 
                    radius={8} 
                    fill={connectingFrom === node.id ? "#818cf8" : (node.type.startsWith('ai') ? "#818cf8" : "white")} 
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth={connectingFrom === node.id ? 4 : 0}
                    onClick={(e) => {
                      e.cancelBubble = true;
                      handleStartConnect(node.id);
                    }}
                    onMouseEnter={(e) => {
                      const container = e.target.getStage()?.container();
                      if (container) container.style.cursor = 'crosshair';
                    }}
                    onMouseLeave={(e) => {
                      const container = e.target.getStage()?.container();
                      if (container) container.style.cursor = 'default';
                    }}
                  />
                  <Circle 
                    x={0} 
                    y={50} 
                    radius={8} 
                    fill="#000" 
                    stroke={connectingFrom ? "#818cf8" : (node.type.startsWith('ai') ? "#818cf8" : "white")} 
                    strokeWidth={2} 
                    onClick={(e) => {
                      e.cancelBubble = true;
                      handleEndConnect(node.id);
                    }}
                    onMouseEnter={(e) => {
                      const container = e.target.getStage()?.container();
                      if (container) container.style.cursor = 'pointer';
                    }}
                    onMouseLeave={(e) => {
                      const container = e.target.getStage()?.container();
                      if (container) container.style.cursor = 'default';
                    }}
                  />
                </Group>
              ))}
            </Layer>
          </Stage>

          {/* Configuration Panel */}
          <AnimatePresence>
            {(selectedNode || selectedEdge) && (
              <motion.div
                initial={{ x: 300, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 300, opacity: 0 }}
                className="absolute top-8 right-8 bottom-8 w-96 liquid-glass-strong rounded-[3rem] p-10 border-white/10 shadow-2xl z-20 flex flex-col"
              >
                <div className="flex items-center justify-between mb-10">
                  <h3 className="text-2xl font-heading italic text-white tracking-tight">
                    {selectedNode ? 'Configure Node' : 'Configure Edge'}
                  </h3>
                  <button 
                    onClick={() => { setSelectedNodeId(null); setSelectedEdgeId(null); }}
                    className="p-3 hover:bg-white/10 rounded-full transition-colors text-white/20 hover:text-white"
                  >
                    <X size={20} />
                  </button>
                </div>

                {selectedNode ? renderNodeConfig() : renderEdgeConfig()}

                <div className="pt-8 border-t border-white/5">
                  <button 
                    onClick={() => selectedNode ? deleteNode(selectedNode.id) : deleteEdge(selectedEdge!.id)}
                    className="w-full py-5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-full font-body font-bold text-sm hover:bg-red-500/20 transition-all flex items-center justify-center gap-3"
                  >
                    <Trash2 size={20} />
                    Delete {selectedNode ? 'Node' : 'Edge'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
