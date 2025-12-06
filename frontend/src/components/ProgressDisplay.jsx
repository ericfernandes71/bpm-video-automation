import React from 'react';

function ProgressDisplay({ progress, status, completedClips = 0, totalClips = 0 }) {
  const getStatusText = () => {
    switch (status) {
      case 'processing':
        if (totalClips > 0) {
          return `Generating clips... (${completedClips}/${totalClips} clips completed)`;
        }
        return 'Processing your clips...';
      case 'completed':
        if (totalClips > 0) {
          return `All ${totalClips} clips generated!`;
        }
        return 'Clip generation complete!';
      case 'error':
        return 'An error occurred';
      default:
        return 'Ready';
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Processing Status</h2>
      
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-gray-300">{getStatusText()}</span>
          <span className="text-gray-300 font-semibold">{progress}%</span>
        </div>
        
        <div className="w-full bg-gray-700 rounded-full h-4 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {status === 'processing' && (
        <div className="flex items-center text-gray-400">
          <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Please wait while we process your video...
        </div>
      )}
    </div>
  );
}

export default ProgressDisplay;

