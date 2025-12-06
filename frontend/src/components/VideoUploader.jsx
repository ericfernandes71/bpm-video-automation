import React, { useRef } from 'react';
import VideoThumbnail from './VideoThumbnail';

function VideoUploader({ onUpload, uploadedFiles = [], onRemoveFile }) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files).filter(file => 
      file.type === 'video/mp4' || file.name.toLowerCase().endsWith('.mp4')
    );
    
    if (files.length > 0) {
      onUpload(files);
    }
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter(file => 
      file.type === 'video/mp4' || file.name.toLowerCase().endsWith('.mp4')
    );
    
    if (files.length > 0) {
      onUpload(files);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">Upload Source Videos</h2>
        {uploadedFiles.length > 0 && (
          <span className="text-sm text-gray-400">
            {uploadedFiles.length} video{uploadedFiles.length !== 1 ? 's' : ''} ready
          </span>
        )}
      </div>
      
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center hover:border-blue-500 transition-colors cursor-pointer bg-gray-900/50"
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".mp4,video/mp4"
          onChange={handleFileChange}
          className="hidden"
        />
        
        <svg
          className="mx-auto h-12 w-12 text-gray-400 mb-4"
          stroke="currentColor"
          fill="none"
          viewBox="0 0 48 48"
        >
          <path
            d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        
        <p className="text-lg text-gray-300 mb-2">
          Click to upload or drag and drop
        </p>
        <p className="text-sm text-gray-400">
          MP4 files only • Select multiple files to combine them
        </p>
      </div>

      {uploadedFiles.length > 0 && (
        <div className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-green-200 font-medium text-lg">
              ✓ {uploadedFiles.length} video{uploadedFiles.length !== 1 ? 's' : ''} uploaded
            </p>
            {uploadedFiles.length > 0 && (
              <button
                onClick={() => {
                  if (window.confirm(`Remove all ${uploadedFiles.length} video(s)?`)) {
                    uploadedFiles.forEach(file => onRemoveFile?.(file));
                  }
                }}
                className="text-red-400 hover:text-red-300 text-sm"
              >
                Clear All
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 max-h-96 overflow-y-auto p-2">
            {uploadedFiles.map((file, index) => (
              <VideoThumbnail 
                key={`${file.name}-${file.size}-${index}`}
                file={file}
                onRemove={onRemoveFile}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default VideoUploader;

