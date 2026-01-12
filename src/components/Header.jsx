const Header = ({ roomCode, onCopyCode }) => {
  return (
    <header className="header">
      <h1>Video Conference</h1>
      {roomCode && (
        <div className="room-info">
          <span>Room: <strong>{roomCode}</strong></span>
          <button onClick={onCopyCode} className="btn-copy">📋 Copy</button>
        </div>
      )}
    </header>
  );
};

export default Header;
