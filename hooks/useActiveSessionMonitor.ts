'use client';

import { useEffect, useState } from 'react';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useNotifications } from './useNotifications';

interface ActiveSessionMonitorOptions {
  onSessionDetected?: (sessionId: string) => void;
  onSessionEnded?: () => void;
  pollInterval?: number;
}

export function useActiveSessionMonitor({
  onSessionDetected,
  onSessionEnded,
  pollInterval = 30000, // 30 seconds
}: ActiveSessionMonitorOptions = {}) {
  const [isMonitoring, setIsMonitoring] = useState(true);
  const [lastChecked, setLastChecked] = useState<number>(() => Date.now());
  
  const currentUser = useQuery(api.users.currentUser);
  const notify = useNotifications();

  useEffect(() => {

    if (!isMonitoring || !currentUser?.activeSessionId) {
      if (currentUser?.activeSessionId === undefined && onSessionEnded) {
        onSessionEnded();
      }
      return;
    }

    const interval = setInterval(() => {
      setLastChecked(Date.now());
      
      // Check if session is still active
      // This would typically involve checking session status
      if (currentUser.activeSessionId) {
        onSessionDetected?.(currentUser.activeSessionId);
      } else {
        onSessionEnded?.();
        notify.sessionEnded();
      }
    }, pollInterval);

    return () => clearInterval(interval);
  }, [isMonitoring, currentUser?.activeSessionId, onSessionDetected, onSessionEnded, notify, pollInterval]);

  const startMonitoring = () => setIsMonitoring(true);
  const stopMonitoring = () => setIsMonitoring(false);

  return {
    isMonitoring,
    lastChecked,
    activeSessionId: currentUser?.activeSessionId,
    startMonitoring,
    stopMonitoring,
  };
}
