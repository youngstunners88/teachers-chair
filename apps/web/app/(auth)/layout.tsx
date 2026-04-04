// app/(auth)/layout.tsx
// Auth pages layout

import { AuthLayout } from '@/components/templates/AuthLayout';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <AuthLayout>{children}</AuthLayout>;
}
