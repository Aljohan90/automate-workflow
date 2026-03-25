import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ReactFlowProvider,
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType,
  Handle,
  Position,
  useReactFlow,
} from '@xyflow/react';
import type { Connection, Edge, Node, NodeProps } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { 
  BookOpen, CheckCircle2, ChevronRight, ChevronLeft, Lightbulb, BrainCircuit,
  ArrowRight, X, FileText, ExternalLink,
  Target, BarChart3, Sparkles, Database, Bot, Cloud, HardDrive, Search, Link2,
  Upload, Plus, Trash2, FolderOpen, FileUp, Gem, Zap, Download, BoxSelect, Loader2
} from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";

export interface ResearchParameters {
  topic: string;
  profession?: string;
  industry?: string;
  depth: 'A' | 'B'; // A: Taste/Summary, B: Complete Understanding
  advancedParams?: {
    focusAreas: string[];
    includeTrends: boolean;
    includeKeyPlayers: boolean;
    includeCaseStudy: boolean;
    timeRange?: string;
    region?: string;
    dataSources?: string[];
    methodology?: string;
    targetAudience?: string;
    complexity?: 'low' | 'medium' | 'high';
    language?: string;
    tone?: string;
    format?: 'report' | 'presentation' | 'summary';
  };
}

export interface ResearchResult {
  title: string;
  author: string;
  summary: string;
  keyFactors: string[];
  importantConcepts: string[];
  impact: string;
  caseStudy?: {
    title: string;
    content: string;
    importance: string;
  };
}

export interface Integration {
  id: string;
  name: string;
  icon: string;
  connected: boolean;
  type: 'cloud' | 'local' | 'app' | 'ai';
}

export interface FileResource {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
  content?: string;
}

export interface AgentConnection {
  id: string;
  sourceId: string;
  targetId: string;
  description: string;
}

export interface AgentConfig {
  id: string;
  name: string;
  model: string;
  instructions: string;
  role: string;
  type?: 'agent' | 'gem' | 'group';
  tools?: string[];
  skills?: string[];
  position?: { x: number; y: number };
  parentId?: string;
  style?: React.CSSProperties;
}

export interface ResearchState {
  currentBookIndex: number;
  completedBooks: string[];
  isGuidedMode: boolean;
  isAdvancedMode: boolean;
  currentStep: 'setup' | 'summary' | 'visual' | 'integrations' | 'agents';
  researchParams?: ResearchParameters;
  researchResult?: ResearchResult;
  integrations: Integration[];
  files: FileResource[];
  webUrls: string[];
  agents: AgentConfig[];
  connections: AgentConnection[];
  activeAgentId?: string;
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const generateResearch = async (params: ResearchParameters): Promise<ResearchResult> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `
      Research Topic: ${params.topic}
      Profession: ${params.profession || "N/A"}
      Industry: ${params.industry || "N/A"}
      Depth: ${params.depth === 'A' ? "Taste/Summary (Mode A)" : "Complete Understanding (Mode B)"}
      Focus Areas: ${params.advancedParams?.focusAreas.join(", ") || "General"}
    `,
    config: {
      systemInstruction: "You are a world-class research analyst. Provide a structured research report in JSON format.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          author: { type: Type.STRING },
          summary: { type: Type.STRING },
          keyFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
          importantConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
          impact: { type: Type.STRING },
          caseStudy: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              content: { type: Type.STRING },
              importance: { type: Type.STRING }
            },
            required: ["title", "content", "importance"]
          }
        },
        required: ["title", "author", "summary", "keyFactors", "importantConcepts", "impact", "caseStudy"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

interface AgentNodeData {
  label: string;
  role: string;
  type: string;
  model: string;
  instructions: string;
}

const AgentNode = ({ data }: NodeProps) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const agentData = data as unknown as AgentNodeData;

  return (
    <div 
      className="relative"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <div className="flex items-center gap-4 liquid-glass p-4 rounded-[2rem] border border-white/10 min-w-[240px]">
        <div className={`w-12 h-12 ${agentData.type === 'gem' ? 'bg-white text-black' : 'bg-white/10 text-white'} rounded-2xl flex items-center justify-center shadow-2xl border border-white/10`}>
          {agentData.type === 'gem' ? <Gem size={24} /> : <Bot size={24} />}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-body font-bold text-white text-sm truncate">{agentData.label}</h4>
          <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] font-body font-bold truncate mt-0.5">{agentData.role}</p>
        </div>
      </div>

      {showTooltip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-56 liquid-glass-strong p-5 rounded-[2rem] shadow-2xl z-[100] pointer-events-none border border-white/10 backdrop-blur-3xl">
          <div className="space-y-3">
            <div>
              <p className="text-[10px] text-white/40 uppercase font-body font-bold tracking-widest">Model</p>
              <p className="text-xs text-white font-body font-light mt-1">{agentData.model}</p>
            </div>
            {agentData.instructions && (
              <div>
                <p className="text-[10px] text-white/40 uppercase font-body font-bold tracking-widest">Description</p>
                <p className="text-[10px] text-white/60 line-clamp-3 leading-relaxed font-body font-light mt-1">{agentData.instructions}</p>
              </div>
            )}
          </div>
        </div>
      )}

      <Handle type="target" position={Position.Top} className="w-2.5 h-2.5 !bg-white !border-black" />
      <Handle type="source" position={Position.Bottom} className="w-2.5 h-2.5 !bg-white !border-black" />
    </div>
  );
};

