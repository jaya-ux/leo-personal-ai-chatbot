import React from 'react';
import { BookOpen, Code2, Lightbulb, PenLine, Sparkles } from 'lucide-react';

interface ExploreViewProps {
  onStartPrompt: (prompt: string) => void;
}

const STARTER_PROMPTS = [
  {
    category: 'Learning',
    icon: <BookOpen className="w-4 h-4 text-indigo-500" />,
    title: 'Explain a complex concept simply',
    description: 'Break down any technical or scientific idea into intuitive everyday examples.',
    prompt: 'Explain how transformers and attention mechanisms work in simple terms with an everyday analogy.',
  },
  {
    category: 'Coding',
    icon: <Code2 className="w-4 h-4 text-violet-500" />,
    title: 'Debug or refactor code cleanly',
    description: 'Get clear explanations, edge-case checks, and clean code improvements.',
    prompt: 'Can you review a Python function for performance and readability improvements?',
  },
  {
    category: 'Writing',
    icon: <PenLine className="w-4 h-4 text-sky-500" />,
    title: 'Draft a clear message or summary',
    description: 'Polish emails, notes, or structured summaries in a natural tone.',
    prompt: 'Help me write a concise, polite follow-up email after a project meeting.',
  },
  {
    category: 'Brainstorming',
    icon: <Lightbulb className="w-4 h-4 text-amber-500" />,
    title: 'Brainstorm practical ideas',
    description: 'Explore fresh angles, pros and cons, and actionable next steps.',
    prompt: 'Help me brainstorm 5 creative weekend mini-projects I can build to practice full-stack skills.',
  },
];

export const ExploreView: React.FC<ExploreViewProps> = ({ onStartPrompt }) => {
  return (
    <div className="flex-1 overflow-y-auto leo-scroll px-5 sm:px-10 py-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Explore Prompts</span>
          </div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            Ways LEO can assist you
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Pick any starter below to begin a new conversation right away.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {STARTER_PROMPTS.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => onStartPrompt(item.prompt)}
              className="text-left p-4 rounded-2xl bg-[#fafafa] dark:bg-zinc-800/55 border border-[#ececf0] dark:border-zinc-800 hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:bg-white dark:hover:bg-zinc-800 transition-all shadow-[0_1px_2px_rgba(15,23,42,0.02)] cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {item.icon}
                  {item.category}
                </span>
              </div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {item.title}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                {item.description}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
