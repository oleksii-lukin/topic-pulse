'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Refresh01Icon,
  Delete01Icon,
  CheckCircle,
  Clock01Icon,
  Database01Icon,
} from '@hugeicons/core-free-icons';

interface CacheEntry {
  key: string;
  size: number;
  ttl: number;
  lastAccessed: Date;
  hitCount: number;
  status: 'active' | 'expired' | 'stale';
}

interface CacheStats {
  totalEntries: number;
  totalSize: number;
  hitRate: number;
  missRate: number;
  evictionCount: number;
  oldestEntry: Date;
  newestEntry: Date;
}

export function CachePanel() {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [cacheEntries, setCacheEntries] = useState<CacheEntry[]>([]);

  // Mock data for demonstration
  const now = new Date();
  const mockStats: CacheStats = {
    totalEntries: 42,
    totalSize: 1285743, // bytes
    hitRate: 0.87,
    missRate: 0.13,
    evictionCount: 5,
    oldestEntry: new Date(now.getTime() - 1000 * 60 * 60 * 2), // 2 hours ago
    newestEntry: new Date(now.getTime() - 1000 * 60 * 5), // 5 minutes ago
  };

  const mockEntries: CacheEntry[] = [
    {
      key: 'user:profile:12345',
      size: 1024,
      ttl: 3600,
      lastAccessed: new Date(now.getTime() - 1000 * 60 * 2),
      hitCount: 15,
      status: 'active',
    },
    {
      key: 'topics:list:category:tech',
      size: 2048,
      ttl: 1800,
      lastAccessed: new Date(now.getTime() - 1000 * 60 * 15),
      hitCount: 8,
      status: 'active',
    },
    {
      key: 'events:upcoming:week',
      size: 4096,
      ttl: 0,
      lastAccessed: new Date(now.getTime() - 1000 * 60 * 60),
      hitCount: 3,
      status: 'expired',
    },
    {
      key: 'session:abc123def456',
      size: 512,
      ttl: 900,
      lastAccessed: new Date(now.getTime() - 1000 * 60 * 30),
      hitCount: 25,
      status: 'stale',
    },
    {
      key: 'api:responses:weather:ny',
      size: 1536,
      ttl: 300,
      lastAccessed: new Date(now.getTime() - 1000 * 60),
      hitCount: 12,
      status: 'active',
    },
  ];

  const cacheStats = mockStats;
  const displayEntries = cacheEntries.length > 0 ? cacheEntries : mockEntries;

  const handleRefreshCache = async () => {
    setIsLoading(true);
    // Simulate cache refresh
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  const handleClearCache = async () => {
    setIsLoading(true);
    // Simulate cache clearing
    await new Promise(resolve => setTimeout(resolve, 800));
    setIsLoading(false);
  };

  const handlePurgeAll = async () => {
    setIsLoading(true);
    // Simulate purging all cache
    await new Promise(resolve => setTimeout(resolve, 1500));
    setCacheEntries([]);
    setIsLoading(false);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'expired': return 'bg-red-500';
      case 'stale': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const filteredEntries = selectedStatus === 'all' 
    ? cacheEntries 
    : cacheEntries.filter(entry => entry.status === selectedStatus);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Cache Management</h1>
          <p className="text-gray-600 mt-1">Monitor and manage application cache</p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={handleRefreshCache} 
            disabled={isLoading}
            variant="outline"
          >
            <HugeiconsIcon icon={Refresh01Icon} className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button 
            onClick={() => handlePurgeAll()} 
            disabled={isLoading}
            variant="destructive"
          >
            <HugeiconsIcon icon={Delete01Icon} className="w-4 h-4 mr-2" />
            Purge All
          </Button>
        </div>
      </div>

      {/* Cache Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Entries</CardTitle>
            <HugeiconsIcon icon={Database01Icon} className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cacheStats.totalEntries}</div>
            <p className="text-xs text-muted-foreground">
              {formatBytes(cacheStats.totalSize)} total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hit Rate</CardTitle>
            <HugeiconsIcon icon={CheckCircle} className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(cacheStats.hitRate * 100).toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              {(cacheStats.missRate * 100).toFixed(1)}% miss rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Evictions</CardTitle>
            <HugeiconsIcon icon={Delete01Icon} className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cacheStats.evictionCount}</div>
            <p className="text-xs text-muted-foreground">
              Last 24 hours
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Oldest Entry</CardTitle>
            <HugeiconsIcon icon={Clock01Icon} className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatTimeAgo(cacheStats.oldestEntry)}</div>
            <p className="text-xs text-muted-foreground">
              Cache age
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Cache Entries */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Cache Entries</CardTitle>
              <CardDescription>
                Individual cache items and their status
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-1 border rounded-md text-sm"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="expired">Expired</option>
                <option value="stale">Stale</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredEntries.map((entry) => (
              <div
                key={entry.key}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${getStatusColor(entry.status)}`} />
                  <div>
                    <div className="font-mono text-sm font-medium">{entry.key}</div>
                    <div className="text-xs text-gray-500">
                      {formatBytes(entry.size)} • {entry.hitCount} hits • {formatTimeAgo(entry.lastAccessed)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={entry.status === 'active' ? 'default' : 'secondary'}>
                    {entry.status}
                  </Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleClearCache()}
                    disabled={isLoading}
                  >
                    <HugeiconsIcon icon={Delete01Icon} className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
