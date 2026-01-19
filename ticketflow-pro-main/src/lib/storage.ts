import { openDB, DBSchema, IDBPDatabase } from 'idb';
import type { Ticket, TicketFilters, User, AppPreferences } from '@/types/ticket';

// IndexedDB Schema
interface TicketDBSchema extends DBSchema {
  tickets: {
    key: string;
    value: Ticket;
    indexes: {
      'by-status': string;
      'by-priority': string;
      'by-createdBy': string;
      'by-assignedTo': string;
      'by-createdAt': string;
    };
  };
}

const DB_NAME = 'TicketManagementDB';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<TicketDBSchema> | null = null;

// Initialize IndexedDB
export async function initDB(): Promise<IDBPDatabase<TicketDBSchema>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<TicketDBSchema>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      const ticketStore = db.createObjectStore('tickets', { keyPath: 'id' });
      ticketStore.createIndex('by-status', 'status');
      ticketStore.createIndex('by-priority', 'priority');
      ticketStore.createIndex('by-createdBy', 'createdBy');
      ticketStore.createIndex('by-assignedTo', 'assignedTo');
      ticketStore.createIndex('by-createdAt', 'createdAt');
    },
  });

  return dbInstance;
}

// Ticket Operations (IndexedDB)
export async function getAllTickets(): Promise<Ticket[]> {
  const db = await initDB();
  return db.getAll('tickets');
}

export async function getTicketById(id: string): Promise<Ticket | undefined> {
  const db = await initDB();
  return db.get('tickets', id);
}

export async function saveTicket(ticket: Ticket): Promise<void> {
  const db = await initDB();
  await db.put('tickets', ticket);
}

export async function deleteTicket(id: string): Promise<void> {
  const db = await initDB();
  await db.delete('tickets', id);
}

export async function getTicketsByUser(userId: string): Promise<Ticket[]> {
  const db = await initDB();
  return db.getAllFromIndex('tickets', 'by-createdBy', userId);
}

export async function getTicketsByAssignee(userId: string): Promise<Ticket[]> {
  const db = await initDB();
  return db.getAllFromIndex('tickets', 'by-assignedTo', userId);
}

// LocalStorage Operations (Session data, filters)
const STORAGE_KEYS = {
  CURRENT_USER: 'ticket_system_current_user',
  FILTERS: 'ticket_system_filters',
  PREFERENCES: 'ticket_system_preferences',
} as const;

export function getCurrentUser(): User | null {
  const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return data ? JSON.parse(data) : null;
}

export function setCurrentUser(user: User | null): void {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
}

export function getFilters(): TicketFilters {
  const data = localStorage.getItem(STORAGE_KEYS.FILTERS);
  return data
    ? JSON.parse(data)
    : {
        status: 'all',
        priority: 'all',
        dateFrom: '',
        dateTo: '',
        searchQuery: '',
      };
}

export function setFilters(filters: TicketFilters): void {
  localStorage.setItem(STORAGE_KEYS.FILTERS, JSON.stringify(filters));
}

// Shared Storage (Preferences across tabs/sessions)
export function getPreferences(): AppPreferences {
  const data = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
  return data
    ? JSON.parse(data)
    : {
        sidebarCollapsed: false,
        ticketsPerPage: 10,
      };
}

export function setPreferences(preferences: AppPreferences): void {
  localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(preferences));
  // Dispatch storage event for cross-tab sync
  window.dispatchEvent(new StorageEvent('storage', {
    key: STORAGE_KEYS.PREFERENCES,
    newValue: JSON.stringify(preferences),
  }));
}

// Generate unique ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
