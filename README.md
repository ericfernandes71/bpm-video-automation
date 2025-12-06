# BPM Video Automation

A full-stack web application that stitches together random video clips synchronized to a BPM (Beats Per Minute). Built with FastAPI backend and React + Tailwind CSS frontend.

## Features

- 🎬 Upload multiple MP4 video files
- 🎵 Set custom BPM to sync clips to the beat
- ⏱️ Control final video duration
- 📐 Multiple aspect ratio presets (9:16, 16:9, 1:1, 4:5, Custom)
- ✨ Optional effects:
  - Zoom effect
  - Shake effect
  - Rotation jitter
  - Random clip order
- 📊 Real-time processing progress
- 🎥 Video preview and download

## Project Structure

```
bpm-automation/
├── backend/
│   ├── main.py
│   └── requirements.txt
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── VideoUploader.jsx
│   │   │   ├── Controls.jsx
│   │   │   ├── ProgressDisplay.jsx
│   │   │   └── VideoPreview.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
└── README.md
```

## Prerequisites

- Python 3.8+
- Node.js 16+ and npm
- FFmpeg (for video codec support)

## 🚀 Quick URLs

- **Main Application:** http://localhost:3000 (Open this in your browser!)
- **Backend API:** http://localhost:8000
- **Health Check:** http://localhost:8000/health
- **API Documentation:** http://localhost:8000/docs

## Installation & Setup

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Run the backend server:
```bash
python main.py
```

**✅ Backend runs on:** `http://localhost:8000`
- Test it: Visit http://localhost:8000/health in your browser

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

**✅ Frontend runs on:** `http://localhost:3000`
- **This is the main application URL you should open!**
- The browser should open automatically

## Usage

1. **Upload Videos**: Click or drag and drop MP4 video files into the upload area
2. **Configure Settings**:
   - Set BPM (Beats Per Minute)
   - Set total duration in seconds
   - Choose aspect ratio or set custom dimensions
   - Enable optional effects
3. **Generate Video**: Click "Generate Video" and wait for processing
4. **Download**: Once complete, preview and download your video

## How It Works

### BPM Logic
- `beat_length = 60 / bpm` (seconds per beat)
- `number_of_clips = total_duration / beat_length`
- Each clip is cut to match the beat length

### Video Processing
- Uses OpenCV for all video operations (no MoviePy)
- Randomly selects segments from uploaded videos
- Resizes frames to target aspect ratio with letterbox/pillarbox padding
- Applies optional effects (zoom, shake, rotation)
- Concatenates all frames using cv2.VideoWriter with mp4v codec

### Technical Details
- Backend uses FastAPI with async processing
- Frontend polls status endpoint for progress updates
- Temporary files are stored in system temp directory
- Video output uses mp4v codec for compatibility

## API Endpoints

- `POST /upload` - Upload video files
- `POST /process-video` - Start video processing
- `GET /status/{job_id}` - Get processing status
- `GET /download/{job_id}` - Download completed video
- `GET /stream/{job_id}` - Server-sent events for status (alternative)

## Troubleshooting

### Backend Issues
- Ensure OpenCV is installed correctly: `pip install opencv-python`
- Check that Python 3.8+ is being used
- Verify port 8000 is not in use

### Frontend Issues
- Clear browser cache if UI doesn't update
- Check browser console for errors
- Verify backend is running on port 8000
- Ensure CORS is properly configured

### Video Processing Issues
- Ensure uploaded videos are valid MP4 files
- Check that videos have sufficient length for the requested duration
- Verify FFmpeg codec support if playback issues occur

## License

MIT License - Feel free to use and modify as needed.

## Notes

- Temporary files are cleaned up on server shutdown
- Large video files may take longer to process
- Processing time depends on video resolution and duration
- The application is optimized for local development

