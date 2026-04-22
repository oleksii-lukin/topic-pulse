import { Id } from '@/convex/_generated/dataModel';

export interface SessionInfo {
  id: string;
  topic: string;
  participantCount: number;
  duration: number;
  startTime: number;
  status: 'active' | 'completed' | 'cancelled';
}

export interface DeviceInfo {
  id: string;
  name: string;
  type: 'desktop' | 'mobile' | 'tablet';
  lastActive: number;
}

export class SessionManager {
  private static instance: SessionManager;
  private activeSessions: Map<string, SessionInfo> = new Map();
  private deviceRegistry: Map<string, DeviceInfo> = new Map();
  private reconnectAttempts: Map<string, number> = new Map();

  private constructor() {}

  static getInstance(): SessionManager {
    if (!SessionManager.instance) {
      SessionManager.instance = new SessionManager();
    }
    return SessionManager.instance;
  }

  // Session lifecycle management
  registerSession(session: SessionInfo): void {
    this.activeSessions.set(session.id, session);
    console.log('Session registered:', session.id);
  }

  unregisterSession(sessionId: string): void {
    this.activeSessions.delete(sessionId);
    this.reconnectAttempts.delete(sessionId);
    console.log('Session unregistered:', sessionId);
  }

  getSession(sessionId: string): SessionInfo | undefined {
    return this.activeSessions.get(sessionId);
  }

  getAllActiveSessions(): SessionInfo[] {
    return Array.from(this.activeSessions.values());
  }

  // Device management
  registerDevice(device: DeviceInfo): void {
    this.deviceRegistry.set(device.id, device);
    console.log('Device registered:', device.id);
  }

  unregisterDevice(deviceId: string): void {
    this.deviceRegistry.delete(deviceId);
  }

  getDevice(deviceId: string): DeviceInfo | undefined {
    return this.deviceRegistry.get(deviceId);
  }

  // Device takeover logic
  async handleDeviceTakeover(userId: string, newDeviceId: string): Promise<void> {
    const existingDevices = Array.from(this.deviceRegistry.values())
      .filter(device => device.id.includes(userId))
      .sort((a, b) => b.lastActive - a.lastActive);

    if (existingDevices.length > 0) {
      const latestDevice = existingDevices[0];
      if (latestDevice.id !== newDeviceId) {
        console.log(`Device takeover: ${latestDevice.id} -> ${newDeviceId}`);
        // Notify about device takeover
        this.notifyDeviceTakeover(latestDevice, newDeviceId);
      }
    }

    this.registerDevice({
      id: newDeviceId,
      name: this.getDeviceName(newDeviceId),
      type: this.getDeviceType(newDeviceId),
      lastActive: Date.now(),
    });
  }

  // Reconnection handling
  async attemptReconnection(sessionId: string, maxAttempts: number = 3): Promise<boolean> {
    const attempts = this.reconnectAttempts.get(sessionId) || 0;
    
    if (attempts >= maxAttempts) {
      console.log('Max reconnection attempts reached for session:', sessionId);
      return false;
    }

    this.reconnectAttempts.set(sessionId, attempts + 1);
    
    // Exponential backoff: 1s, 2s, 4s
    const delay = Math.pow(2, attempts) * 1000;
    await new Promise(resolve => setTimeout(resolve, delay));

    console.log(`Reconnection attempt ${attempts + 1}/${maxAttempts} for session: ${sessionId}`);
    
    // Here you would implement actual reconnection logic
    // For now, simulate success/failure
    const success = Math.random() > 0.3; // 70% success rate
    
    if (success) {
      this.reconnectAttempts.delete(sessionId);
      console.log('Reconnection successful for session:', sessionId);
    } else {
      console.log('Reconnection failed for session:', sessionId);
    }

    return success;
  }

  // Utility methods
  private getDeviceName(deviceId: string): string {
    if (deviceId.includes('mobile') || deviceId.includes('phone')) return 'Mobile Device';
    if (deviceId.includes('tablet')) return 'Tablet';
    if (deviceId.includes('desktop') || deviceId.includes('browser')) return 'Desktop Browser';
    return 'Unknown Device';
  }

  private getDeviceType(deviceId: string): 'desktop' | 'mobile' | 'tablet' {
    if (deviceId.includes('mobile') || deviceId.includes('phone')) return 'mobile';
    if (deviceId.includes('tablet')) return 'tablet';
    return 'desktop';
  }

  private notifyDeviceTakeover(oldDevice: DeviceInfo, newDeviceId: string): void {
    // This would integrate with your notification system
    console.log(`Session opened on ${this.getDeviceName(newDeviceId)} from ${oldDevice.name}`);
  }

  // Session cleanup
  cleanupExpiredSessions(): void {
    const now = Date.now();
    const expiredSessions: string[] = [];

    this.activeSessions.forEach((session, sessionId) => {
      const sessionAge = now - session.startTime;
      const maxDuration = session.duration * 60 * 1000; // Convert minutes to milliseconds
      
      if (sessionAge > maxDuration + 30 * 60 * 1000) { // 30 minutes grace period
        expiredSessions.push(sessionId);
      }
    });

    expiredSessions.forEach(sessionId => {
      this.unregisterSession(sessionId);
      console.log('Cleaned up expired session:', sessionId);
    });
  }

  // Statistics
  getSessionStats(): {
    totalActive: number;
    averageDuration: number;
    totalDevices: number;
  } {
    const sessions = this.getAllActiveSessions();
    const averageDuration = sessions.length > 0 
      ? sessions.reduce((sum, session) => sum + session.duration, 0) / sessions.length 
      : 0;

    return {
      totalActive: sessions.length,
      averageDuration,
      totalDevices: this.deviceRegistry.size,
    };
  }
}

// Export singleton instance
export const sessionManager = SessionManager.getInstance();
