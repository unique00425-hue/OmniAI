import React from 'react';
import { ToolConfig } from '../types';
import { ArrowRight } from 'lucide-react';

interface ToolCardProps {
  config: ToolConfig;
  onClick: () => void;
}

export const ToolCard: React.FC<ToolCardProps> = ({ config, onClick }) => {
  const Icon = config.icon;
  return (
    <div 
      onClick={onClick}
      className="group relative bg-slate-800 border border-slate-700 rounded-xl p-6 cursor-pointer hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300 overflow-hidden"
    >
      <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${config.color} opacity-5 rounded-bl-full -mr-4 -mt-4 transition-opacity group-hover:opacity-10`} />
      
      <div className="relative z-10">
        <div className={`w-12 h-12 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="text-slate-200" size={24} />
        </div>
        
        <h3 className="text-lg font-semibold text-white mb-2">{config.title}</h3>
        <p className="text-slate-400 text-sm mb-6 h-10">{config.description}</p>
        
        <div className="flex items-center text-blue-400 text-sm font-medium group-hover:translate-x-1 transition-transform">
          Launch Tool <ArrowRight size={16} className="ml-2" />
        </div>
      </div>
    </div>
  );
};