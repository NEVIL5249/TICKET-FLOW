import React from 'react';
import { useTickets } from '@/contexts/TicketContext';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Ticket, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle,
  ArrowUpRight,
  Users
} from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ElementType;
  trend?: string;
  variant: 'primary' | 'warning' | 'success' | 'danger' | 'info';
}

const variantStyles = {
  primary: {
    bg: 'bg-primary/10',
    icon: 'text-primary',
    accent: 'gradient-primary',
  },
  warning: {
    bg: 'bg-warning/10',
    icon: 'text-warning',
    accent: 'gradient-warning',
  },
  success: {
    bg: 'bg-success/10',
    icon: 'text-success',
    accent: 'gradient-success',
  },
  danger: {
    bg: 'bg-destructive/10',
    icon: 'text-destructive',
    accent: 'gradient-danger',
  },
  info: {
    bg: 'bg-info/10',
    icon: 'text-info',
    accent: 'bg-info',
  },
};

function StatCard({ title, value, icon: Icon, trend, variant }: StatCardProps) {
  const styles = variantStyles[variant];

  return (
    <Card className="shadow-card hover:shadow-card-hover transition-shadow overflow-hidden">
      <CardContent className="p-0">
        <div className="flex items-stretch">
          <div className={`w-1.5 ${styles.accent}`} />
          <div className="flex-1 p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{title}</p>
                <p className="text-3xl font-bold mt-1 text-foreground">{value}</p>
                {trend && (
                  <div className="flex items-center gap-1 mt-2 text-xs text-success">
                    <ArrowUpRight className="w-3 h-3" />
                    {trend}
                  </div>
                )}
              </div>
              <div className={`p-3 rounded-xl ${styles.bg}`}>
                <Icon className={`w-6 h-6 ${styles.icon}`} />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function StatsCards() {
  const { stats } = useTickets();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Total Tickets"
        value={stats.total}
        icon={Ticket}
        variant="primary"
      />
      <StatCard
        title="Open"
        value={stats.open}
        icon={Clock}
        variant="warning"
      />
      <StatCard
        title="In Progress"
        value={stats.inProgress}
        icon={Users}
        variant="info"
      />
      <StatCard
        title="Resolved"
        value={stats.resolved}
        icon={CheckCircle2}
        variant="success"
      />
    </div>
  );
}

export function PriorityStats() {
  const { stats } = useTickets();

  return (
    <div className="grid grid-cols-2 gap-4">
      <StatCard
        title="High Priority"
        value={stats.highPriority}
        icon={AlertTriangle}
        variant="warning"
      />
      <StatCard
        title="Critical"
        value={stats.criticalPriority}
        icon={XCircle}
        variant="danger"
      />
    </div>
  );
}
