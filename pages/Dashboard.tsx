import React from 'react';
import { AppRoute, ToolConfig } from '../types';
import { ToolCard } from '../components/ToolCard';
import { ScanText, LayoutTemplate, AppWindow, CloudLightning, Terminal, ClipboardList } from 'lucide-react';

interface DashboardProps {
  onNavigate: (route: AppRoute) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const tools: ToolConfig[] = [
    {
      id: AppRoute.EXTRACTOR,
      title: 'Image Text Extractor',
      description: 'Extract text from documents, screenshots, or handwritten notes instantly.',
      icon: ScanText,
      color: 'from-emerald-400 to-teal-500'
    },
    {
      id: AppRoute.LANDING_BUILDER,
      title: 'Landing Page Builder',
      description: 'Generate high-converting, responsive landing pages with clean code.',
      icon: LayoutTemplate,
      color: 'from-purple-400 to-pink-500'
    },
    {
      id: AppRoute.WEB_APP_BUILDER,
      title: 'Web App Builder',
      description: 'Prototype functional web application interfaces and interactive tools.',
      icon: AppWindow,
      color: 'from-blue-400 to-cyan-500'
    },
    {
      id: AppRoute.SAAS_BUILDER,
      title: 'SaaS Architect',
      description: 'Design pricing tables, dashboards, and SaaS product layouts.',
      icon: CloudLightning,
      color: 'from-orange-400 to-red-500'
    },
    {
      id: AppRoute.SOFTWARE_DEVELOPER,
      title: 'Software Developer',
      description: 'Generate production-ready code snippets, technical specs, and system diagrams.',
      icon: Terminal,
      color: 'from-indigo-400 to-violet-500'
    },
    {
      id: AppRoute.PROJECT_MANAGER,
      title: 'Project Manager',
      description: 'Create project roadmaps, agile boards, and requirements documents.',
      icon: ClipboardList,
      color: 'from-amber-400 to-yellow-500'
    }
  ];

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto h-full overflow-y-auto scrollbar-hide">
      <div className="mb-6 md:mb-10">
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Welcome to OmniAI</h2>
        <p className="text-slate-400 text-sm md:text-base">Select a tool to begin your creation process.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 pb-20">
        {tools.map(tool => (
          <ToolCard 
            key={tool.id} 
            config={tool} 
            onClick={() => onNavigate(tool.id)} 
          />
        ))}
      </div>
    </div>
  );
};