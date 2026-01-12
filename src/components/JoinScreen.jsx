import { useState } from 'react';

const JoinScreen = ({ onJoin }) => {
  const [roomCode, setRoomCode] = useState('');
  const [userName, setUserName] = useState('');

  const generateRoomCode = () => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    setRoomCode(code);
  };

  const handleJoin = () => {
    if (!roomCode.trim() || !userName.trim()) {
      alert('Please enter both room code and your name');
      return;
    }
    onJoin(roomCode.toUpperCase(), userName);
  };

  return (
    <div className="join-screen">
      <div className="join-card">
        <h2>Join or Create a Room</h2>

        <div className="form-group">
          <label>Your Name</label>
          <input
            type="text"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="Enter your name"
            className="input"
            onKeyPress={(e) => e.key === 'Enter' && handleJoin()}
          />
        </div>

        <div className="form-group">
          <label>Room Code</label>
          <div className="input-with-btn">
            <input
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              placeholder="Enter room code"
              className="input"
              onKeyPress={(e) => e.key === 'Enter' && handleJoin()}
            />
            <button onClick={generateRoomCode} className="btn btn-secondary">
              Generate
            </button>
          </div>
        </div>

        <button onClick={handleJoin} className="btn btn-primary btn-large">
          Join Room
        </button>
      </div>
    </div>
  );
};

export default JoinScreen;
