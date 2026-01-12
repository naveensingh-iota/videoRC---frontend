const VideoGrid = ({ localVideoRef, userName, peers, participantCount }) => {
  const getGridColumns = () => {
    if (peers.length === 0) return '1fr';
    if (peers.length <= 3) return 'repeat(2, 1fr)';
    return 'repeat(auto-fit, minmax(280px, 1fr))';
  };

  return (
    <div className="videos-container" style={{ gridTemplateColumns: getGridColumns() }}>
      <div className="video-box">
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted
          className="video-player"
        />
        <div className="video-label">{userName} (You)</div>
        <div className="participant-count">
          {participantCount} {participantCount === 1 ? 'participant' : 'participants'}
        </div>
      </div>

      {peers.map(({ id, stream, joining }) => (
        <div key={id} className="video-box">
          {joining || !stream ? (
            <div className="video-loading">
              <div className="loading-spinner"></div>
              <p>Connecting...</p>
            </div>
          ) : (
            <video
              autoPlay
              playsInline
              className="video-player"
              ref={(video) => {
                if (video && stream && video.srcObject !== stream) {
                  video.srcObject = stream;
                  video.onloadedmetadata = () => {
                    video.play().catch(() => {});
                  };
                }
              }}
            />
          )}
          <div className="video-label">Participant {id.substring(0, 6)}</div>
        </div>
      ))}
    </div>
  );
};

export default VideoGrid;
