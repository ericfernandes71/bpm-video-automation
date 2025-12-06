# Testing Guide

## Quick Start Testing

### Step 1: Start Backend

Open a terminal/PowerShell and run:
```powershell
cd backend
python main.py
```

**Expected output:**
```
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8000
```

**Test backend health:**
- Open browser: http://localhost:8000/health
- Should see: `{"status":"ok","message":"Backend is running"}`

### Step 2: Start Frontend (New Terminal)

Open a **NEW** terminal/PowerShell and run:
```powershell
cd frontend
npm start
```

**Expected output:**
```
Compiled successfully!
You can now view bpm-video-automation-frontend in the browser.
Local:            http://localhost:3000
```

The browser should open automatically to http://localhost:3000

---

## Testing Checklist

### ✅ Upload Multiple Videos
1. Click "Upload Videos" area
2. Select **multiple MP4 files** (Ctrl+Click to select 5 videos)
3. **Verify:**
   - All videos appear as thumbnails in a grid
   - Counter shows "✓ X videos uploaded"
   - Each thumbnail shows video name and file size
   - Browser console shows: "Uploading X file(s)..."

### ✅ Check Console Logs
1. Open browser DevTools (F12)
2. Go to Console tab
3. Upload videos and verify logs:
   - "Uploading 5 file(s)..."
   - "Added file 1: video.mp4"
   - "Backend received 5 file(s)"
   - "Total uploaded files in state: 5"

### ✅ Check Backend Logs
Look at backend terminal - should show:
```
Received 5 file(s) for upload
Uploading file 1/5: video1.mp4 -> ...
✓ Successfully uploaded video1.mp4 (XXX bytes)
...
Upload complete: 5/5 files uploaded successfully
```

### ✅ Test Video Settings
1. Set BPM (e.g., 120)
2. Set Duration (e.g., 30 seconds)
3. Set "Number of Clips to Generate" (or leave empty for auto)
4. Choose aspect ratio
5. Enable/disable effects

### ✅ Generate Video
1. Click "Generate Video" button
2. **Verify:**
   - Progress bar appears
   - Progress updates (0% → 100%)
   - Status shows "Processing..."
   - Backend processes all uploaded videos

### ✅ Test Remove Functionality
1. Hover over a video thumbnail
2. Click the red X button
3. **Verify:** Video is removed from list
4. Try "Clear All" button

### ✅ Test Video Preview
1. After video completes, verify:
   - Thumbnail appears first (clickable)
   - Click thumbnail → video plays
   - Download button works
   - "Create Another" resets the state

---

## Common Issues & Solutions

### Backend not starting?
- Check if port 8000 is in use
- Verify Python dependencies: `pip install -r requirements.txt`
- Check Python version: `python --version` (needs 3.8+)

### Frontend not starting?
- Check if port 3000 is in use
- Install dependencies: `npm install`
- Check Node version: `node --version` (needs 16+)

### "Network Error"?
- Make sure backend is running on port 8000
- Check backend terminal for errors
- Verify CORS settings

### Only 1 video uploads?
- Check browser console for errors
- Check backend terminal logs
- Verify all files are MP4 format
- Try uploading one at a time to isolate issue

---

## Quick Test Script

Test backend manually:
```powershell
# Test health endpoint
curl http://localhost:8000/health

# Or visit in browser:
# http://localhost:8000/health
```

---

## What to Look For

✅ **Success Indicators:**
- All 5 videos show as thumbnails
- Backend logs show "5/5 files uploaded"
- Console shows correct file counts
- Video generation uses all uploaded videos
- Progress bar completes successfully

❌ **Failure Indicators:**
- Only 1 thumbnail appears
- Backend shows "1/X files uploaded"
- Console errors about file uploads
- Network errors in browser
- Videos not processing correctly

