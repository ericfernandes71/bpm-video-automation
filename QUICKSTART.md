# Quick Start Guide

## 🚀 URLs

### Main Application (Web Interface)
**http://localhost:3000**

This is where you'll access the full web application with the UI.

### Backend API (Testing/Health Check)
**http://localhost:8000**

- Health check: **http://localhost:8000/health**
- API docs: **http://localhost:8000/docs** (Auto-generated Swagger UI)
- Alternative docs: **http://localhost:8000/redoc**

---

## ⚡ Quick Start

### Step 1: Start Backend

Open a terminal and run:
```bash
cd backend
python main.py
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
```

**✅ Test:** Open http://localhost:8000/health in your browser

### Step 2: Start Frontend

Open a **NEW** terminal window and run:
```bash
cd frontend
npm install    # Only needed the first time
npm start
```

You should see:
```
Compiled successfully!
Local:            http://localhost:3000
```

### Step 3: Use the Application

1. Open **http://localhost:3000** in your browser
2. Upload MP4 video files
3. Configure BPM, duration, and aspect ratio
4. Click "Generate Video"
5. Download your result!

---

## 🧪 Testing Endpoints

### Backend Health Check
```bash
# Using curl
curl http://localhost:8000/health

# Or visit in browser
http://localhost:8000/health
```

Expected response:
```json
{"status": "ok", "message": "Backend is running"}
```

### Test Backend with Python
```bash
python test_backend.py
```

---

## 📝 Notes

- Both servers must be running for the app to work
- Backend must start first (frontend checks for connection)
- If you see "Backend Connection Error" in the UI, make sure backend is running on port 8000
- The UI will automatically show connection status at the top

