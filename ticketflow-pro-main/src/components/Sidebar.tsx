import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { 
  Ticket, 
  LayoutDashboard, 
  Plus, 
  LogOut, 
  User, 
  Settings,
  Users,
  Shield,
  Wrench
} from 'lucide-react';

const roleIcons = {
  user: Users,
  vendor: Wrench,
  admin: Shield,
};

const roleColors = {
  user: 'bg-primary/20 text-primary',
  vendor: 'bg-warning/20 text-warning',
  admin: 'bg-success/20 text-success',
};

type NavView = 'dashboard' | 'tickets' | 'create' | 'settings';

interface SidebarProps {
  activeView: NavView;
  onNavigate: (view: NavView) => void;
}

export function Sidebar({ activeView, onNavigate }: SidebarProps) {
  const { user, logout } = useAuth();

  if (!user) return null;

  const RoleIcon = roleIcons[user.role];

  return (
    <aside className="w-64 h-screen bg-sidebar text-sidebar-foreground flex flex-col fixed left-0 top-0 z-40">
      {/* Logo */}
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sidebar-primary flex items-center justify-center">
            <Ticket className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-sidebar-foreground">TicketFlow</h1>
            <p className="text-xs text-sidebar-foreground/60">Management System</p>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-sidebar-accent">
          <div className="w-10 h-10 rounded-full bg-sidebar-primary flex items-center justify-center">
            <User className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate text-sidebar-foreground">{user.name}</p>
            <div className="flex items-center gap-1.5">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${roleColors[user.role]}`}>
                <RoleIcon className="w-3 h-3" />
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <NavItem 
          icon={LayoutDashboard} 
          label="Dashboard" 
          active={activeView === 'dashboard'} 
          onClick={() => onNavigate('dashboard')}
        />
        {user.role === 'user' && (
          <NavItem 
            icon={Plus} 
            label="Create Ticket" 
            active={activeView === 'create'}
            onClick={() => onNavigate('create')}
          />
        )}
        <NavItem 
          icon={Ticket} 
          label="All Tickets" 
          active={activeView === 'tickets'}
          onClick={() => onNavigate('tickets')}
        />
        <NavItem 
          icon={Settings} 
          label="Settings" 
          active={activeView === 'settings'}
          onClick={() => onNavigate('settings')}
        />
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-sidebar-border">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-sidebar-foreground/80 hover:text-sidebar-foreground hover:bg-sidebar-accent"
          onClick={logout}
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </Button>
      </div>
    </aside>
  );
}

interface NavItemProps {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  onClick: () => void;
}

function NavItem({ icon: Icon, label, active, onClick }: NavItemProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
        active
          ? 'bg-sidebar-primary text-sidebar-primary-foreground'
          : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent'
      }`}
    >
      <Icon className="w-5 h-5" />
      {label}
    </button>
  );
}
