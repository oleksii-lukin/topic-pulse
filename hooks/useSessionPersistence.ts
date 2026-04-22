import { useState, useEffect } from 'react';
import { useNotifications } from './useNotifications';

interface SessionPersistenceState {
  activeSessionId?: string;
  activeDeviceId?: string;
  isLoading: boolean;
}

export function useSessionPersistence() {
  const [state, setState] = useState<SessionPersistenceState>({
    isLoading: true,
  });

  const notify = useNotifications();

  // For now, we'll use a mock implementation until API is regenerated
  useEffect(() => {
    const init = async () => {
      setState({ isLoading: false });
    };
    init();
  }, []);

  const joinSession = async (sessionId: string, deviceId: string) => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    try {
      // TODO: Replace with actual API call when regenerated
      // await api.sessionPersistence.joinSession({ sessionId, deviceId });
      
      setState({
        activeSessionId: sessionId,
        activeDeviceId: deviceId,
        isLoading: false,
      });
      
      notify.sessionJoined(`Session ${sessionId}`);
    } catch (error) {
      console.error('Failed to join session:', error);
      notify.sessionError('Failed to join session');
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const leaveSession = async () => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    try {
      // TODO: Replace with actual API call when regenerated
      // await api.sessionPersistence.leaveSession();
      
      setState({
        activeSessionId: undefined,
        activeDeviceId: undefined,
        isLoading: false,
      });
      
      notify.sessionLeft();
    } catch (error) {
      console.error('Failed to leave session:', error);
      notify.sessionError('Failed to leave session');
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const completeSession = async () => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    try {
      // TODO: Replace with actual API call when regenerated
      // await api.sessionPersistence.leaveSession();
      
      setState({
        activeSessionId: undefined,
        activeDeviceId: undefined,
        isLoading: false,
      });
      
      notify.sessionEnded();
    } catch (error) {
      console.error('Failed to complete session:', error);
      notify.sessionError('Failed to complete session');
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const takeoverDevice = async (newDeviceId: string) => {
    if (!state.activeSessionId) return;
    
    setState(prev => ({ ...prev, isLoading: true }));
    
    try {
      // TODO: Replace with actual API call when regenerated
      // await api.sessionPersistence.takeoverDevice({ 
      //   sessionId: state.activeSessionId, 
      //   newDeviceId 
      // });
      
      setState(prev => ({
        ...prev,
        activeDeviceId: newDeviceId,
        isLoading: false,
      }));
      
      notify.deviceTakeover(newDeviceId);
    } catch (error) {
      console.error('Failed to takeover device:', error);
      notify.sessionError('Failed to switch device');
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  return {
    ...state,
    joinSession,
    leaveSession,
    completeSession,
    takeoverDevice,
  };
}
