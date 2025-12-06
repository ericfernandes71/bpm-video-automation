import React, { useState, useRef, useEffect } from 'react';

function VideoPreview({ downloadUrl, onDownload, onReset }) {
  const [thumbnail, setThumbnail] = useState(null);
  const [showVideo, setShowVideo] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!downloadUrl || !videoRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    const generateThumbnail = () => {
      const handleLoadedMetadata = () => {
        video.currentTime = Math.min(1, video.duration / 2);
      };

      const handleSeeked = () => {
        if (canvas && video) {
          const ctx = canvas.getContext('2d');
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          setThumbnail(canvas.toDataURL('image/jpeg', 0.8));
        }
      };

      video.addEventListener('loadedmetadata', handleLoadedMetadata);
      video.addEventListener('seeked', handleSeeked);

      video.src = downloadUrl;

      return () => {
        video.removeEventListener('loadedmetadata', handleLoadedMetadata);
        video.removeEventListener('seeked', handleSeeked);
      };
    };

    generateThumbnail();
  }, [downloadUrl]);

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Your Generated Video is Ready! 🎉</h2>
      
      <div className="mb-6">
        {/* Hidden video and canvas for thumbnail */}
        <video ref={videoRef} className="hidden" />
        <canvas ref={canvasRef} className="hidden" />

        {!showVideo && thumbnail ? (
          <div className="relative group">
            <div 
              className="relative cursor-pointer rounded-lg overflow-hidden shadow-lg bg-black"
              onClick={() => setShowVideo(true)}
            >
              <img 
                src={thumbnail} 
                alt="Video thumbnail"
                className="w-full rounded-lg"
                style={{ maxHeight: '600px', objectFit: 'contain' }}
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                <div className="bg-blue-600/90 group-hover:bg-blue-600 rounded-full p-4 transform transition-transform group-hover:scale-110">
                  <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                </div>
              </div>
            </div>
            <p className="text-center text-gray-400 text-sm mt-2">Click thumbnail to play video</p>
          </div>
        ) : (
          <div>
            <video
              src={downloadUrl}
              controls
              className="w-full rounded-lg shadow-lg bg-black"
              style={{ maxHeight: '600px' }}
              autoPlay
            >
              Your browser does not support the video tag.
            </video>
            <button
              onClick={() => setShowVideo(false)}
              className="mt-2 text-gray-400 hover:text-gray-200 text-sm"
            >
              ← Back to thumbnail
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-4">
        <button
          onClick={onDownload}
          className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
        >
          Download Video
        </button>
        <button
          onClick={onReset}
          className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
        >
          Create Another
        </button>
      </div>
    </div>
  );
}

export default VideoPreview;

