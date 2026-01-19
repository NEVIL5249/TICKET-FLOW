export type UserRole = 'user' | 'vendor' | 'admin';

export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';

export type TicketStatus = 'open' | 'assigned' | 'in_progress' | 'resolved' | 'cancelled';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface TicketResponse {
  id: string;
  ticketId: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  message: string;
  createdAt: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdBy: string;
  createdByName: string;
  assignedTo?: string;
  assignedToName?: string;
  createdAt: string;
  updatedAt: string;
  responses: TicketResponse[];
}

export interface TicketFilters {
  status: TicketStatus | 'all';
  priority: TicketPriority | 'all';
  dateFrom: string;
  dateTo: string;
  searchQuery: string;
}

export interface DashboardStats {
  total: number;
  open: number;
  assigned: number;
  inProgress: number;
  resolved: number;
  cancelled: number;
  highPriority: number;
  criticalPriority: number;
}

export interface AppPreferences {
  sidebarCollapsed: boolean;
  ticketsPerPage: number;
}

// Mock users for authentication
export const MOCK_USERS: User[] = [
  { id: 'user-1', name: 'John Doe', email: 'user@demo.com', role: 'user' },
  { id: 'vendor-1', name: 'Sarah Wilson', email: 'vendor@demo.com', role: 'vendor' },
  { id: 'admin-1', name: 'Michael Chen', email: 'admin@demo.com', role: 'admin' },
];
