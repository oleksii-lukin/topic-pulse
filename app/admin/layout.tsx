'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { HugeiconsIcon } from '@hugeicons/react';
import { useLocalStorage } from 'usehooks-ts';
import {
  BotIcon,
  Calendar03Icon,
  BookOpen01Icon,
  DatabaseIcon,
  Settings02Icon,
  ArrowLeft01Icon,
  LockIcon,
  TrendingUp,
  SparklesIcon,
  PanelRightOpenIcon,
  PanelRightCloseIcon,
} from '@hugeicons/core-free-icons';

interface NavItemProps {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active?: boolean;
  collapsed?: boolean;
}

function NavItem({ href, icon, label, active, collapsed = false }: NavItemProps) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-4 py-3 transition-all ${active
          ? 'bg-primary text-primary-foreground'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
        } ${collapsed ? 'justify-center' : ''}`}
      title={collapsed ? label : undefined}
    >
      <div className={collapsed ? 'flex items-center justify-center' : ''}>
        <HugeiconsIcon icon={icon} className="size-5 shrink-0" />
      </div>
      {!collapsed && <span className="font-bold text-sm tracking-tight">{label}</span>}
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
  const [sidebarCollapsed, setSidebarCollapsed] = useLocalStorage('admin-sidebar-collapsed', false);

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
        <aside className={`fixed bg-background border-r border-border transition-all duration-300 ease-in-out z-10 ${
          sidebarCollapsed ? 'w-16' : 'w-64'
        }`}>
          {/* Header */}
          <div className="border-b border-border">
            {sidebarCollapsed ? (
              <div>
                <button
                  onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                  className="flex items-center justify-center gap-3 px-4 py-3 transition-all text-muted-foreground hover:bg-muted hover:text-foreground w-full"
                  title="Expand sidebar"
                >
                  <HugeiconsIcon icon={PanelRightCloseIcon} className="size-5 shrink-0" />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between pl-6">
                <div className="overflow-hidden">
                  <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-0.5 whitespace-nowrap">Admin Panel</p>
                  <h3 className="text-sm font-black text-foreground whitespace-nowrap">Content Control</h3>
                </div>
                <button
                  onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                  className="flex items-center gap-3 px-4 py-3 transition-all text-muted-foreground hover:bg-muted hover:text-foreground"
                  title="Collapse sidebar"
                >
                  <HugeiconsIcon icon={PanelRightOpenIcon} className="size-5 shrink-0" />
                </button>
              </div>
            )}
          </div>

          <nav className="flex flex-col flex-1 space-y-0.5 overflow-y-auto items-left">
            <NavItem href="/admin/calendar" icon={Calendar03Icon} label="Calendar" active={pathname === '/admin/calendar'} collapsed={sidebarCollapsed} />
            <NavItem href="/admin/holidays" icon={Calendar03Icon} label="Holidays" active={pathname === '/admin/holidays'} collapsed={sidebarCollapsed} />
            <NavItem href="/admin/topics" icon={BookOpen01Icon} label="Topics" active={pathname === '/admin/topics'} collapsed={sidebarCollapsed} />
            <NavItem href="/admin/interests" icon={TrendingUp} label="Interest Insights" active={pathname === '/admin/interests'} collapsed={sidebarCollapsed} />
            <NavItem href="/admin/interest-processor" icon={SparklesIcon} label="Interest Processor" active={pathname === '/admin/interest-processor'} collapsed={sidebarCollapsed} />
            <NavItem href="/admin/cache" icon={DatabaseIcon} label="Cache Stats" active={pathname === '/admin/cache'} collapsed={sidebarCollapsed} />
            <NavItem href="/admin/simulation" icon={BotIcon} label="Simulation" active={pathname === '/admin/simulation'} collapsed={sidebarCollapsed} />
            <NavItem href="/admin/settings" icon={Settings02Icon} label="Settings" active={pathname === '/admin/settings'} collapsed={sidebarCollapsed} />
          </nav>

          {/* Back to App */}
          <div className="p-4 border-t border-border">
            <Link
              href="/dashboard"
              className={`flex items-center gap-2 px-3 py-2.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-sm font-medium ${
                sidebarCollapsed ? 'justify-center' : ''
              }`}
              title={sidebarCollapsed ? 'Back to App' : undefined}
            >
              <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
              {!sidebarCollapsed && <span>Back to App</span>}
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <main className={`flex-1 p-8 transition-all duration-300 ease-in-out ${
          sidebarCollapsed ? 'ml-16' : 'ml-64'
        }`}>
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
