import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useTickets } from '@/contexts/TicketContext';
import { MOCK_USERS } from '@/types/ticket';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  User, 
  Clock, 
  MessageSquare, 
  Send, 
  CheckCircle2,
  XCircle,
  UserPlus,
  AlertTriangle
} from 'lucide-react';
import { toast } from 'sonner';
import type { Ticket, TicketPriority, TicketStatus } from '@/types/ticket';

const priorityConfig: Record<TicketPriority, { label: string; className: string }> = {
  low: { label: 'Low', className: 'bg-success/10 text-success' },
  medium: { label: 'Medium', className: 'bg-warning/10 text-warning' },
  high: { label: 'High', className: 'bg-orange-500/10 text-orange-500' },
  critical: { label: 'Critical', className: 'bg-destructive/10 text-destructive' },
};

const statusConfig: Record<TicketStatus, { label: string; className: string }> = {
  open: { label: 'Open', className: 'bg-primary/10 text-primary' },
  assigned: { label: 'Assigned', className: 'bg-purple-500/10 text-purple-500' },
  in_progress: { label: 'In Progress', className: 'bg-warning/10 text-warning' },
  resolved: { label: 'Resolved', className: 'bg-success/10 text-success' },
  cancelled: { label: 'Cancelled', className: 'bg-muted text-muted-foreground' },
};

interface TicketDetailModalProps {
  ticket: Ticket | null;
  onClose: () => void;
}

export function TicketDetailModal({ ticket, onClose }: TicketDetailModalProps) {
  const { user } = useAuth();
  const { updateTicketStatus, assignTicket, addResponse } = useTickets();
  const [responseText, setResponseText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!ticket || !user) return null;

  const priority = priorityConfig[ticket.priority];
  const status = statusConfig[ticket.status];

  const canRespond = user.role !== 'user' || 
    (user.role === 'user' && ticket.responses.length > 0);
  
  const canAssign = user.role === 'vendor' && ticket.status === 'open';
  const canResolve = user.role !== 'user' && ticket.status !== 'resolved' && ticket.status !== 'cancelled';
  const canCancel = user.role !== 'user' && ticket.status !== 'resolved' && ticket.status !== 'cancelled';

  const admins = MOCK_USERS.filter(u => u.role === 'admin');

  const handleAssign = async (adminId: string) => {
    const admin = admins.find(a => a.id === adminId);
    if (!admin) return;

    setIsSubmitting(true);
    try {
      await assignTicket(ticket.id, admin.id, admin.name);
      toast.success('Ticket assigned', {
        description: `Ticket has been assigned to ${admin.name}`,
      });
    } catch (error) {
      toast.error('Failed to assign ticket');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (newStatus: TicketStatus) => {
    setIsSubmitting(true);
    try {
      await updateTicketStatus(ticket.id, newStatus);
      toast.success('Status updated', {
        description: `Ticket status changed to ${statusConfig[newStatus].label}`,
      });
      if (newStatus === 'resolved' || newStatus === 'cancelled') {
        onClose();
      }
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResponse = async () => {
    if (!responseText.trim()) return;

    setIsSubmitting(true);
    try {
      await addResponse(ticket.id, responseText);
      setResponseText('');
      toast.success('Response sent', {
        description: 'Your response has been added to the ticket.',
      });
    } catch (error) {
      toast.error('Failed to send response');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter responses based on user role
  const visibleResponses = user.role === 'user'
    ? ticket.responses.filter(r => r.userRole !== 'user')
    : ticket.responses;

  return (
    <Dialog open={!!ticket} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <div className={`w-1.5 h-full rounded-full ${
              ticket.priority === 'critical' ? 'bg-destructive' :
              ticket.priority === 'high' ? 'bg-orange-500' :
              ticket.priority === 'medium' ? 'bg-warning' : 'bg-success'
            }`} />
            <div className="flex-1">
              <DialogTitle className="text-xl">{ticket.title}</DialogTitle>
              <div className="flex items-center gap-2 mt-2">
                <Badge className={priority.className}>{priority.label}</Badge>
                <Badge className={status.className}>{status.label}</Badge>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-6 py-4">
          {/* Ticket Info */}
          <div className="space-y-3 text-sm">
            <p className="text-foreground">{ticket.description}</p>
            <div className="flex flex-wrap gap-4 text-muted-foreground">
              <span className="flex items-center gap-1">
                <User className="w-4 h-4" />
                Created by {ticket.createdByName}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {new Date(ticket.createdAt).toLocaleString()}
              </span>
              {ticket.assignedToName && (
                <span className="flex items-center gap-1">
                  <UserPlus className="w-4 h-4" />
                  Assigned to {ticket.assignedToName}
                </span>
              )}
            </div>
          </div>

          {/* Actions for Vendor/Admin */}
          {user.role !== 'user' && (
            <div className="flex flex-wrap gap-2 p-4 bg-secondary/50 rounded-lg">
              {canAssign && (
                <div className="flex items-center gap-2">
                  <Label className="text-sm">Assign to:</Label>
                  <Select onValueChange={handleAssign} disabled={isSubmitting}>
                    <SelectTrigger className="w-[180px] h-9">
                      <SelectValue placeholder="Select admin" />
                    </SelectTrigger>
                    <SelectContent>
                      {admins.map(admin => (
                        <SelectItem key={admin.id} value={admin.id}>
                          {admin.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              {canResolve && (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-success border-success hover:bg-success/10"
                  onClick={() => handleStatusChange('resolved')}
                  disabled={isSubmitting}
                >
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                  Resolve
                </Button>
              )}
              {canCancel && (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-destructive border-destructive hover:bg-destructive/10"
                  onClick={() => handleStatusChange('cancelled')}
                  disabled={isSubmitting}
                >
                  <XCircle className="w-4 h-4 mr-1" />
                  Cancel
                </Button>
              )}
              {ticket.status === 'assigned' && (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-warning border-warning hover:bg-warning/10"
                  onClick={() => handleStatusChange('in_progress')}
                  disabled={isSubmitting}
                >
                  <AlertTriangle className="w-4 h-4 mr-1" />
                  Mark In Progress
                </Button>
              )}
            </div>
          )}

          {/* Responses */}
          <div>
            <h4 className="font-medium flex items-center gap-2 mb-3">
              <MessageSquare className="w-4 h-4" />
              Responses ({visibleResponses.length})
            </h4>
            
            {visibleResponses.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No responses yet
              </p>
            ) : (
              <div className="space-y-3">
                {visibleResponses.map(response => (
                  <div
                    key={response.id}
                    className={`p-3 rounded-lg ${
                      response.userId === user.id
                        ? 'bg-primary/10 ml-8'
                        : 'bg-secondary mr-8'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm text-foreground">
                        {response.userName}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {response.userRole}
                      </Badge>
                      <span className="text-xs text-muted-foreground ml-auto">
                        {new Date(response.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-foreground">{response.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Response Input */}
          {canRespond && (
            <div className="space-y-2">
              <Label>Add Response</Label>
              <div className="flex gap-2">
                <Textarea
                  placeholder="Type your response..."
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  className="min-h-[80px]"
                />
              </div>
              <Button
                onClick={handleResponse}
                disabled={!responseText.trim() || isSubmitting}
                className="gradient-primary"
              >
                <Send className="w-4 h-4 mr-2" />
                Send Response
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
