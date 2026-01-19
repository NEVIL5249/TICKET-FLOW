import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import type { Ticket, TicketFilters, DashboardStats, TicketResponse, TicketPriority, TicketStatus } from '@/types/ticket';
import { getAllTickets, saveTicket, getFilters, setFilters as saveFilters, generateId } from '@/lib/storage';
import { useAuth } from './AuthContext';

interface TicketContextType {
  tickets: Ticket[];
  filteredTickets: Ticket[];
  filters: TicketFilters;
  stats: DashboardStats;
  isLoading: boolean;
  createTicket: (title: string, description: string, priority: TicketPriority) => Promise<Ticket>;
  updateTicketStatus: (ticketId: string, status: TicketStatus) => Promise<void>;
  assignTicket: (ticketId: string, assigneeId: string, assigneeName: string) => Promise<void>;
  addResponse: (ticketId: string, message: string) => Promise<void>;
  setFilters: (filters: TicketFilters) => void;
  refreshTickets: () => Promise<void>;
}

const TicketContext = createContext<TicketContextType | undefined>(undefined);

export function TicketProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [filters, setFiltersState] = useState<TicketFilters>(getFilters());
  const [isLoading, setIsLoading] = useState(true);

  const refreshTickets = useCallback(async () => {
    setIsLoading(true);
    try {
      const allTickets = await getAllTickets();
      setTickets(allTickets);
    } catch (error) {
      console.error('Failed to load tickets:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshTickets();
  }, [refreshTickets]);

  // Filter tickets based on user role and filters
  const filteredTickets = React.useMemo(() => {
    if (!user) return [];

    let result = tickets;

    // Role-based filtering
    if (user.role === 'user') {
      result = result.filter(t => t.createdBy === user.id);
    } else if (user.role === 'vendor') {
      // Vendors see tickets created by users (not assigned to admin yet or assigned to them)
      result = result.filter(t => 
        t.createdBy.startsWith('user') || t.assignedTo === user.id
      );
    } else if (user.role === 'admin') {
      // Admins see tickets assigned to them
      result = result.filter(t => t.assignedTo === user.id || t.status !== 'open');
    }

    // Apply filters
    if (filters.status !== 'all') {
      result = result.filter(t => t.status === filters.status);
    }

    if (filters.priority !== 'all') {
      result = result.filter(t => t.priority === filters.priority);
    }

    if (filters.dateFrom) {
      const fromDate = new Date(filters.dateFrom);
      result = result.filter(t => new Date(t.createdAt) >= fromDate);
    }

    if (filters.dateTo) {
      const toDate = new Date(filters.dateTo);
      toDate.setHours(23, 59, 59, 999);
      result = result.filter(t => new Date(t.createdAt) <= toDate);
    }

    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      result = result.filter(t => 
        t.title.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.id.toLowerCase().includes(query)
      );
    }

    // Sort by created date (newest first)
    return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [tickets, filters, user]);

  // Calculate stats
  const stats: DashboardStats = React.useMemo(() => {
    const relevantTickets = user?.role === 'user' 
      ? tickets.filter(t => t.createdBy === user.id)
      : filteredTickets;

    return {
      total: relevantTickets.length,
      open: relevantTickets.filter(t => t.status === 'open').length,
      assigned: relevantTickets.filter(t => t.status === 'assigned').length,
      inProgress: relevantTickets.filter(t => t.status === 'in_progress').length,
      resolved: relevantTickets.filter(t => t.status === 'resolved').length,
      cancelled: relevantTickets.filter(t => t.status === 'cancelled').length,
      highPriority: relevantTickets.filter(t => t.priority === 'high').length,
      criticalPriority: relevantTickets.filter(t => t.priority === 'critical').length,
    };
  }, [tickets, filteredTickets, user]);

  const createTicket = async (title: string, description: string, priority: TicketPriority): Promise<Ticket> => {
    if (!user) throw new Error('User not authenticated');

    const newTicket: Ticket = {
      id: generateId(),
      title,
      description,
      priority,
      status: 'open',
      createdBy: user.id,
      createdByName: user.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      responses: [],
    };

    await saveTicket(newTicket);
    await refreshTickets();
    return newTicket;
  };

  const updateTicketStatus = async (ticketId: string, status: TicketStatus): Promise<void> => {
    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket) throw new Error('Ticket not found');

    const updatedTicket: Ticket = {
      ...ticket,
      status,
      updatedAt: new Date().toISOString(),
    };

    await saveTicket(updatedTicket);
    await refreshTickets();
  };

  const assignTicket = async (ticketId: string, assigneeId: string, assigneeName: string): Promise<void> => {
    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket) throw new Error('Ticket not found');

    const updatedTicket: Ticket = {
      ...ticket,
      assignedTo: assigneeId,
      assignedToName: assigneeName,
      status: 'assigned',
      updatedAt: new Date().toISOString(),
    };

    await saveTicket(updatedTicket);
    await refreshTickets();
  };

  const addResponse = async (ticketId: string, message: string): Promise<void> => {
    if (!user) throw new Error('User not authenticated');

    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket) throw new Error('Ticket not found');

    const response: TicketResponse = {
      id: generateId(),
      ticketId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      message,
      createdAt: new Date().toISOString(),
    };

    const updatedTicket: Ticket = {
      ...ticket,
      responses: [...ticket.responses, response],
      updatedAt: new Date().toISOString(),
    };

    await saveTicket(updatedTicket);
    await refreshTickets();
  };

  const setFilters = (newFilters: TicketFilters) => {
    setFiltersState(newFilters);
    saveFilters(newFilters);
  };

  return (
    <TicketContext.Provider value={{
      tickets,
      filteredTickets,
      filters,
      stats,
      isLoading,
      createTicket,
      updateTicketStatus,
      assignTicket,
      addResponse,
      setFilters,
      refreshTickets,
    }}>
      {children}
    </TicketContext.Provider>
  );
}

export function useTickets() {
  const context = useContext(TicketContext);
  if (context === undefined) {
    throw new Error('useTickets must be used within a TicketProvider');
  }
  return context;
}
