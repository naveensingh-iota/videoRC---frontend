import { useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import SimplePeer from 'simple-peer';

const SERVER_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const useWebRTC = () => {
  const [peers, setPeers] = useState([]);
  const socketRef = useRef(null);
  const localStreamRef = useRef(null);
  const peersRef = useRef({});

  const createPeer = useCallback((peerId, socket, stream, initiator) => {
    const peer = new SimplePeer({
      initiator,
      trickle: false,
      stream,
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' }
        ]
      }
    });

    peer.on('signal', signal => {
      socket.emit('signal', { to: peerId, signal });
    });

    peer.on('stream', remoteStream => {
      peersRef.current[peerId] = { peer, stream: remoteStream };

      setPeers(prev => {
        const existingIndex = prev.findIndex(p => p.id === peerId);
        if (existingIndex !== -1) {
          const updated = [...prev];
          updated[existingIndex] = { id: peerId, stream: remoteStream, joining: false };
          return updated;
        }
        return [...prev, { id: peerId, stream: remoteStream, joining: false }];
      });
    });

    peer.on('error', () => {});
    peer.on('close', () => {});

    peersRef.current[peerId] = { peer, stream: null };
  }, []);

  const joinRoom = useCallback(async (roomCode, onSuccess) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: true
      });

      localStreamRef.current = stream;

      const socket = io(SERVER_URL);
      socketRef.current = socket;

      socket.on('connect', () => {
        socket.emit('join-room', { roomId: roomCode });
      });

      socket.on('existing-peers', ({ peers: existingPeers }) => {
        if (existingPeers.length > 0) {
          setPeers(existingPeers.map(peerId => ({
            id: peerId,
            stream: null,
            joining: true
          })));
        }
        existingPeers.forEach(peerId => {
          createPeer(peerId, socket, stream, true);
        });
      });

      socket.on('peer-joined', ({ peerId }) => {
        setPeers(prev => [...prev, { id: peerId, stream: null, joining: true }]);
        createPeer(peerId, socket, stream, false);
      });

      socket.on('signal', ({ from, signal }) => {
        const peerData = peersRef.current[from];
        if (peerData?.peer) {
          peerData.peer.signal(signal);
        }
      });

      socket.on('peer-left', ({ peerId }) => {
        const peerData = peersRef.current[peerId];
        if (peerData) {
          peerData.peer.destroy();
          delete peersRef.current[peerId];
          setPeers(prev => prev.filter(p => p.id !== peerId));
        }
      });

      onSuccess(stream);
    } catch (error) {
      alert('Failed to access camera/microphone. Please grant permissions and try again.');
      throw error;
    }
  }, [createPeer]);

  const leaveRoom = useCallback(() => {
    if (socketRef.current) socketRef.current.disconnect();
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
    }
    Object.values(peersRef.current).forEach(({ peer }) => {
      if (peer) peer.destroy();
    });

    setPeers([]);
    peersRef.current = {};
    localStreamRef.current = null;
  }, []);

  const toggleAudio = useCallback(() => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        return audioTrack.enabled;
      }
    }
    return true;
  }, []);

  const toggleVideo = useCallback(() => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        return videoTrack.enabled;
      }
    }
    return true;
  }, []);

  return {
    peers,
    socketRef,
    localStreamRef,
    joinRoom,
    leaveRoom,
    toggleAudio,
    toggleVideo
  };
};
