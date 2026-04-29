'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { NavigationDrawer } from '@/components/navigation-drawer';
import { Menu, Bell } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();

  const handleMenuClick = () => {
    setIsDrawerOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="glass sticky top-0 z-30 border-b border-border">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <button
              onClick={handleMenuClick}
              className="p-2 rounded-lg hover:bg-muted transition-colors"
              aria-label="Menu"
            >
              <Menu className="w-6 h-6 text-foreground" />
            </button>
            <h1 className="text-xl font-semibold text-foreground">
              {pathname === '/dashboard' && 'Tableau de bord'}
              {pathname === '/dashboard/transactions' && 'Transactions'}
              {pathname === '/dashboard/debts' && 'Dettes & Emprunts'}
              {pathname === '/dashboard/reports' && 'Rapports'}
              {pathname === '/dashboard/tasks' && 'Tâches'}
              {pathname === '/dashboard/ai' && 'IA Assistant'}
              {pathname === '/dashboard/notifications' && 'Notifications'}
              {pathname === '/dashboard/settings' && 'Paramètres'}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push('/dashboard/notifications')}
              className="p-2 rounded-lg hover:bg-muted transition-colors relative"
              aria-label="Notifications"
            >
              <Bell className="w-6 h-6 text-foreground" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-4 md:p-6">
        {children}
      </main>

      {/* Navigation Drawer */}
      <NavigationDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        currentPath={pathname}
      />
    </div>
  );
}
