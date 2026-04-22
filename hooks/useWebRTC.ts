import { useState, useEffect, useRef, useCallback } from 'react';
import SimplePeer from 'simple-peer';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useNotifications } from './useNotifications';

interface WebRTCHookOptions {
  sessionId: string;
  userId: string;
  deviceId: string;
}

export function useWebRTC({ sessionId, userId, deviceId }: WebRTCHookOptions) {
  const [peers, setPeers] = useState<Map<string, SimplePeer.Instance>>(new Map());
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [videoOn, setVideoOn] = useState(true);
  
  const peersRef = useRef(peers);
  const localStreamRef = useRef(localStream);
  
  const notify = useNotifications();
  const sendSignal = useMutation(api.webrtc.sendSignal);
  const currentUser = useQuery(api.users.currentUser);
  
  // Get session by event ID (since URL contains event ID, not session ID)
  const session = useQuery(api.sessions.getByEventId, { eventId: sessionId });
  const realSessionId = session?._id;
  
  const getSignals = useQuery(api.webrtc.getSignals, { 
    sessionId: realSessionId, 
    receiverId: currentUser?._id || userId 
  });
  
  // Update refs when state changes
  useEffect(() => {
    peersRef.current = peers;
    localStreamRef.current = localStream;
  }, [peers, localStream]);

  // Initialize local media stream
  const initializeLocalStream = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      setLocalStream(stream);
      return stream;
    } catch (error) {
      console.error('Failed to get media stream:', error);
      notify.mediaPermissionDenied();
      return null;
    }
  }, [notify]);

  // Create peer connection
  const createPeer = useCallback(async (targetUserId: string, initiator: boolean) => {
    const localStream = localStreamRef.current;
    const realUserId = currentUser?._id || userId;
    if (!localStream) return null;

    try {
      const peer = new SimplePeer({
        initiator,
        trickle: false,
        stream: localStream,
      });

      peer.on('signal', async (data) => {
        if (!realSessionId) return;
        await sendSignal({
          sessionId: realSessionId,
          senderId: realUserId,
          receiverId: targetUserId,
          type: initiator ? 'offer' : 'answer',
          data: JSON.stringify(data),
        });
      });

      peer.on('connect', () => {
        setIsConnected(true);
        notify.peerConnected(targetUserId);
      });

      peer.on('close', () => {
        setPeers(prev => {
          const newPeers = new Map(prev);
          newPeers.delete(targetUserId);
          return newPeers;
        });
        setIsConnected(false);
        notify.peerDisconnected(targetUserId);
      });

      peer.on('error', (error) => {
        console.error('Peer connection error:', error);
        notify.connectionLost();
      });

      return peer;
    } catch (error) {
      console.error('Failed to create peer:', error);
      notify.sessionError('Failed to create peer connection');
      return null;
    }
  }, [sessionId, userId, sendSignal, notify, currentUser?._id, realSessionId]);

  // Handle incoming signals
  useEffect(() => {
    if (!getSignals) return;

    getSignals.forEach(async (signal) => {
      const existingPeer = peersRef.current.get(signal.senderId);
      
      if (signal.type === 'offer' && !existingPeer) {
        const peer = await createPeer(signal.senderId, false);
        if (peer) {
          peer.signal(JSON.parse(signal.data));
          setPeers(prev => new Map(prev).set(signal.senderId, peer));
        }
      } else if (existingPeer) {
        existingPeer.signal(JSON.parse(signal.data));
      }
    });
  }, [getSignals, createPeer]);

  // Initialize on mount
  useEffect(() => {
    const init = async () => {
      await initializeLocalStream();
    };
    init();
    
    return () => {
      // Cleanup
      peersRef.current.forEach(peer => peer.destroy());
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [initializeLocalStream]);

  // Toggle microphone
  const toggleMicrophone = useCallback(() => {
    if (localStream) {
      const audioTracks = localStream.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setMicOn(!micOn);
      notify[micOn ? 'microphoneDisabled' : 'microphoneEnabled']();
    }
  }, [localStream, micOn, notify]);

  // Toggle camera
  const toggleCamera = useCallback(() => {
    if (localStream) {
      const videoTracks = localStream.getVideoTracks();
      videoTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setVideoOn(!videoOn);
      notify[videoOn ? 'cameraDisabled' : 'cameraEnabled']();
    }
  }, [localStream, videoOn, notify]);

  // Connect to peer
  const connectToPeer = useCallback(async (targetUserId: string) => {
    if (peersRef.current.has(targetUserId)) return;

    const peer = await createPeer(targetUserId, true);
    if (peer) {
      setPeers(prev => new Map(prev).set(targetUserId, peer));
    }
  }, [createPeer]);

  // Disconnect from peer
  const disconnectFromPeer = useCallback((targetUserId: string) => {
    const peer = peersRef.current.get(targetUserId);
    if (peer) {
      peer.destroy();
      setPeers(prev => {
        const newPeers = new Map(prev);
        newPeers.delete(targetUserId);
        return newPeers;
      });
    }
  }, []);

  return {
    localStream,
    peers,
    isConnected,
    micOn,
    videoOn,
    toggleMicrophone,
    toggleCamera,
    connectToPeer,
    disconnectFromPeer,
  };
}
