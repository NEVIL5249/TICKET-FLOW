import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { TicketProvider } from '@/contexts/TicketContext';
import { Sidebar } from './Sidebar';
import { DashboardContent } from './DashboardContent';
import { TicketsView } from './TicketsView';
import { SettingsView } from './SettingsView';
import { CreateTicketModal } from './CreateTicketModal';

type NavView = 'dashboard' | 'tickets' | 'create' | 'settings';

export function Dashboard() {
  const { user } = useAuth();
  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [showCreateModal, setShowCreateModal] = useState(false);

  if (!user) return null;

  const handleNavigate = (view: NavView) => {
    if (view === 'create') {
      setShowCreateModal(true);
    } else {
      setActiveView(view);
    }
  };

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardContent />;
      case 'tickets':
        return <TicketsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardContent />;
    }
  };

  return (
    <TicketProvider>
      <div className="min-h-screen flex bg-background">
        <Sidebar activeView={activeView} onNavigate={handleNavigate} />
        <main className="flex-1 ml-64 overflow-auto min-h-screen">
          {renderContent()}
        </main>
        {showCreateModal && (
          <CreateTicketModal 
            isOpen={showCreateModal} 
            onClose={() => setShowCreateModal(false)} 
          />
        )}
      </div>
    </TicketProvider>
  );
}
