import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useTickets } from '@/contexts/TicketContext';
import { StatsCards, PriorityStats } from './StatsCards';
import { TicketFilters } from './TicketFilters';
import { TicketList } from './TicketList';
import { CreateTicketModal } from './CreateTicketModal';
import { Button } from '@/components/ui/button';
import { FileDown, RefreshCw } from 'lucide-react';
import { generateTicketReport } from '@/lib/pdfGenerator';
import { toast } from 'sonner';

export function DashboardContent() {
  const { user } = useAuth();
  const { filteredTickets, stats, refreshTickets } = useTickets();

  if (!user) return null;

  const handleDownloadReport = () => {
    if (filteredTickets.length === 0) {
      toast.error('No tickets to export');
      return;
    }

    try {
      generateTicketReport(filteredTickets, stats, user.name);
      toast.success('Report downloaded!', {
        description: 'Your PDF report has been generated successfully.',
      });
    } catch (error) {
      toast.error('Failed to generate report');
    }
  };

  const handleRefresh = async () => {
    await refreshTickets();
    toast.success('Tickets refreshed');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user.name}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          {user.role === 'user' && <CreateTicketModal />}
          {user.role !== 'user' && (
            <Button 
              variant="outline" 
              onClick={handleDownloadReport}
              className="border-primary text-primary hover:bg-primary/10"
            >
              <FileDown className="w-4 h-4 mr-2" />
              Download Report
            </Button>
          )}
        </div>
      </div>

      {/* Stats */}
      <StatsCards />

      {/* Priority Stats for non-users */}
      {user.role !== 'user' && <PriorityStats />}

      {/* Filters */}
      <TicketFilters />

      {/* Ticket List */}
      <TicketList />
    </div>
  );
}
