import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 300000, // 5 minutes for large file uploads
});

// Helper to check if backend is reachable
export const checkBackendConnection = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/health`, { timeout: 5000 });
    return response.data;
  } catch (error) {
    throw new Error('Backend is not reachable. Make sure it\'s running on http://localhost:8000');
  }
};

// For multipart/form-data, axios automatically sets Content-Type with boundary
export const uploadVideos = async (formData) => {
  try {
    return await api.post('/upload', formData, {
      timeout: 300000, // 5 minutes
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          console.log(`Upload progress: ${percentCompleted}%`);
        }
      },
    });
  } catch (error) {
    if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
      throw new Error('Cannot connect to backend. Please make sure the backend is running on http://localhost:8000');
    }
    throw error;
  }
};

export const processVideo = async (params) => {
  const formData = new FormData();
  
  // Always include required fields
  formData.append('bpm', String(params.bpm));
  formData.append('total_duration', String(params.total_duration));
  formData.append('target_width', String(params.target_width));
  formData.append('target_height', String(params.target_height));
  formData.append('video_paths', params.video_paths);
  
  // Only include optional fields if they have values
  if (params.number_of_clips !== null && params.number_of_clips !== undefined) {
    formData.append('number_of_clips', String(params.number_of_clips));
  }
  
  // Boolean fields - send as strings
  formData.append('enable_zoom', String(params.enable_zoom || false));
  formData.append('enable_shake', String(params.enable_shake || false));
  formData.append('enable_rotation', String(params.enable_rotation || false));
  formData.append('random_order', String(params.random_order || false));
  
  return api.post('/process-video', formData);
};

export const getStatus = async (jobId) => {
  return axios.get(`${API_BASE_URL}/status/${jobId}`);
};

export const downloadVideo = async (jobId) => {
  return axios.get(`${API_BASE_URL}/download/${jobId}`, {
    responseType: 'blob',
  });
};

