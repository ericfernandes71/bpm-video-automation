import React, { useRef } from 'react';
import VideoThumbnail from './VideoThumbnail';

function VideoUploader({ onUpload, uploadedFiles = [], onRemoveFile, uploading = false }) {
  const fileInputRef = useRef(null);

  const allowedExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.wmv', '.flv', '.m4v', '.3gp'];
  const isVideo = (file) => {
    const ext = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
    return allowedExtensions.includes(ext);
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files).filter(isVideo);
    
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
    const files = Array.from(e.dataTransfer.files).filter(isVideo);
    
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
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer bg-gray-900/50 ${
          uploading ? 'border-blue-500 cursor-wait' : 'border-gray-600 hover:border-blue-500'
        }`}
        onClick={() => !uploading && fileInputRef.current?.click()}
      >
        {uploading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/90 rounded-lg z-10">
            <svg className="animate-spin h-12 w-12 text-blue-400 mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <p className="text-blue-300 font-medium">Uploading videos...</p>
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".mp4,.mov,.avi,.mkv,.webm,.wmv,.flv,.m4v,.3gp,video/mp4,video/quicktime,video/x-msvideo,video/x-matroska,video/webm,video/x-ms-wmv,video/x-flv,video/x-m4v,video/3gpp"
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
          MP4, MOV, AVI, MKV, WebM & more • Select multiple files to combine them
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

