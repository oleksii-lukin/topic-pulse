import { toast } from 'sonner';

export const sessionNotifications = {
  // Session lifecycle events
  sessionJoined: (sessionInfo: string) => 
    toast.success(`Joined session: ${sessionInfo}`),
  
  sessionLeft: () => 
    toast.info('Left the session'),
  
  // Connection status events
  reconnectionAttempt: (attempt: number) => 
    toast.loading(`Reconnecting... (${attempt}/3)`),
  
  reconnectionSuccess: () => 
    toast.success('Reconnected to session'),
  
  reconnectionFailed: () => 
    toast.error('Failed to reconnect. Please refresh.'),
  
  // Peer events
  peerConnected: (peerName: string) => 
    toast.success(`${peerName} joined the call`),
  
  peerDisconnected: (peerName: string) => 
    toast.info(`${peerName} left the call`),
  
  // Device and permission events
  deviceTakeover: (deviceName: string) => 
    toast.warning(`Session opened on ${deviceName}`),
  
  mediaPermissionDenied: () => 
    toast.error('Camera/microphone permission required'),
  
  // Error events
  connectionLost: () => 
    toast.error('Connection lost. Attempting to reconnect...'),
  
  sessionError: (error: string) => 
    toast.error(`Session error: ${error}`),
  
  // Media events
  microphoneEnabled: () => 
    toast.success('Microphone enabled'),
  
  microphoneDisabled: () => 
    toast.info('Microphone disabled'),
  
  cameraEnabled: () => 
    toast.success('Camera enabled'),
  
  cameraDisabled: () => 
    toast.info('Camera disabled'),
  
  // Session state changes
  sessionStarting: () => 
    toast.loading('Session starting...'),
  
  sessionEnded: () => 
    toast.info('Session ended'),
  
  // Feedback and navigation
  navigatingToFeedback: () => 
    toast.info('Session complete! Redirecting to feedback...'),
  
  feedbackSubmitted: () => 
    toast.success('Feedback submitted successfully'),
  
  // General utility
  genericError: (message: string) => 
    toast.error(message),
  
  genericSuccess: (message: string) => 
    toast.success(message),
  
  genericInfo: (message: string) => 
    toast.info(message),
};
