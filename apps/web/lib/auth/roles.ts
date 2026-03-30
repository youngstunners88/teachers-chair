/**
 * Auth Roles & Permissions - Teacher's Command Center v7
 * Supabase RLS helpers
 */

import { createClient } from '@supabase/supabase-client';
import { UserRole } from '@/packages/shared/src/types/platform';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Role hierarchy (higher = more permissions)
const ROLE_HIERARCHY: Record<UserRole, number> = {
  student: 0,
  parent: 1,
  teacher: 2,
  admin: 3,
};

// Permission definitions
export const PERMISSIONS = {
  // Content
  CREATE_CONTENT: ['teacher', 'admin'],
  EDIT_CONTENT: ['teacher', 'admin'],
  DELETE_CONTENT: ['teacher', 'admin'],
  VIEW_CONTENT: ['teacher', 'student', 'parent', 'admin'],
  
  // Live Classes
  HOST_LIVE_CLASS: ['teacher', 'admin'],
  JOIN_LIVE_CLASS: ['teacher', 'student', 'parent', 'admin'],
  MANAGE_LIVE_SETTINGS: ['teacher', 'admin'],
  
  // Students
  VIEW_STUDENTS: ['teacher', 'admin'],
  EDIT_STUDENTS: ['teacher', 'admin'],
  MANAGE_GRADES: ['teacher', 'admin'],
  
  // Funding (Phase 2)
  CREATE_FUNDING_POOL: ['teacher', 'admin'],
  DONATE_TO_POOL: ['teacher', 'student', 'parent', 'admin'],
  VOTE_ON_PROPOSALS: ['teacher', 'admin'],
  
  // Admin only
  MANAGE_USERS: ['admin'],
  MANAGE_FEATURE_FLAGS: ['admin'],
  VIEW_ANALYTICS: ['teacher', 'admin'],
} as const;

export type Permission = keyof typeof PERMISSIONS;

/**
 * Check if user has required role
 */
export const hasRole = (userRole: UserRole, requiredRole: UserRole): boolean => {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
};

/**
 * Check if user has specific permission
 */
export const hasPermission = (userRole: UserRole, permission: Permission): boolean => {
  const allowedRoles = PERMISSIONS[permission];
  return allowedRoles.includes(userRole as any);
};

/**
 * Get current user role from Supabase session
 */
export const getCurrentUserRole = async (): Promise<UserRole | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
    
  return profile?.role as UserRole || null;
};

/**
 * Check if current user owns a resource
 */
export const isResourceOwner = async (
  table: string,
  resourceId: string,
  userId: string
): Promise<boolean> => {
  const { data, error } = await supabase
    .from(table)
    .select('teacher_id')
    .eq('id', resourceId)
    .single();
    
  if (error || !data) return false;
  return data.teacher_id === userId;
};

/**
 * RLS Policy Helper - Teacher owns their data
 */
export const createTeacherPolicy = (table: string): string => {
  return `
    CREATE POLICY "Teachers own their ${table}"
    ON ${table}
    FOR ALL
    USING (auth.uid() = teacher_id)
    WITH CHECK (auth.uid() = teacher_id);
  `;
};

/**
 * RLS Policy Helper - Public read, teacher write
 */
export const createPublicReadPolicy = (table: string): string => {
  return `
    CREATE POLICY "Public can view ${table}"
    ON ${table}
    FOR SELECT
    USING (is_public = true);
    
    CREATE POLICY "Teachers own their ${table}"
    ON ${table}
    FOR ALL
    USING (auth.uid() = teacher_id)
    WITH CHECK (auth.uid() = teacher_id);
  `;
};

/**
 * Auth middleware helper for API routes
 */
export const requireAuth = async (req: Request): Promise<{ userId: string; role: UserRole } | null> => {
  const authHeader = req.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) return null;
  
  const token = authHeader.split(' ')[1];
  const { data: { user }, error } = await supabase.auth.getUser(token);
  
  if (error || !user) return null;
  
  const role = await getCurrentUserRole();
  if (!role) return null;
  
  return { userId: user.id, role };
};

/**
 * Require specific permission middleware
 */
export const requirePermission = (permission: Permission) => {
  return async (req: Request): Promise<boolean> => {
    const auth = await requireAuth(req);
    if (!auth) return false;
    return hasPermission(auth.role, permission);
  };
};

/**
 * Server-side auth check
 */
export const checkServerPermission = async (
  userId: string,
  permission: Permission
): Promise<boolean> => {
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .single();
    
  if (!profile?.role) return false;
  return hasPermission(profile.role as UserRole, permission);
};

// React Hook for client-side permission checks
export const usePermission = (permission: Permission): boolean => {
  const [hasAccess, setHasAccess] = useState(false);
  
  useEffect(() => {
    const check = async () => {
      const role = await getCurrentUserRole();
      if (role) {
        setHasAccess(hasPermission(role, permission));
      }
    };
    check();
  }, [permission]);
  
  return hasAccess;
};

import { useState, useEffect } from 'react';
