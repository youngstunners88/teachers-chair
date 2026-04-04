'use client';

import { Sidebar } from '@/components/organisms/Sidebar';
import { Header } from '@/components/organisms/Header';
import { VoiceCommandButton } from '@/components/organisms/VoiceCommand';
import { useUI } from '@/lib/state/store';
import { cn } from '@/lib/utils/cn';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { sidebarOpen } = useUI();

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Main Content */}
      <div 
        className={cn(
          "transition-all duration-300",
          sidebarOpen ? "lg:ml-72" : "lg:ml-20"
        )}
      >
        {/* Header */}
        <Header />
        
        {/* Page Content */}
        <main className="p-6 pt-24 lg:pt-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
      
      {/* Voice Command Button */}
      <VoiceCommandButton />
    </div>
  );
}
