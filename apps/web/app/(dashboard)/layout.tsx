// app/(dashboard)/layout.tsx
// Dashboard shell with sidebar and auth protection

import { AuthGuard } from '@/components/auth/AuthGuard';
import { DashboardLayout } from '@/components/templates/DashboardLayout';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <DashboardLayout>
        {children}
      </DashboardLayout>
    </AuthGuard>
  );
}
