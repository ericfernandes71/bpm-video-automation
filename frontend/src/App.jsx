import React, { useState, useEffect } from 'react';
import VideoUploader from './components/VideoUploader';
import Controls from './components/Controls';
import ProgressDisplay from './components/ProgressDisplay';
import GeneratedVideos from './components/GeneratedVideos';
import { uploadVideos, processVideo, getStatus, checkBackendConnection } from './services/api';

// Helper to build troubleshooting details from axios error
function getErrorDetails(err, context) {
  if (!err?.response) return null;
  const { status, statusText, data } = err.response;
  const config = err.config || err.response.config;
  const url = config ? `${config.baseURL || ''}${config.url || ''}` : '—';
  return {
    context,
    statusCode: status,
    statusText,
    url: url || '—',
    method: config?.method?.toUpperCase?.() || '—',
    responseData: data,
  };
}

// Helper function to extract error message from FastAPI error responses
function extractErrorMessage(error) {
  if (!error) return 'An unknown error occurred';
  
  // If it's already a string, return it
  if (typeof error === 'string') return error;
  
  // If it's an Error object, get the message
  if (error.message) return error.message;
  
  // Handle FastAPI validation error format {type, loc, msg, input}
  if (typeof error === 'object') {
    // Check if it's a validation error object directly
    if (error.msg && (error.loc || error.type)) {
      const loc = Array.isArray(error.loc) ? error.loc.slice(1).join('.') : '';
      return `${loc ? loc + ': ' : ''}${error.msg}`;
    }
    
    // Handle FastAPI error response structure
    if (error.response?.data) {
      const detail = error.response.data.detail;
      
      // If detail is a string, return it
      if (typeof detail === 'string') return detail;
      
      // If detail is an array of validation errors, format them
      if (Array.isArray(detail)) {
        return detail.map(err => {
          const loc = Array.isArray(err.loc) ? err.loc.slice(1).join('.') : '';
          return `${loc ? loc + ': ' : ''}${err.msg || 'Validation error'}`;
        }).join('; ');
      }
      
      // If detail is a single validation error object
      if (typeof detail === 'object' && detail.msg) {
        const loc = Array.isArray(detail.loc) ? detail.loc.slice(1).join('.') : '';
        return `${loc ? loc + ': ' : ''}${detail.msg}`;
      }
    }
    
    // Fallback: stringify the object if we can't extract a message
    try {
      return JSON.stringify(error);
    } catch {
      return 'An error occurred. Please try again.';
    }
  }
  
  return 'An error occurred. Please try again.';
}

