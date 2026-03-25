import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowLeft, Bot, CheckCircle2, Loader2, Save, Play } from 'lucide-react';
import { ViewState } from '../types';

interface WorkflowEditorProps {
  onNavigate: (view: ViewState) => void;
}

export function WorkflowEditor({ onNavigate }: WorkflowEditorProps) {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedWorkflow, setGeneratedWorkflow] = useState<any>(null);

  const handleGenerate = () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    // Simulate AI generation delay
    setTimeout(() => {
      setIsGenerating(false);
      setGeneratedWorkflow({
        trigger: { app: 'Gmail', event: 'New email matching "Invoice"' },
        actions: [
          { app: 'Google Drive', event: 'Save attachment to "Invoices" folder' },
          { app: 'Slack', event: 'Send message to #accounting' },
          { app: 'QuickBooks', event: 'Create draft bill' }
        ]
      });
    }, 2500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button 
        onClick={() => onNavigate('workflows')}
        className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 transition-colors mb-4"
      >
        <ArrowLeft size={20} />
        Back to Workflows
      </button>

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="p-8 bg-gradient-to-br from-indigo-50 to-purple-50 border-b border-zinc-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-indigo-600 p-2 rounded-xl">
              <Sparkles size={24} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-zinc-900">AI Workflow Builder</h1>
          </div>
          <p className="text-zinc-600 mb-6 max-w-2xl">
            Describe what you want to automate in plain English. Our AI will understand your intent and build the perfect workflow for you.
          </p>
          
          <div className="relative">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., When a new client signs my contract in DocuSign, create a folder for them in Google Drive and send a welcome email via Gmail."
              className="w-full h-32 p-4 pr-32 bg-white border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 resize-none shadow-sm text-zinc-900"
            />
            <button
              onClick={handleGenerate}
              disabled={!prompt.trim() || isGenerating}
              className="absolute bottom-4 right-4 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              {isGenerating ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Thinking...
                </>
              ) : (
                <>
                  <Bot size={18} />
                  Generate
                </>
              )}
            </button>
          </div>
        </div>

        {generatedWorkflow && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="p-8 bg-zinc-50"
          >
            <h2 className="text-lg font-bold text-zinc-900 mb-6 flex items-center gap-2">
              <CheckCircle2 className="text-emerald-500" size={24} />
              Workflow Generated Successfully
            </h2>

            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-6 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-zinc-300 before:to-transparent">
              
              {/* Trigger */}
              <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                <div className="flex items-center justify-center w-12 h-12 rounded-full border-4 border-white bg-indigo-100 text-indigo-600 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                  <Play size={20} className="ml-1" />
                </div>
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] p-4 rounded-xl border border-zinc-200 bg-white shadow-sm">
                  <div className="text-xs font-bold uppercase tracking-wider text-indigo-500 mb-1">Trigger</div>
                  <div className="font-semibold text-zinc-900">{generatedWorkflow.trigger.app}</div>
                  <div className="text-sm text-zinc-500">{generatedWorkflow.trigger.event}</div>
                </div>
              </div>

              {/* Actions */}
              {generatedWorkflow.actions.map((action: any, idx: number) => (
                <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-12 h-12 rounded-full border-4 border-white bg-zinc-100 text-zinc-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                    {idx + 1}
                  </div>
                  <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] p-4 rounded-xl border border-zinc-200 bg-white shadow-sm">
                    <div className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-1">Action {idx + 1}</div>
                    <div className="font-semibold text-zinc-900">{action.app}</div>
                    <div className="text-sm text-zinc-500">{action.event}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 flex justify-end gap-4">
              <button className="px-6 py-2.5 rounded-xl font-medium text-zinc-600 hover:bg-zinc-200 transition-colors">
                Discard
              </button>
              <button className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-medium flex items-center gap-2 hover:bg-indigo-700 transition-colors shadow-sm">
                <Save size={20} />
                Save & Activate
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
