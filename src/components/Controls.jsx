const Controls = ({ audioEnabled, videoEnabled, onToggleAudio, onToggleVideo, onToggleChat, showChat, onLeave }) => {
  return (
    <div className="controls">
      <button
        onClick={onToggleAudio}
        className={`btn ${audioEnabled ? 'btn-success' : 'btn-danger'}`}
      >
        {audioEnabled ? '🎤 Mute' : '🔇 Unmute'}
      </button>

      <button
        onClick={onToggleVideo}
        className={`btn ${videoEnabled ? 'btn-success' : 'btn-danger'}`}
      >
        {videoEnabled ? '📹 Stop Video' : '📷 Start Video'}
      </button>

      <button onClick={onToggleChat} className="btn btn-info">
        💬 {showChat ? 'Hide' : 'Show'} Chat
      </button>

      <button onClick={onLeave} className="btn btn-warning">
        📞 Leave Room
      </button>
    </div>
  );
};

export default Controls;