function ErrorDisplay({ message, details, onDismiss }) {
  const [showDetails, setShowDetails] = useState(false);
  return (
    <div className="bg-red-900/50 border border-red-500 rounded-lg p-4 mb-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-red-200 font-medium">{message}</p>
          {details && (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => setShowDetails(!showDetails)}
                className="text-sm text-red-300 hover:text-red-200 underline focus:outline-none"
              >
                {showDetails ? 'Hide troubleshooting details' : 'Show troubleshooting details'}
              </button>
              {showDetails && (
                <div className="mt-3 p-3 bg-gray-900/80 rounded text-sm font-mono text-gray-300 overflow-x-auto">
                  <p><span className="text-gray-500">Step:</span> {details.context}</p>
                  <p><span className="text-gray-500">HTTP Status:</span> {details.statusCode} {details.statusText || ''}</p>
                  <p><span className="text-gray-500">Request:</span> {details.method} {details.url || '—'}</p>
                  <p className="mt-2"><span className="text-gray-500">Response:</span></p>
                  <pre className="mt-1 p-2 bg-black/40 rounded overflow-x-auto text-xs">
                    {JSON.stringify(details.responseData, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="text-red-400 hover:text-red-300 text-sm shrink-0"
          aria-label="Dismiss"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

function App() {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [videoPaths, setVideoPaths] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('idle'); // idle, processing, completed, error
  const [error, setError] = useState(null);
  const [errorDetails, setErrorDetails] = useState(null); // { context, statusCode, responseData, url }
  const [downloadUrls, setDownloadUrls] = useState([]);
  const [completedClips, setCompletedClips] = useState(0);
  const [totalClips, setTotalClips] = useState(0);
  const [backendConnected, setBackendConnected] = useState(null); // null = checking, true = connected, false = disconnected

  // Check backend connection on mount
  useEffect(() => {
    const checkConnection = async () => {
      try {
        await checkBackendConnection();
        setBackendConnected(true);
        // Only clear error if it was the "backend not running" message (so we don't wipe 400/422 troubleshooting)
        setError(prev => prev === 'Backend is not running. Please start the backend server on http://localhost:8000' ? null : prev);
      } catch (err) {
        setBackendConnected(false);
        setError('Backend is not running. Please start the backend server on http://localhost:8000');
        setErrorDetails(null);
      }
    };
    checkConnection();
    // Check every 5 seconds
    const interval = setInterval(checkConnection, 5000);
    return () => clearInterval(interval);
  }, []);
  const [controls, setControls] = useState({
    bpm: 120,
    duration: 30,
    aspectRatio: '9:16',
    customWidth: 1080,
    customHeight: 1920,
    enableZoom: false,
    enableShake: false,
    enableRotation: false,
    randomOrder: false
  });

  const handleFileUpload = async (files) => {
    try {
      setError(null);
      setErrorDetails(null);
      setUploading(true);

      if (!files || files.length === 0) {
        setError('Please select at least one video file');
        setUploading(false);
        return;
      }

      // Convert to array if needed
      const filesArray = Array.isArray(files) ? files : Array.from(files);
      console.log(`Uploading ${filesArray.length} file(s)...`);

      const allowedExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.wmv', '.flv', '.m4v', '.3gp'];
      const isVideo = (file) => {
        const ext = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
        return allowedExtensions.includes(ext);
      };

      const formData = new FormData();
      filesArray.forEach((file, index) => {
        if (isVideo(file)) {
          formData.append('files', file);
          console.log(`Added file ${index + 1}: ${file.name} (${file.size} bytes)`);
        } else {
          console.warn(`Skipping unsupported file: ${file.name}`);
        }
      });

      const filesToUpload = formData.getAll('files');
      if (filesToUpload.length === 0) {
        setError('Please upload valid video files (MP4, MOV, AVI, MKV, WebM, WMV, FLV, M4V, 3GP)');
        setUploading(false);
        return;
      }

      console.log(`Sending ${filesToUpload.length} file(s) to backend...`);

      const response = await uploadVideos(formData);
      
      console.log('Upload response:', response.data);
      
      if (response.data && response.data.uploaded_files) {
        const uploadedPaths = response.data.uploaded_files;
        console.log(`Backend received ${uploadedPaths.length} file(s)`);
        
        // Only append files that were successfully uploaded
        // Match uploaded files with paths by index
        const successfullyUploaded = filesArray.slice(0, uploadedPaths.length);
        
        // Append new files to existing ones
        setUploadedFiles(prev => {
          const newFiles = [...prev, ...successfullyUploaded];
          console.log(`Total uploaded files in state: ${newFiles.length}`);
          return newFiles;
        });
        setVideoPaths(prev => {
          const newPaths = [...prev, ...uploadedPaths];
          console.log(`Total video paths in state: ${newPaths.length}`);
          return newPaths;
        });
        setError(null);
        setBackendConnected(true);
      } else {
        setError('Unexpected response from server');
      }
    } catch (err) {
      console.error('Upload error:', err);
      setErrorDetails(getErrorDetails(err, 'Upload'));
      if (err.message && err.message.includes('Cannot connect')) {
        setBackendConnected(false);
      }
      const errorMessage = extractErrorMessage(err) || 'Failed to upload videos. Make sure the backend is running on http://localhost:8000';
      setError(errorMessage);
    } finally {
      setUploading(false);
    }
  };

  const handleProcess = async () => {
    if (videoPaths.length === 0) {
      setError('Please upload at least one video file');
      return;
    }

    console.log(`Processing video with ${videoPaths.length} source video(s):`, videoPaths);

    try {
      setError(null);
      setErrorDetails(null);
      setProcessing(true);
      setStatus('processing');
      setProgress(0);
      setCompletedClips(0);
      setTotalClips(0);

      // Calculate dimensions based on aspect ratio
      let width, height;
      switch (controls.aspectRatio) {
        case '9:16':
          width = 1080;
          height = 1920;
          break;
        case '16:9':
          width = 1920;
          height = 1080;
          break;
        case '1:1':
          width = 1080;
          height = 1080;
          break;
        case '4:5':
          width = 1080;
          height = 1350;
          break;
        case 'custom':
          width = controls.customWidth;
          height = controls.customHeight;
          break;
        default:
          width = 1080;
          height = 1920;
      }

      const response = await processVideo({
        bpm: controls.bpm,
        total_duration: controls.duration,
        target_width: width,
        target_height: height,
        video_paths: JSON.stringify(videoPaths),
        enable_zoom: controls.enableZoom,
        enable_shake: controls.enableShake,
        enable_rotation: controls.enableRotation,
        random_order: controls.randomOrder
      });

      const newJobId = response.data.job_id;

      // Poll for status
      const pollInterval = setInterval(async () => {
        try {
          const statusResponse = await getStatus(newJobId);
          const jobStatus = statusResponse.data;

          const currentProgress = jobStatus.progress || 0;
          setProgress(currentProgress);
          setStatus(jobStatus.status);
          
          // Update clip counts if available
          if (jobStatus.completed_clips !== undefined) {
            setCompletedClips(jobStatus.completed_clips);
          }
          if (jobStatus.total_clips !== undefined) {
            setTotalClips(jobStatus.total_clips);
          }

          if (jobStatus.status === 'completed') {
            clearInterval(pollInterval);
            setProcessing(false);
            
            const outputPaths = jobStatus.output_paths || [];
            if (outputPaths.length > 0) {
              setDownloadUrls([`http://localhost:8000/download/${newJobId}/0`]);
            }
            setProgress(100);
          } else if (jobStatus.status === 'error') {
            clearInterval(pollInterval);
            setProcessing(false);
            const errorMsg = typeof jobStatus.error === 'string' ? jobStatus.error : JSON.stringify(jobStatus.error);
            setError(errorMsg || 'Processing failed');
            setStatus('error');
          }
        } catch (err) {
          clearInterval(pollInterval);
          setProcessing(false);
          setErrorDetails(getErrorDetails(err, 'Status check'));
          setError(extractErrorMessage(err) || 'Failed to check status');
          setStatus('error');
        }
      }, 500);
    } catch (err) {
      setProcessing(false);
      setStatus('error');
      setErrorDetails(getErrorDetails(err, 'Process video'));
      setError(extractErrorMessage(err) || 'Failed to process video');
    }
  };

  const handleReset = () => {
      setProcessing(false);
      setProgress(0);
      setStatus('idle');
      setError(null);
      setErrorDetails(null);
      setDownloadUrls([]);
      setCompletedClips(0);
      setTotalClips(0);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-5xl font-bold text-center mb-2 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-600">
            BPM Video Automation
          </h1>
          <p className="text-center text-gray-400 mb-8">
            Stitch random video clips to a beat
          </p>

          {backendConnected === false && (
            <div className="bg-red-900/50 border border-red-500 rounded-lg p-4 mb-6">
              <p className="text-red-200 font-semibold">⚠️ Backend Connection Error</p>
              <p className="text-red-300 text-sm mt-2">
                The backend server is not running. Please start it with:
              </p>
              <code className="block mt-2 p-2 bg-gray-900 rounded text-green-400 text-sm">
                cd backend<br/>
                python main.py
              </code>
            </div>
          )}

          {backendConnected === true && (
            <div className="bg-green-900/30 border border-green-600 rounded-lg p-3 mb-6">
              <p className="text-green-200 text-sm">✓ Backend connected</p>
            </div>
          )}

          <div className="bg-gray-800 rounded-lg shadow-2xl p-6 mb-6">
            <VideoUploader 
              onUpload={handleFileUpload} 
              uploadedFiles={uploadedFiles}
              uploading={uploading}
              onRemoveFile={(fileToRemove) => {
                const index = uploadedFiles.indexOf(fileToRemove);
                const newFiles = uploadedFiles.filter(f => f !== fileToRemove);
                setUploadedFiles(newFiles);
                // Remove corresponding video path
                if (index >= 0 && index < videoPaths.length) {
                  const newPaths = [...videoPaths];
                  newPaths.splice(index, 1);
                  setVideoPaths(newPaths);
                }
              }}
            />
          </div>

          {error && (
            <ErrorDisplay
              message={typeof error === 'string' ? error : extractErrorMessage(error)}
              details={errorDetails}
              onDismiss={() => { setError(null); setErrorDetails(null); }}
            />
          )}

          <div className="bg-gray-800 rounded-lg shadow-2xl p-6 mb-6">
            <Controls 
              controls={controls} 
              setControls={setControls}
              disabled={processing || status === 'processing'}
            />
          </div>

          <div className="bg-gray-800 rounded-lg shadow-2xl p-6 mb-6">
            <div className="mb-4">
              {videoPaths.length > 0 && (
                <p className="text-gray-300 text-sm mb-2">
                  Ready to generate from <span className="font-semibold text-blue-400">{videoPaths.length}</span> source video{videoPaths.length !== 1 ? 's' : ''}
                </p>
              )}
            </div>
            <button
              onClick={handleProcess}
              disabled={processing || videoPaths.length === 0}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-600 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-lg text-lg transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {processing ? (
                <>Processing from {videoPaths.length} video{videoPaths.length !== 1 ? 's' : ''}...</>
              ) : (
                <>Generate Video from {videoPaths.length} Source{videoPaths.length !== 1 ? 's' : ''}</>
              )}
            </button>
          </div>

          {(processing || status === 'completed') && (
            <div className="bg-gray-800 rounded-lg shadow-2xl p-6 mb-6">
              <ProgressDisplay 
                progress={progress} 
                status={status}
                completedClips={completedClips}
                totalClips={totalClips}
              />
            </div>
          )}

          {status === 'completed' && downloadUrls.length > 0 && (
            <div className="bg-gray-800 rounded-lg shadow-2xl p-6">
              <GeneratedVideos videoUrls={downloadUrls} onReset={handleReset} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;

