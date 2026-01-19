import React, { useState } from 'react';
import { useTickets } from '@/contexts/TicketContext';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Ticket as TicketIcon, 
  Clock, 
  User, 
  MessageSquare,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Loader2
} from 'lucide-react';
import { TicketDetailModal } from './TicketDetailModal';
import type { Ticket, TicketPriority, TicketStatus } from '@/types/ticket';

const priorityConfig: Record<TicketPriority, { label: string; className: string }> = {
  low: { label: 'Low', className: 'bg-success/10 text-success border-success/20' },
  medium: { label: 'Medium', className: 'bg-warning/10 text-warning border-warning/20' },
  high: { label: 'High', className: 'bg-orange-500/10 text-orange-500 border-orange-500/20' },
  critical: { label: 'Critical', className: 'bg-destructive/10 text-destructive border-destructive/20' },
};

const statusConfig: Record<TicketStatus, { label: string; className: string; icon: React.ElementType }> = {
  open: { label: 'Open', className: 'bg-primary/10 text-primary border-primary/20', icon: Clock },
  assigned: { label: 'Assigned', className: 'bg-purple-500/10 text-purple-500 border-purple-500/20', icon: User },
  in_progress: { label: 'In Progress', className: 'bg-warning/10 text-warning border-warning/20', icon: Loader2 },
  resolved: { label: 'Resolved', className: 'bg-success/10 text-success border-success/20', icon: CheckCircle2 },
  cancelled: { label: 'Cancelled', className: 'bg-muted text-muted-foreground border-border', icon: XCircle },
};

export function TicketList() {
  const { filteredTickets, isLoading } = useTickets();
  const { user } = useAuth();
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  if (isLoading) {
    return (
      <Card className="shadow-card">
        <CardContent className="p-8 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
          <p className="mt-2 text-muted-foreground">Loading tickets...</p>
        </CardContent>
      </Card>
    );
  }

  if (filteredTickets.length === 0) {
    return (
      <Card className="shadow-card">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            <TicketIcon className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-lg text-foreground">No tickets found</h3>
          <p className="text-muted-foreground mt-1">
            {user?.role === 'user'
              ? "You haven't created any tickets yet."
              : 'No tickets match your current filters.'}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <TicketIcon className="w-5 h-5 text-primary" />
            Tickets
            <Badge variant="secondary" className="ml-2">
              {filteredTickets.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {filteredTickets.map((ticket) => (
              <TicketRow
                key={ticket.id}
                ticket={ticket}
                onClick={() => setSelectedTicket(ticket)}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      <TicketDetailModal
        ticket={selectedTicket}
        onClose={() => setSelectedTicket(null)}
      />
    </>
  );
}

interface TicketRowProps {
  ticket: Ticket;
  onClick: () => void;
}

function TicketRow({ ticket, onClick }: TicketRowProps) {
  const priority = priorityConfig[ticket.priority];
  const status = statusConfig[ticket.status];
  const StatusIcon = status.icon;

  return (
    <button
      onClick={onClick}
      className="w-full px-4 py-4 hover:bg-secondary/50 transition-colors text-left flex items-center gap-4 group"
    >
      {/* Priority Indicator */}
      <div className={`w-1 h-12 rounded-full ${
        ticket.priority === 'critical' ? 'bg-destructive' :
        ticket.priority === 'high' ? 'bg-orange-500' :
        ticket.priority === 'medium' ? 'bg-warning' : 'bg-success'
      }`} />

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-foreground truncate group-hover:text-primary transition-colors">
              {ticket.title}
            </h4>
            <p className="text-sm text-muted-foreground truncate mt-0.5">
              {ticket.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <User className="w-3 h-3" />
            {ticket.createdByName}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {new Date(ticket.createdAt).toLocaleDateString()}
          </span>
          {ticket.responses.length > 0 && (
            <span className="flex items-center gap-1">
              <MessageSquare className="w-3 h-3" />
              {ticket.responses.length}
            </span>
          )}
        </div>
      </div>

      {/* Badges */}
      <div className="flex items-center gap-2">
        <Badge variant="outline" className={priority.className}>
          {priority.label}
        </Badge>
        <Badge variant="outline" className={`${status.className} flex items-center gap-1`}>
          <StatusIcon className="w-3 h-3" />
          {status.label}
        </Badge>
      </div>

      {/* Arrow */}
      <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
    </button>
  );
}
