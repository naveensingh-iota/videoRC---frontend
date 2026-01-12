import { useState, useRef } from 'react';
import Header from './components/Header';
import JoinScreen from './components/JoinScreen';
import VideoGrid from './components/VideoGrid';
import ChatPanel from './components/ChatPanel';
import Controls from './components/Controls';
import { useWebRTC } from './hooks/useWebRTC';
import './App.css';

const App = () => {
  const [stage, setStage] = useState('home');
  const [roomCode, setRoomCode] = useState('');
  const [userName, setUserName] = useState('');
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [messages, setMessages] = useState([]);
  const [showChat, setShowChat] = useState(false);

  const localVideoRef = useRef(null);
  const { peers, socketRef, joinRoom, leaveRoom, toggleAudio, toggleVideo } = useWebRTC();

  const handleJoin = async (code, name) => {
    setRoomCode(code);
    setUserName(name);

    await joinRoom(code, (stream) => {
      setTimeout(() => {
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
          localVideoRef.current.onloadedmetadata = () => {
            localVideoRef.current.play();
          };
        }
      }, 100);

      socketRef.current.on('receive-message', ({ message, senderName, senderId, timestamp }) => {
        setMessages(prev => [...prev, {
          message,
          senderName,
          senderId,
          timestamp,
          isOwn: false
        }]);
      });

      setStage('room');
    });
  };

  const handleLeave = () => {
    leaveRoom();
    setStage('home');
    setMessages([]);
    setRoomCode('');
  };

  const handleToggleAudio = () => {
    const enabled = toggleAudio();
    setAudioEnabled(enabled);
  };

  const handleToggleVideo = () => {
    const enabled = toggleVideo();
    setVideoEnabled(enabled);
  };

  const handleSendMessage = (message) => {
    const messageData = {
      message,
      senderName: userName,
      senderId: socketRef.current.id,
      timestamp: Date.now(),
      isOwn: true
    };

    setMessages(prev => [...prev, messageData]);

    socketRef.current.emit('send-message', {
      roomId: roomCode,
      message,
      senderName: userName
    });
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomCode);
    alert('Room code copied to clipboard!');
  };

  return (
    <div className="app">
      <Header roomCode={stage === 'room' ? roomCode : null} onCopyCode={handleCopyCode} />

      {stage === 'home' ? (
        <JoinScreen onJoin={handleJoin} />
      ) : (
        <div className="conference-screen">
          <div className="main-area">
            <VideoGrid
              localVideoRef={localVideoRef}
              userName={userName}
              peers={peers}
              participantCount={peers.length + 1}
            />

            {showChat && (
              <ChatPanel
                messages={messages}
                onSendMessage={handleSendMessage}
                onClose={() => setShowChat(false)}
              />
            )}
          </div>

          <Controls
            audioEnabled={audioEnabled}
            videoEnabled={videoEnabled}
            onToggleAudio={handleToggleAudio}
            onToggleVideo={handleToggleVideo}
            onToggleChat={() => setShowChat(!showChat)}
            showChat={showChat}
            onLeave={handleLeave}
          />
        </div>
      )}
    </div>
  );
};

export default App;
