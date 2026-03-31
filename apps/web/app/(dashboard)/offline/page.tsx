// app/(dashboard)/offline/page.tsx
// Offline sync status and testing dashboard

'use client';

import React, { useState, useEffect } from 'react';
import { useOfflineSync } from '@/lib/offline/hooks/use-offline-sync';
import { offlineDB } from '@/lib/offline/offline-db';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Wifi, WifiOff, Database, RotateCw, CheckCircle, AlertCircle } from 'lucide-react';

export default function OfflineDashboard() {
  const {
    isOnline,
    isSyncing,
    pendingActions,
    lastSyncAt,
    dbInitialized,
    sync,
    saveContentOffline,
    getAllOfflineContent,
    getStats,
  } = useOfflineSync();

  const [stats, setStats] = useState<any>(null);
  const [content, setContent] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Load stats and content on mount
  useEffect(() => {
    if (dbInitialized) {
      loadData();
    }
  }, [dbInitialized]);

  const loadData = async () => {
    setIsLoading(true);
    const [statsData, contentData] = await Promise.all([
      getStats(),
      getAllOfflineContent({ limit: 10 }),
    ]);
    setStats(statsData);
    setContent(contentData);
    setIsLoading(false);
  };

  // Create test content
  const createTestContent = async () => {
    const testContent = {
      id: crypto.randomUUID(),
      title: `Test Lesson ${Date.now()}`,
      description: 'Created while testing offline functionality',
      type: 'lesson',
      source: 'upload',
      files: [],
      tags: ['test', 'offline'],
      metadata: {},
    };

    await saveContentOffline(testContent);
    await loadData();
  };

  // Format bytes
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Offline Status</h1>
        <p className="text-muted-foreground">
          Monitor sync status and manage offline data
        </p>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className={`p-2 rounded-lg ${isOnline ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                {isOnline ? <Wifi className="h-5 w-5" /> : <WifiOff className="h-5 w-5" />}
              </div>
              <Badge variant={isOnline ? 'default' : 'destructive'}>
                {isOnline ? 'Online' : 'Offline'}
              </Badge>
            </div>
            <div className="mt-4">
              <p className="text-sm text-muted-foreground">Connection Status</p>
              <p className="text-lg font-medium">{isOnline ? 'Connected' : 'Disconnected'}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
                <Database className="h-5 w-5" />
              </div>
              <Badge variant="secondary">{pendingActions}</Badge>
            </div>
            <div className="mt-4">
              <p className="text-sm text-muted-foreground">Pending Actions</p>
              <p className="text-lg font-medium">{pendingActions} items</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className={`p-2 rounded-lg ${isSyncing ? 'bg-yellow-100 text-yellow-600' : 'bg-green-100 text-green-600'}`}>
                {isSyncing ? <RotateCw className="h-5 w-5 animate-spin" /> : <CheckCircle className="h-5 w-5" />}
              </div>
              <Badge variant={isSyncing ? 'outline' : 'secondary'}>
                {isSyncing ? 'Syncing...' : 'Idle'}
              </Badge>
            </div>
            <div className="mt-4">
              <p className="text-sm text-muted-foreground">Sync Status</p>
              <p className="text-lg font-medium">{isSyncing ? 'In Progress' : 'Up to date'}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="p-2 rounded-lg bg-purple-100 text-purple-600">
                <Database className="h-5 w-5" />
              </div>
              <Badge variant="outline">{stats ? formatBytes(stats.storageUsage) : '...'}</Badge>
            </div>
            <div className="mt-4">
              <p className="text-sm text-muted-foreground">Storage Used</p>
              <p className="text-lg font-medium">{stats ? formatBytes(stats.storageUsage) : 'Loading...'}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex gap-4 mb-8">
        <Button onClick={sync} disabled={!isOnline || isSyncing || pendingActions === 0}>
          <RotateCw className={`h-4 w-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
          {isSyncing ? 'Syncing...' : 'Sync Now'}
        </Button>
        <Button variant="outline" onClick={createTestContent} disabled={!dbInitialized}>
          Create Test Content
        </Button>
        <Button variant="outline" onClick={loadData} disabled={isLoading}>
          Refresh Data
        </Button>
      </div>

      {lastSyncAt && (
        <p className="text-sm text-muted-foreground mb-8">
          Last synced: {new Date(lastSyncAt).toLocaleString()}
        </p>
      )}

      {/* Database Stats */}
      {stats && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Database Statistics</CardTitle>
            <CardDescription>Overview of offline data storage</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-muted rounded-lg">
                <p className="text-2xl font-bold">{stats.contentCount}</p>
                <p className="text-sm text-muted-foreground">Content Items</p>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <p className="text-2xl font-bold">{stats.pendingMessages}</p>
                <p className="text-sm text-muted-foreground">Pending Messages</p>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <p className="text-2xl font-bold">{stats.pendingActions}</p>
                <p className="text-sm text-muted-foreground">Pending Actions</p>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <p className="text-2xl font-bold">{stats.failedActions}</p>
                <p className="text-sm text-muted-foreground">Failed Actions</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Content */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Offline Content</CardTitle>
          <CardDescription>Content stored locally for offline access</CardDescription>
        </CardHeader>
        <CardContent>
          {content.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No offline content yet</p>
              <p className="text-sm">Create test content to see it here</p>
            </div>
          ) : (
            <div className="space-y-2">
              {content.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.type} • {new Date(item.updatedAt).toLocaleString()}
                    </p>
                  </div>
                  <Badge variant={item.syncStatus === 'synced' ? 'default' : 'secondary'}>
                    {item.syncStatus}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
