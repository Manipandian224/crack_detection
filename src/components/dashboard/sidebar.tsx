'use client';

import { useAppStore } from '@/store';
import {
  LayoutDashboard,
  History,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Activity,
  User
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'history', label: 'History', icon: History },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 }
] as const;

export function Sidebar() {
  const { currentView, setCurrentView, sidebarOpen, setSidebarOpen, isConnected } = useAppStore();

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen bg-card border-r border-white/10 transition-all duration-300 flex flex-col',
        sidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0 w-16'
      )}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
            <Activity className="w-6 h-6 text-primary" />
          </div>
          {sidebarOpen && (
            <div>
              <h1 className="font-bold text-lg gradient-text">CrackVision</h1>
              <p className="text-xs text-muted-foreground">AI Detection System</p>
            </div>
          )}
        </div>
      </div>

      {/* Connection Status */}
      <div className={cn(
        'mx-4 mt-4 p-2 rounded-lg',
        isConnected ? 'bg-green-500/10' : 'bg-red-500/10'
      )}>
        <div className="flex items-center gap-2">
          <div className={cn(
            'w-2 h-2 rounded-full',
            isConnected ? 'bg-green-500 pulse-live' : 'bg-red-500'
          )} />
          {sidebarOpen && (
            <span className={cn(
              'text-sm font-medium',
              isConnected ? 'text-green-500' : 'text-red-500'
            )}>
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && <span className="font-medium">{item.label}</span>}
            </button>
          );
        })}

      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-white/10">
        <div className={cn(
          'flex items-center gap-3',
          sidebarOpen ? 'justify-start' : 'justify-center'
        )}>
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
            <User className="w-5 h-5 text-primary" />
          </div>
          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">Admin User</p>
              <p className="text-xs text-muted-foreground truncate">admin@crackvision.ai</p>
            </div>
          )}
        </div>
      </div>

      {/* Collapse Toggle */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full border border-white/10 bg-card shadow-lg"
      >
        {sidebarOpen ? (
          <ChevronLeft className="w-4 h-4" />
        ) : (
          <ChevronRight className="w-4 h-4" />
        )}
      </Button>
    </aside>
  );
}
