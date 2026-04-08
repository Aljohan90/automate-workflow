export type ViewState = 'dashboard' | 'workflows' | 'editor' | 'visual-editor' | 'templates' | 'community' | 'settings' | 'prompt-builder' | 'research-hub' | 'dictation-notes' | 'connected-apps';

export interface WorkflowNode {
  id: string;
  type: 'trigger' | 'action' | 'condition' | 'ai-cloud' | 'ai-local' | 'android-system' | 'wifi' | 'bluetooth' | 'volume' | 'brightness' | 'ai-agent' | 'ai-researcher' | 'ai-coder' | 'ai-writer' | 'ai-analyst' | 'ai-orchestrator';
  label: string;
  subLabel: string;
  x: number;
  y: number;
  data?: any;
}

export interface WorkflowEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'inactive';
  trigger: string;
  actions: string[];
  runs: number;
  nodes?: WorkflowNode[];
  edges?: WorkflowEdge[];
  type: 'tasker' | 'macrodroid' | 'visual';
}

export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  uses: number;
  trigger?: string;
  actions?: string[];
  type: 'tasker' | 'macrodroid' | 'visual';
}
