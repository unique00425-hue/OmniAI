import React from 'react';
import { AppRoute } from '../types';
import { LayoutDashboard, ScanText, LayoutTemplate, AppWindow, CloudLightning, Terminal, ClipboardList } from 'lucide-react';

interface SidebarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentRoute, onNavigate, className = '' }) => {
  const navItems = [
    { id: AppRoute.DASHBOARD, label: 'Overview', icon: LayoutDashboard },
    { id: AppRoute.EXTRACTOR, label: 'Text Extractor', icon: ScanText },
    { id: AppRoute.LANDING_BUILDER, label: 'Landing Pages', icon: LayoutTemplate },
    { id: AppRoute.WEB_APP_BUILDER, label: 'Web Apps', icon: AppWindow },
    { id: AppRoute.SAAS_BUILDER, label: 'SaaS Builder', icon: CloudLightning },
    { id: AppRoute.SOFTWARE_DEVELOPER, label: 'Software Developer', icon: Terminal },
    { id: AppRoute.PROJECT_MANAGER, label: 'Project Manager', icon: ClipboardList },
  ];

  return (
    <div className={`w-64 bg-slate-900 border-r border-slate-800 flex-shrink-0 flex flex-col h-full ${className}`}>
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          OmniAI Studio
        </h1>
      </div>
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = currentRoute === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-blue-600/20 text-blue-400 shadow-sm border border-blue-500/20'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <Icon size={20} />
              <span className="font-medium text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>
      <div className="p-4 border-t border-slate-800 bg-slate-900">
        <div className="text-xs text-slate-500 text-center">
          Powered by Gemini 2.5 Flash
        </div>
      </div>
    </div>
  );
};