import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { LogOut } from 'lucide-react';
import { cn } from '../../lib/utils';

interface TopBarProps {
  sidebarCollapsed: boolean;
}

export default function TopBar({ sidebarCollapsed }: TopBarProps) {
  const { user, logout } = useAuth();

  return (
    <header
      className={cn(
        "fixed top-0 right-0 h-16 bg-white border-b border-slate-200 z-30 transition-all duration-200",
        sidebarCollapsed ? "left-20" : "left-64"
      )}
    >
      <div className="h-full flex items-center justify-between px-6">
        <div className="flex items-center">
          {/* Breadcrumbs can go here */}
        </div>

        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-slate-700">
            {user?.email}
          </span>
          <button
            onClick={logout}
            className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors flex items-center"
            title="Log out"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
