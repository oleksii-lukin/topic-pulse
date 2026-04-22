'use client';

import { OngoingSessionBanner } from './OngoingSessionBanner';
import { useSessionPersistence } from '@/hooks/useSessionPersistence';

export function OngoingSessionBannerWrapper() {
  const { activeSessionId } = useSessionPersistence();

  // Only show banner if there's an active session
  if (!activeSessionId) return null;

  // For now, we'll show a mock banner
  // TODO: Replace with actual session data when API is ready
  const mockSession = {
    id: activeSessionId,
    topic: 'Technology & Innovation',
    participantCount: 2,
    duration: 5 * 60 * 1000, // 5 minutes
  };

  return <OngoingSessionBanner session={mockSession} />;
}
