import SimplePeer from 'simple-peer';
import { EventEmitter } from 'events';

export interface PeerConnection {
  id: string;
  peer: SimplePeer.Instance;
  stream?: MediaStream;
  isConnected: boolean;
  lastActivity: number;
}

export interface WebRTCManagerOptions {
  sessionId: string;
  userId: string;
  deviceId: string;
  iceServers?: RTCIceServer[];
  maxReconnectAttempts?: number;
  reconnectDelay?: number;
}

export class WebRTCManager extends EventEmitter {
  private peers: Map<string, PeerConnection> = new Map();
  private localStream: MediaStream | null = null;
  private isInitialized = false;
  private reconnectAttempts: Map<string, number> = new Map();
  
  private readonly options: Required<WebRTCManagerOptions>;
  private readonly defaultIceServers: RTCIceServer[] = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ];

  constructor(options: WebRTCManagerOptions) {
    super();
    this.options = {
      iceServers: options.iceServers || this.defaultIceServers,
      maxReconnectAttempts: options.maxReconnectAttempts || 3,
      reconnectDelay: options.reconnectDelay || 2000,
      ...options,
    };
  }

  // Initialization
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      await this.getLocalMediaStream();
      this.isInitialized = true;
      this.emit('initialized');
      console.log('WebRTC Manager initialized for session:', this.options.sessionId);
    } catch (error) {
      console.error('Failed to initialize WebRTC Manager:', error);
      this.emit('error', error);
      throw error;
    }
  }

  // Media stream management
  private async getLocalMediaStream(): Promise<MediaStream> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      
      this.localStream = stream;
      this.emit('localStream', stream);
      return stream;
    } catch (error) {
      console.error('Failed to get local media stream:', error);
      throw new Error('Failed to access camera/microphone');
    }
  }

  getLocalStream(): MediaStream | null {
    return this.localStream;
  }

  // Peer connection management
  async createPeerConnection(targetUserId: string, initiator: boolean): Promise<PeerConnection | null> {
    if (!this.localStream) {
      throw new Error('Local stream not available');
    }

    // Check if peer already exists
    const existingPeer = this.peers.get(targetUserId);
    if (existingPeer && existingPeer.isConnected) {
      return existingPeer;
    }

    try {
      const peer = new SimplePeer({
        initiator,
        trickle: false,
        stream: this.localStream,
        config: {
          iceServers: this.options.iceServers,
        },
      });

      const peerConnection: PeerConnection = {
        id: targetUserId,
        peer,
        stream: undefined,
        isConnected: false,
        lastActivity: Date.now(),
      };

      this.setupPeerEventHandlers(peerConnection);
      this.peers.set(targetUserId, peerConnection);

      console.log(`Peer connection created for ${targetUserId}, initiator: ${initiator}`);
      this.emit('peerCreated', peerConnection);

      return peerConnection;
    } catch (error) {
      console.error('Failed to create peer connection:', error);
      this.emit('error', error);
      return null;
    }
  }

  private setupPeerEventHandlers(peerConnection: PeerConnection): void {
    const { peer } = peerConnection;

    peer.on('signal', (data) => {
      this.emit('signal', {
        targetUserId: peerConnection.id,
        data: JSON.stringify(data),
        type: (peer as any).initiator ? 'offer' : 'answer',
      });
    });

    peer.on('connect', () => {
      peerConnection.isConnected = true;
      peerConnection.lastActivity = Date.now();
      this.reconnectAttempts.delete(peerConnection.id);
      
      console.log('Peer connected:', peerConnection.id);
      this.emit('peerConnected', peerConnection);
    });

    peer.on('stream', (stream) => {
      peerConnection.stream = stream;
      peerConnection.lastActivity = Date.now();
      
      console.log('Stream received from peer:', peerConnection.id);
      this.emit('streamReceived', peerConnection, stream);
    });

    peer.on('close', () => {
      peerConnection.isConnected = false;
      
      console.log('Peer connection closed:', peerConnection.id);
      this.emit('peerDisconnected', peerConnection);
      
      // Attempt reconnection
      this.attemptReconnection(peerConnection.id);
    });

    peer.on('error', (error) => {
      console.error('Peer connection error:', peerConnection.id, error);
      peerConnection.isConnected = false;
      
      this.emit('peerError', peerConnection, error);
      this.attemptReconnection(peerConnection.id);
    });
  }

  // Signal handling
  async handleSignal(fromUserId: string, signalData: string): Promise<void> {
    const peerConnection = this.peers.get(fromUserId);
    
    if (!peerConnection) {
      // Create peer if it doesn't exist (we're receiving an offer)
      const newPeer = await this.createPeerConnection(fromUserId, false);
      if (!newPeer) return;
    }

    try {
      const signal = JSON.parse(signalData);
      const peerConnection = this.peers.get(fromUserId);
      const peer = peerConnection?.peer;
      
      if (peer && peerConnection) {
        peer.signal(signal);
        peerConnection.lastActivity = Date.now();
      }
    } catch (error) {
      console.error('Failed to handle signal:', error);
      this.emit('error', error);
    }
  }

  // Reconnection handling
  private async attemptReconnection(peerId: string): Promise<void> {
    const attempts = this.reconnectAttempts.get(peerId) || 0;
    
    if (attempts >= this.options.maxReconnectAttempts) {
      console.log(`Max reconnection attempts reached for peer: ${peerId}`);
      this.emit('reconnectionFailed', peerId);
      return;
    }

    this.reconnectAttempts.set(peerId, attempts + 1);
    this.emit('reconnectionAttempt', peerId, attempts + 1);

    // Wait before attempting reconnection
    await new Promise(resolve => setTimeout(resolve, this.options.reconnectDelay));

    try {
      // Remove old peer connection
      const oldPeer = this.peers.get(peerId);
      if (oldPeer) {
        oldPeer.peer.destroy();
      }

      // Create new peer connection
      const newPeer = await this.createPeerConnection(peerId, false);
      if (newPeer) {
        console.log(`Reconnection successful for peer: ${peerId}`);
        this.emit('reconnectionSuccess', peerId);
      }
    } catch (error) {
      console.error(`Reconnection failed for peer: ${peerId}`, error);
      this.attemptReconnection(peerId); // Retry
    }
  }

  // Media controls
  toggleMicrophone(enabled: boolean): void {
    if (this.localStream) {
      const audioTracks = this.localStream.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = enabled;
      });
      
      console.log(`Microphone ${enabled ? 'enabled' : 'disabled'}`);
      this.emit('microphoneToggled', enabled);
    }
  }

  toggleCamera(enabled: boolean): void {
    if (this.localStream) {
      const videoTracks = this.localStream.getVideoTracks();
      videoTracks.forEach(track => {
        track.enabled = enabled;
      });
      
      console.log(`Camera ${enabled ? 'enabled' : 'disabled'}`);
      this.emit('cameraToggled', enabled);
    }
  }

  isMicrophoneEnabled(): boolean {
    if (this.localStream) {
      const audioTracks = this.localStream.getAudioTracks();
      return audioTracks.some(track => track.enabled);
    }
    return false;
  }

  isCameraEnabled(): boolean {
    if (this.localStream) {
      const videoTracks = this.localStream.getVideoTracks();
      return videoTracks.some(track => track.enabled);
    }
    return false;
  }

  // Connection management
  getPeerConnections(): PeerConnection[] {
    return Array.from(this.peers.values());
  }

  getPeerConnection(peerId: string): PeerConnection | undefined {
    return this.peers.get(peerId);
  }

  isConnected(): boolean {
    return this.peers.size > 0 && Array.from(this.peers.values()).some(peer => peer.isConnected);
  }

  getConnectionStats(): {
    totalPeers: number;
    connectedPeers: number;
    reconnectingPeers: number;
  } {
    const peers = Array.from(this.peers.values());
    const connectedPeers = peers.filter(peer => peer.isConnected).length;
    const reconnectingPeers = this.reconnectAttempts.size;

    return {
      totalPeers: peers.length,
      connectedPeers,
      reconnectingPeers,
    };
  }

  // Cleanup
  async disconnect(): Promise<void> {
    console.log('Disconnecting WebRTC Manager...');

    // Destroy all peer connections
    for (const peerConnection of this.peers.values()) {
      try {
        peerConnection.peer.destroy();
      } catch (error) {
        console.error('Error destroying peer connection:', error);
      }
    }

    // Stop local media stream
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }

    // Clear state
    this.peers.clear();
    this.reconnectAttempts.clear();
    this.isInitialized = false;

    this.emit('disconnected');
    console.log('WebRTC Manager disconnected');
  }

  // Health check
  performHealthCheck(): {
    isHealthy: boolean;
    issues: string[];
  } {
    const issues: string[] = [];

    if (!this.isInitialized) {
      issues.push('WebRTC Manager not initialized');
    }

    if (!this.localStream) {
      issues.push('Local stream not available');
    }

    const peers = Array.from(this.peers.values());
    const disconnectedPeers = peers.filter(peer => !peer.isConnected);
    
    if (disconnectedPeers.length > 0) {
      issues.push(`${disconnectedPeers.length} peers disconnected`);
    }

    // Check for inactive peers (no activity for 2 minutes)
    const now = Date.now();
    const inactivePeers = peers.filter(peer => now - peer.lastActivity > 2 * 60 * 1000);
    
    if (inactivePeers.length > 0) {
      issues.push(`${inactivePeers.length} peers inactive`);
    }

    return {
      isHealthy: issues.length === 0,
      issues,
    };
  }
}
