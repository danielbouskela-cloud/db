/**
 * Protected Dashboard Page Template
 *
 * INSTRUCTIONS FOR ADOPTION:
 * 1. Copy this file to src/app/(protected)/dashboard/page.tsx
 * 2. Create the (protected) route group folder if it doesn't exist
 * 3. Make sure auth utilities and components are in place
 *
 * This page demonstrates how to protect a route and access the user.
 */

import { Metadata } from 'next';
import { requireAuth } from '@/lib/auth-utils';
import { UserMenu } from '@/components/features/auth/user-menu';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Your personal dashboard',
};

export default async function DashboardPage() {
  // This will redirect to /login if not authenticated
  const user = await requireAuth();

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <h1 className="text-xl font-bold">Dashboard</h1>
          <UserMenu user={user} />
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold">
              Welcome, {user.displayName || 'User'}!
            </h2>
            <p className="text-muted-foreground">
              You&apos;re signed in as {user.email}
            </p>
          </div>

          {/* Example content */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-lg border p-6">
              <h3 className="font-semibold">Quick Start</h3>
              <p className="text-sm text-muted-foreground mt-2">
                This is a protected page. Only authenticated users can see this.
              </p>
            </div>

            <div className="rounded-lg border p-6">
              <h3 className="font-semibold">Your Profile</h3>
              <p className="text-sm text-muted-foreground mt-2">
                User ID: {user.id.slice(0, 8)}...
              </p>
            </div>

            <div className="rounded-lg border p-6">
              <h3 className="font-semibold">Next Steps</h3>
              <p className="text-sm text-muted-foreground mt-2">
                Customize this page for your application.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

