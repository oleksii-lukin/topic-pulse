import { Badge } from '@/components/ui/badge';

export function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, 'default' | 'secondary' | 'outline'> = {
    pending: 'secondary',
    approved: 'default',
    discarded: 'outline',
  };
  return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
}

export function Metric({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string | number;
  highlight?: boolean;
}) {
  return (
    <div>
      <p className="text-xs text-muted-foreground uppercase font-bold">
        {label}
      </p>
      <p
        className={`text-lg font-black ${
          highlight ? 'text-amber-500' : ''
        }`}
      >
        {value}
      </p>
    </div>
  );
}

export function formatCronTime(ts: number): string {
  const d = new Date(ts);
  const now = Date.now();
  const diff = ts - now;
  if (diff > 0 && diff < 86400000) {
    const mins = Math.round(diff / 60000);
    if (mins < 60) return `in ${mins}m (${d.toLocaleTimeString()})`;
    return `in ${Math.round(mins / 60)}h (${d.toLocaleTimeString()})`;
  }
  return d.toLocaleTimeString();
}

export function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 1000) return 'now';
  if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}
