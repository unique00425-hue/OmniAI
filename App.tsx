import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { Extractor } from './pages/Extractor';
import { Builder } from './pages/Builder';
import { AppRoute } from './types';
import { Menu, X } from 'lucide-react';

export default function App() {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(AppRoute.DASHBOARD);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderContent = () => {
    switch (currentRoute) {
      case AppRoute.DASHBOARD:
        return <Dashboard onNavigate={setCurrentRoute} />;
      case AppRoute.EXTRACTOR:
        return <Extractor />;
      case AppRoute.LANDING_BUILDER:
        return (
          <Builder 
            type="LANDING" 
            title="Landing Page Builder" 
            placeholder="Describe your landing page. E.g., 'A modern dark-themed landing page for a coffee subscription service with a hero image, pricing cards, and an FAQ section.'"
            accentColor="purple"
          />
        );
      case AppRoute.WEB_APP_BUILDER:
        return (
          <Builder 
            type="APP" 
            title="Web App Builder" 
            placeholder="Describe the web app interface. E.g., 'A project management dashboard with a sidebar, a kanban board in the center, and a user profile dropdown.'"
            accentColor="blue"
          />
        );
      case AppRoute.SAAS_BUILDER:
        return (
          <Builder 
            type="SAAS" 
            title="SaaS Architect" 
            placeholder="Describe the SaaS component. E.g., 'A pricing page with 3 tiers (Starter, Pro, Enterprise), a feature comparison table, and a clean footer.'"
            accentColor="orange"
          />
        );
      case AppRoute.SOFTWARE_DEVELOPER:
        return (
          <Builder 
            type="SOFTWARE" 
            title="Software Developer" 
            placeholder="Describe the technical task. E.g., 'Write a Python script to scrape a website and save to CSV', 'Create a React navbar component', or 'Explain the Singleton pattern.'"
            accentColor="indigo"
          />
        );
      case AppRoute.PROJECT_MANAGER:
        return (
          <Builder 
            type="PM" 
            title="Project Manager" 
            placeholder="Describe the project needs. E.g., 'Create a detailed 3-month rollout plan for a new mobile app' or 'Write a PRD for a user authentication system.'"
            accentColor="amber"
          />
        );
      default:
        return <Dashboard onNavigate={setCurrentRoute} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 font-sans selection:bg-blue-500/30 overflow-hidden">
      
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-64 h-full bg-slate-900 shadow-2xl animate-slide-in">
            <button 
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X size={24} />
            </button>
            <Sidebar 
              currentRoute={currentRoute} 
              onNavigate={(route) => {
                setCurrentRoute(route);
                setMobileMenuOpen(false);
              }} 
              className="flex h-full"
            />
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <Sidebar 
        currentRoute={currentRoute} 
        onNavigate={setCurrentRoute} 
        className="hidden md:flex" 
      />

      {/* Main Content Wrapper */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-gradient-to-br from-slate-950 to-slate-900 relative">
        
        {/* Mobile Header */}
        <header className="md:hidden flex-none h-16 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md flex items-center justify-between px-4 z-30">
          <h1 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            OmniAI Studio
          </h1>
          <button 
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 -mr-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <Menu size={24} />
          </button>
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-hidden relative w-full">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}