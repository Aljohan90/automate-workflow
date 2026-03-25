import React, { useState, useRef, useEffect } from 'react';
import { Stage, Layer, Rect, Text, Line, Group, Circle } from 'react-konva';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Save, Play, ArrowLeft, Bot, Sparkles, Smartphone, Settings, Volume2, Wifi, Bluetooth, Sun, Bell, Lock, Zap, HardDrive, X, Trash2 } from 'lucide-react';
import { ViewState, WorkflowNode, WorkflowEdge } from '../types';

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
  const stageRef = useRef<any>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  const selectedNode = nodes.find(n => n.id === selectedNodeId);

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

  const getNodeColor = (type: string) => {
    switch (type) {
      case 'trigger': return '#FFFFFF';
      case 'ai-cloud': return '#FFFFFF';
      case 'ai-local': return '#FFFFFF';
      case 'android-system': return '#FFFFFF';
      default: return '#FFFFFF';
    }
  };

  const addNode = (type: WorkflowNode['type'], label?: string, subLabel?: string) => {
    const newNode: WorkflowNode = {
      id: Date.now().toString(),
      type,
      label: label || type.charAt(0).toUpperCase() + type.slice(1),
      subLabel: subLabel || 'Configure me',
      x: 50,
      y: 50,
      data: type === 'condition' ? { variable: 'status', operator: '==', value: 'success' } : {}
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
    { label: 'AI Agent', icon: Zap, sub: 'Autonomous Tasker', type: 'ai-agent' as const },
    { label: 'Vision AI', icon: HardDrive, sub: 'Image Analysis', type: 'ai-cloud' as const },
  ];

  const renderNodeConfig = () => {
    if (!selectedNode) return null;

    return (
      <div className="space-y-8 flex-1 overflow-y-auto pr-2 scrollbar-hide">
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

          {selectedNode.type === 'ai-agent' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest">Select Agent</label>
                <select 
                  value={selectedNode.data?.agentId || 'master'}
                  onChange={(e) => updateNode(selectedNode.id, { data: { ...selectedNode.data, agentId: e.target.value } })}
                  className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                >
                  <option value="master">Master Orchestrator</option>
                  <option value="researcher">Research Specialist</option>
                  <option value="coder">Code Architect</option>
                  <option value="writer">Content Strategist</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest">Interaction Mode</label>
                <select 
                  value={selectedNode.data?.mode || 'autonomous'}
                  onChange={(e) => updateNode(selectedNode.id, { data: { ...selectedNode.data, mode: e.target.value } })}
                  className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                >
                  <option value="autonomous">Autonomous</option>
                  <option value="supervised">Supervised (Human-in-the-loop)</option>
                  <option value="passive">Passive (Observational)</option>
                </select>
              </div>
            </div>
          )}

          {selectedNode.type.startsWith('ai') && selectedNode.type !== 'ai-agent' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-body font-bold text-white/20 uppercase tracking-widest">Model</label>
                <select 
                  value={selectedNode.data?.model || 'gemini-3-flash'}
                  onChange={(e) => updateNode(selectedNode.id, { data: { ...selectedNode.data, model: e.target.value } })}
                  className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                >
                  <option value="gemini-3-flash">Gemini 3 Flash</option>
                  <option value="gemini-3-pro">Gemini 3 Pro</option>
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
          <button className="flex items-center gap-3 px-8 py-4 bg-white/5 border border-white/10 rounded-full text-white/60 hover:bg-white/10 font-body font-bold text-sm transition-all">
            <Save size={20} /> Save Draft
          </button>
          <button className="flex items-center gap-3 px-8 py-4 bg-white text-black rounded-full font-body font-bold text-sm hover:bg-zinc-200 transition-all">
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
              {aiIntegrations.map(ai => (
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
          <Stage 
            width={dimensions.width} 
            height={dimensions.height} 
            ref={stageRef}
            onClick={(e) => {
              if (e.target === e.target.getStage()) {
                setSelectedNodeId(null);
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
                return (
                  <Line
                    key={edge.id}
                    points={[fromNode.x + 220, fromNode.y + 50, toNode.x, toNode.y + 50]}
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth={2}
                    tension={0.5}
                    dash={[10, 5]}
                  />
                );
              })}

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
                    fill="rgba(255,255,255,0.03)"
                    cornerRadius={24}
                    stroke={selectedNodeId === node.id ? "white" : "rgba(255,255,255,0.1)"}
                    strokeWidth={selectedNodeId === node.id ? 2 : 1}
                    shadowBlur={selectedNodeId === node.id ? 40 : 0}
                    shadowColor="white"
                    shadowOpacity={0.2}
                  />
                  <Rect
                    width={220}
                    height={40}
                    fill="rgba(255,255,255,0.05)"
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
                    text={node.subLabel}
                    fontSize={11}
                    fill="rgba(255,255,255,0.4)"
                    x={20}
                    y={60}
                    width={180}
                    fontFamily="Barlow"
                  />
                  <Circle x={220} y={50} radius={6} fill="white" />
                  <Circle x={0} y={50} radius={6} fill="#000" stroke="white" strokeWidth={2} />
                </Group>
              ))}
            </Layer>
          </Stage>

          {/* Configuration Panel */}
          <AnimatePresence>
            {selectedNode && (
              <motion.div
                initial={{ x: 300, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 300, opacity: 0 }}
                className="absolute top-8 right-8 bottom-8 w-96 liquid-glass-strong rounded-[3rem] p-10 border-white/10 shadow-2xl z-20 flex flex-col"
              >
                <div className="flex items-center justify-between mb-10">
                  <h3 className="text-2xl font-heading italic text-white tracking-tight">Configure Node</h3>
                  <button 
                    onClick={() => setSelectedNodeId(null)}
                    className="p-3 hover:bg-white/10 rounded-full transition-colors text-white/20 hover:text-white"
                  >
                    <X size={20} />
                  </button>
                </div>

                {renderNodeConfig()}

                <div className="pt-8 border-t border-white/5">
                  <button 
                    onClick={() => deleteNode(selectedNode.id)}
                    className="w-full py-5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-full font-body font-bold text-sm hover:bg-red-500/20 transition-all flex items-center justify-center gap-3"
                  >
                    <Trash2 size={20} />
                    Delete Node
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
