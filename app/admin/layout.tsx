'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Calendar03Icon,
  BookOpen01Icon,
  DatabaseIcon,
  Settings02Icon,
  ArrowLeft01Icon,
  LockIcon,
  TrendingUp,
  SparklesIcon,
} from '@hugeicons/core-free-icons';

interface NavItemProps {
  href: string;
  icon: any;
  label: string;
  active?: boolean;
}

function NavItem({ href, icon, label, active }: NavItemProps) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-4 py-3 transition-all ${active
          ? 'bg-primary text-primary-foreground'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
        }`}
    >
      <HugeiconsIcon icon={icon} className="size-5 shrink-0" />
      <span className="font-bold text-sm tracking-tight">{label}</span>
    </Link>
  );
}

function AccessDenied() {
  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <div className="text-center space-y-4 max-w-sm">
        <div className="flex justify-center">
          <div className="size-16 bg-destructive/10 flex items-center justify-center">
            <HugeiconsIcon icon={LockIcon} className="size-8 text-destructive" />
          </div>
        </div>
        <h1 className="text-2xl font-black text-foreground">Access Denied</h1>
        <p className="text-muted-foreground text-sm">
          This area is restricted to admins only. If you believe this is an error, contact the platform owner.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/90 transition-colors"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const currentUser = useQuery(api.users.currentUser);

  // Loading state
  if (currentUser === undefined) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="size-8 border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  // Access guard — must be admin role
  if (!currentUser || currentUser.role !== 'admin') {
    return <AccessDenied />;
  }

  return (
    <div className="min-h-screen bg-muted/20 font-sans antialiased text-foreground">
      <div className="flex">
        {/* Admin Sidebar */}
        <aside className="fixed left-0 top-16 w-64 bg-background border-r border-border h-[calc(100vh-4rem)]">
          {/* Header */}
          <div className="px-6 py-5 border-b border-border">
            <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-0.5">Admin Panel</p>
            <h3 className="text-sm font-black text-foreground">Content Control</h3>
          </div>

          <nav className="flex-1 py-4 space-y-0.5 overflow-y-auto">
            <NavItem href="/admin/calendar" icon={Calendar03Icon} label="Calendar" active={pathname === '/admin/calendar'} />
            <NavItem href="/admin/topics" icon={BookOpen01Icon} label="Topics" active={pathname === '/admin/topics'} />
            <NavItem href="/admin/interests" icon={TrendingUp} label="Interest Insights" active={pathname === '/admin/interests'} />
            <NavItem href="/admin/interest-processor" icon={SparklesIcon} label="Interest Processor" active={pathname === '/admin/interest-processor'} />
            <NavItem href="/admin/cache" icon={DatabaseIcon} label="Cache Stats" active={pathname === '/admin/cache'} />
            <NavItem href="/admin/settings" icon={Settings02Icon} label="Settings" active={pathname === '/admin/settings'} />
          </nav>

          {/* Back to App */}
          <div className="p-4 border-t border-border">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 px-3 py-2.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-sm font-medium"
            >
              <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
              Back to App
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 ml-64 p-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
