/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Workflows } from './components/Workflows';
import { WorkflowEditor } from './components/WorkflowEditor';
import { Templates } from './components/Templates';
import { Community } from './components/Community';
import { VisualWorkflowBuilder } from './components/VisualWorkflowBuilder';
import { PromptBuilder } from './components/PromptBuilder';
import { ResearchHub } from './components/ResearchHub';
import { DictationNotes } from './components/DictationNotes';
import { ConnectedApps } from './components/ConnectedApps';
import { Settings } from './components/Settings';
import { FloatingAIChat } from './components/FloatingAIChat';
import { ViewState } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard onNavigate={setCurrentView} />;
      case 'workflows':
        return <Workflows onNavigate={setCurrentView} />;
      case 'editor':
        return <WorkflowEditor onNavigate={setCurrentView} />;
      case 'visual-editor':
        return <VisualWorkflowBuilder onNavigate={setCurrentView} />;
      case 'templates':
        return <Templates />;
      case 'community':
        return <Community />;
      case 'prompt-builder':
        return <PromptBuilder />;
      case 'research-hub':
        return <ResearchHub />;
      case 'dictation-notes':
        return <DictationNotes />;
      case 'connected-apps':
        return <ConnectedApps />;
      case 'settings':
        return <Settings onBack={() => setCurrentView('dashboard')} />;
      default:
        return <Dashboard onNavigate={setCurrentView} />;
    }
  };

  return (
    <div className="flex h-screen bg-black text-white font-body font-light selection:bg-white/20 selection:text-white overflow-hidden relative">
      {/* Animated Liquid Background Elements */}
      <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 blur-[120px] rounded-full animate-float pointer-events-none z-0" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 blur-[100px] rounded-full animate-float pointer-events-none z-0" style={{ animationDelay: '-5s' }} />
      <div className="fixed top-[20%] right-[10%] w-[30%] h-[30%] bg-blue-500/5 blur-[80px] rounded-full animate-float pointer-events-none z-0" style={{ animationDelay: '-2s' }} />

      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      <main className="flex-1 overflow-y-auto p-12 relative z-10">
        <div className="max-w-7xl mx-auto">
          {renderView()}
        </div>
      </main>
      <FloatingAIChat />
    </div>
  );
}
