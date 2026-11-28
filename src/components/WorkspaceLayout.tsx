import React, { useState } from 'react';
import {
  FileEdit,
  FileSearch,
  FileText,
  FolderOpen,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Plus,
  Settings,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AppRoute } from '../types/coverLetter';

const WORKSPACE_NAV: {
  label: string;
  to: AppRoute;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Generator', to: '/generator', icon: FileEdit },
  { label: 'Preview & Editor', to: '/preview', icon: FileText },
  { label: 'Saved Letters', to: '/saved', icon: FolderOpen },
  { label: 'Resume Analyzer', to: '/analyzer', icon: FileSearch },
  { label: 'Profile & Settings', to: '/settings', icon: Settings },
];

const ROUTE_TITLES: Record<AppRoute, string> = {
  '/': 'Home',
  '/login': 'Sign In',
  '/signup': 'Sign Up',
  '/dashboard': 'Dashboard',
  '/generator': 'Cover Letter Generator',
  '/preview': 'Cover Letter Preview & Editor',
  '/saved': 'Saved Cover Letters',
  '/analyzer': 'AI Resume Analyzer',
  '/settings': 'Profile & Settings',
  '/about': 'About',
  '/contact': 'Contact',
};

export function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const { route, navigate, user, profile, logout, letters } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleNav = (to: AppRoute) => {
    setSidebarOpen(false);
    navigate(to);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200/80">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/');
          }}
          className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap"
        >
          AI Cover Letter
        </a>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Workspace navigation" className="flex-1 p-3 space-y-1 overflow-y-auto">
        {WORKSPACE_NAV.map((item) => {
          const Icon = item.icon;
          const active = route === item.to;
          return (
            <button
              key={item.to}
              type="button"
              onClick={() => handleNav(item.to)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </span>
              {item.to === '/saved' && (
                <span className="text-xs font-mono tabular-nums text-slate-400">{letters.length}</span>
              )}
            </button>
          );
        })}

        <div className="pt-4 mt-4 border-t border-slate-100 space-y-1">
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors"
          >
            Back to Home Page
          </button>
          <button
            type="button"
            onClick={() => handleNav('/about')}
            className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors"
          >
            About & Architecture
          </button>
          <button
            type="button"
            onClick={() => handleNav('/contact')}
            className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors"
          >
            Support & Contact
          </button>
        </div>
      </nav>

      <div className="p-4 border-t border-slate-200/80 space-y-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900 truncate">
            {user?.displayName || profile.name || 'Workspace User'}
          </p>
          <p className="text-xs text-slate-500 truncate">
            {user ? user.email : 'Local Demo Workspace'}
          </p>
        </div>

        {user ? (
          <button
            type="button"
            onClick={() => void logout()}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handleNav('/login')}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign In to Cloud Sync
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8F9FB] text-slate-900">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">{sidebarContent}</aside>
        </div>
      )}

      {/* Main workspace column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 px-4 sm:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open workspace navigation"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 hover:bg-slate-100 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline">Workspace</span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">{ROUTE_TITLES[route]}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {route !== '/generator' && route !== '/dashboard' && (
              <button
                type="button"
                onClick={() => navigate('/generator')}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>New Cover Letter</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1240px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