const GroupNode = ({ data }: NodeProps) => {
  const groupData = data as unknown as { label: string };
  return (
    <div className="w-full h-full border-2 border-dashed border-white/10 bg-white/[0.02] rounded-[3rem] p-6">
      <div className="text-[10px] font-body font-bold uppercase tracking-[0.3em] text-white/20 mb-4">{groupData.label}</div>
    </div>
  );
};

const nodeTypes = {
  agent: AgentNode,
  gem: AgentNode,
  group: GroupNode,
};

interface AIAgentsStudioProps {
  agents: AgentConfig[];
  connections: AgentConnection[];
  onUpdateAgents: (agents: AgentConfig[]) => void;
  onUpdateConnections: (connections: AgentConnection[]) => void;
  onConfigureAgent: (agent: AgentConfig) => void;
}

export const AIAgentsStudio: React.FC<AIAgentsStudioProps> = ({
  agents,
  connections,
  onUpdateAgents,
  onUpdateConnections,
  onConfigureAgent,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const { getNodes, setNodes: setReactFlowNodes } = useReactFlow();

  const nodesData: Node[] = agents.map((agent, index) => {
    const isSelected = selectedNodeId === agent.id;
    if (agent.type === 'group') {
      return {
        id: agent.id,
        position: agent.position || { x: 0, y: 0 },
        data: { label: agent.name },
        type: 'group',
        style: {
          width: agent.style?.width || 400,
          height: agent.style?.height || 300,
        },
      };
    }

    return {
      id: agent.id,
      position: agent.position || { x: 250 * (index % 3), y: 150 * Math.floor(index / 3) },
      data: { 
        label: agent.name, 
        role: agent.role, 
        type: agent.type || 'agent',
        model: agent.model,
        instructions: agent.instructions
      },
      type: agent.type || 'agent',
      parentId: agent.parentId,
      extent: agent.parentId ? 'parent' : undefined,
    };
  });

  const edgesData: Edge[] = connections.map((conn) => ({
    id: conn.id,
    source: conn.sourceId,
    target: conn.targetId,
    label: conn.description,
    animated: true,
    style: { stroke: 'rgba(255,255,255,0.2)', strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: 'rgba(255,255,255,0.4)' },
  }));

  const [nodes, setNodes, onNodesChange] = useNodesState(nodesData);
  const [edges, setEdges, onEdgesChange] = useEdgesState(edgesData);

  const onConnect = useCallback(
    (params: Connection) => {
      const newEdge: Edge = {
        ...params,
        id: `e-${params.source}-${params.target}-${Date.now()}`,
        animated: true,
        style: { stroke: 'rgba(255,255,255,0.2)', strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: 'rgba(255,255,255,0.4)' },
      };
      setEdges((eds) => addEdge(newEdge, eds));
      
      const newConnection: AgentConnection = {
        id: newEdge.id,
        sourceId: params.source || '',
        targetId: params.target || '',
        description: 'New task delegation',
      };
      onUpdateConnections([...connections, newConnection]);
    },
    [setEdges, connections, onUpdateConnections]
  );

  return (
    <div className="w-full h-[700px] liquid-glass rounded-[4rem] border border-white/5 overflow-hidden relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
        colorMode="dark"
      >
        <Background color="rgba(255,255,255,0.05)" gap={40} size={1} />
        <Controls className="!bg-black/50 !border-white/10 !rounded-2xl overflow-hidden" />
      </ReactFlow>
    </div>
  );
};

export function ResearchHub() {
  const [state, setState] = useState<ResearchState>({
    currentBookIndex: 0,
    completedBooks: [],
    isGuidedMode: true,
    isAdvancedMode: false,
    currentStep: 'setup',
    integrations: [
      { id: 'gdrive', name: 'Google Drive', icon: 'Cloud', connected: false, type: 'cloud' },
      { id: 'notion', name: 'Notion', icon: 'Link2', connected: false, type: 'app' },
      { id: 'notebook', name: 'NotebookLM', icon: 'FileText', connected: false, type: 'app' },
      { id: 'folder', name: 'Local Folder', icon: 'FolderOpen', connected: false, type: 'local' }
    ],
    files: [],
    webUrls: [],
    agents: [
      { id: 'master', name: 'Master Orchestrator', model: 'gemini-3.1-pro-preview', role: 'Orchestration', instructions: 'Coordinate research tasks.', type: 'agent', position: { x: 250, y: 50 } },
      { id: 'researcher', name: 'Research Specialist', model: 'gemini-3-flash-preview', role: 'Data Gathering', instructions: 'Gather academic sources.', type: 'agent', position: { x: 100, y: 250 } }
    ],
    connections: [
      { id: 'e1', sourceId: 'master', targetId: 'researcher', description: 'Delegate gathering' }
    ]
  });

  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'research' | 'ai-integration' | 'agents' | 'app-integration'>('research');
  const [showAgentModal, setShowAgentModal] = useState<AgentConfig | null>(null);

  const handleGenerateResearch = async (topic: string) => {
    setIsLoading(true);
    try {
      const result = await generateResearch({ topic, depth: 'B' });
      setState(s => ({ ...s, researchResult: result, currentStep: 'summary' }));
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-5xl font-heading italic text-white tracking-tight">Research <span className="text-white/40">Hub</span></h1>
          <p className="text-white/40 text-sm font-body font-light mt-2">Advanced AI-powered research orchestration and data synthesis.</p>
        </div>
        <div className="flex gap-3">
          <button className="liquid-glass border border-white/10 px-6 py-3 rounded-full text-sm font-body font-bold hover:bg-white/10 transition-all flex items-center gap-2">
            <Download size={16} />
            Export Data
          </button>
          <button className="bg-white text-black px-6 py-3 rounded-full text-sm font-body font-bold hover:bg-zinc-200 transition-all flex items-center gap-2">
            <Plus size={16} />
            New Session
          </button>
        </div>
      </div>

      <div className="flex justify-center gap-12 border-b border-white/5 pb-6">
        {['research', 'ai-integration', 'agents', 'app-integration'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`text-xs font-body font-bold uppercase tracking-[0.3em] transition-all relative py-2 ${activeTab === tab ? 'text-white' : 'text-white/20 hover:text-white/40'}`}
          >
            {tab.replace('-', ' ')}
            {activeTab === tab && (
              <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-white rounded-full" />
            )}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'research' && (
          <motion.div key="research" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-12">
            {state.currentStep === 'setup' ? (
              <div className="max-w-3xl mx-auto space-y-8">
                <div className="liquid-glass-strong p-12 rounded-[4rem] border border-white/10 space-y-10">
                  <div className="space-y-4">
                    <label className="text-xs font-body font-bold text-white/40 uppercase tracking-[0.2em] ml-2">Research Topic</label>
                    <input 
                      type="text" 
                      placeholder="What would you like to research?"
                      className="w-full bg-white/[0.02] border border-white/5 rounded-[2.5rem] px-8 py-6 text-xl text-white placeholder:text-white/10 focus:outline-none focus:border-white/20 transition-all font-body font-light"
                      onKeyDown={(e) => e.key === 'Enter' && handleGenerateResearch(e.currentTarget.value)}
                    />
                  </div>
                  <button 
                    onClick={() => handleGenerateResearch((document.querySelector('input') as HTMLInputElement).value)}
                    disabled={isLoading}
                    className="w-full bg-white text-black font-body font-bold py-6 rounded-full text-xl flex items-center justify-center gap-3 hover:bg-zinc-200 transition-all disabled:opacity-50"
                  >
                    {isLoading ? <Loader2 className="animate-spin" /> : <Search size={24} />}
                    {isLoading ? 'Synthesizing...' : 'Initialize Deep Research'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-10">
                  <div className="liquid-glass p-12 rounded-[4rem] border border-white/10 space-y-6">
                    <h2 className="text-4xl font-heading italic text-white leading-tight">{state.researchResult?.title}</h2>
                    <p className="text-white/60 font-body font-light text-xl leading-relaxed">{state.researchResult?.summary}</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="liquid-glass p-10 rounded-[3rem] border border-white/10">
                      <h3 className="text-xs font-body font-bold text-white/40 uppercase tracking-[0.2em] mb-8">Key Factors</h3>
                      <ul className="space-y-4">
                        {state.researchResult?.keyFactors.map((f, i) => (
                          <li key={i} className="flex items-start gap-4 text-lg text-white/80 font-body font-light">
                            <CheckCircle2 size={20} className="text-white mt-1 flex-shrink-0" /> 
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="liquid-glass p-10 rounded-[3rem] border border-white/10">
                      <h3 className="text-xs font-body font-bold text-white/40 uppercase tracking-[0.2em] mb-8">Strategic Impact</h3>
                      <p className="text-lg text-white/60 font-body font-light leading-relaxed">{state.researchResult?.impact}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-10">
                  <div className="liquid-glass p-10 rounded-[3rem] border border-white/10">
                    <h3 className="text-xs font-body font-bold text-white/40 uppercase tracking-[0.2em] mb-8">Core Concepts</h3>
                    <div className="flex flex-wrap gap-3">
                      {state.researchResult?.importantConcepts.map((c, i) => (
                        <span key={i} className="px-5 py-2 bg-white/5 border border-white/10 rounded-full text-xs text-white/80 font-body font-bold tracking-wider uppercase">{c}</span>
                      ))}
                    </div>
                  </div>
                  <div className="liquid-glass p-10 rounded-[3rem] border border-white/10">
                    <h3 className="text-xs font-body font-bold text-white/40 uppercase tracking-[0.2em] mb-8">Case Study</h3>
                    <div className="space-y-4">
                      <h4 className="text-xl font-heading italic text-white">{state.researchResult?.caseStudy?.title}</h4>
                      <p className="text-sm text-white/60 font-body font-light leading-relaxed">{state.researchResult?.caseStudy?.content}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'agents' && (
          <motion.div key="agents" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
            <ReactFlowProvider>
              <AIAgentsStudio 
                agents={state.agents}
                connections={state.connections}
                onUpdateAgents={(agents) => setState(s => ({ ...s, agents }))}
                onUpdateConnections={(connections) => setState(s => ({ ...s, connections }))}
                onConfigureAgent={setShowAgentModal}
              />
            </ReactFlowProvider>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
