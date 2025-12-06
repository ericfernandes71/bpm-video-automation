import React, { useState, useRef, useEffect } from 'react';

function GeneratedVideoItem({ videoUrl, index, total }) {
  const [thumbnail, setThumbnail] = useState(null);
  const [showVideo, setShowVideo] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!videoUrl || !videoRef.current) return;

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

      video.src = videoUrl;

      return () => {
        video.removeEventListener('loadedmetadata', handleLoadedMetadata);
        video.removeEventListener('seeked', handleSeeked);
      };
    };

    generateThumbnail();
  }, [videoUrl]);

  const handleDownload = () => {
    // Open in new tab for download
    window.open(videoUrl, '_blank');
  };

  return (
    <div className="bg-gray-700 rounded-lg overflow-hidden border border-gray-600">
      <div className="p-4">
        <h3 className="text-lg font-semibold text-white mb-3">
          Clip {index + 1} of {total}
        </h3>
        
        {/* Hidden video and canvas for thumbnail */}
        <video ref={videoRef} className="hidden" />
        <canvas ref={canvasRef} className="hidden" />

        {!showVideo && thumbnail ? (
          <div className="relative group mb-4">
            <div 
              className="relative cursor-pointer rounded-lg overflow-hidden bg-black"
              onClick={() => setShowVideo(true)}
              style={{ aspectRatio: '9/16', maxHeight: '400px' }}
            >
              <img 
                src={thumbnail} 
                alt={`Video ${index + 1} thumbnail`}
                className="w-full h-full object-contain"
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                <div className="bg-blue-600/90 group-hover:bg-blue-600 rounded-full p-3 transform transition-transform group-hover:scale-110">
                  <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                </div>
              </div>
            </div>
            <p className="text-center text-gray-400 text-xs mt-2">Click to play</p>
          </div>
        ) : (
          <div className="mb-4">
            <div className="relative bg-black rounded-lg overflow-hidden" style={{ aspectRatio: '9/16', maxHeight: '400px' }}>
              <video
                src={videoUrl}
                controls
                className="w-full h-full object-contain"
                autoPlay
              >
                Your browser does not support the video tag.
              </video>
            </div>
            {showVideo && (
              <button
                onClick={() => setShowVideo(false)}
                className="mt-2 text-gray-400 hover:text-gray-200 text-xs"
              >
                ← Back to thumbnail
              </button>
            )}
          </div>
        )}

        <button
          onClick={handleDownload}
          className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200"
        >
          Download Clip {index + 1}
        </button>
      </div>
    </div>
  );
}

function GeneratedVideos({ videoUrls, onReset }) {
  if (!videoUrls || videoUrls.length === 0) {
    return null;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold">
          Your {videoUrls.length} Generated Clip{videoUrls.length !== 1 ? 's' : ''} {videoUrls.length !== 1 ? 'are' : 'is'} Ready! 🎉
        </h2>
        <button
          onClick={onReset}
          className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-all"
        >
          Create More
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {videoUrls.map((url, index) => (
          <GeneratedVideoItem
            key={index}
            videoUrl={url}
            index={index}
            total={videoUrls.length}
          />
        ))}
      </div>
    </div>
  );
}

export default GeneratedVideos;

