# 🧪 Testing Guide - BPM Video Automation

## ✅ Quick Test Steps

### Step 1: Start Backend
Open PowerShell/Command Prompt:
```powershell
cd backend
python main.py
```
✅ Wait for: `INFO: Uvicorn running on http://0.0.0.0:8000`

### Step 2: Start Frontend
Open a **NEW** PowerShell/Command Prompt:
```powershell
cd frontend
npm start
```
✅ Browser should open to http://localhost:3000

---

## 🎯 Test Scenario: Generate 5 Clips

### Test Checklist:

#### 1. Upload Videos
- [ ] Upload 2-3 MP4 video files
- [ ] See thumbnails appear in grid
- [ ] Verify all videos show up

#### 2. Configure Settings
- [ ] Set **BPM**: 120
- [ ] Set **Duration Per Clip**: 10 seconds
- [ ] Set **Number of Clips to Generate**: 5
- [ ] Choose aspect ratio: 9:16
- [ ] (Optional) Enable effects

#### 3. Generate Clips
- [ ] Click "Generate Video from X Sources"
- [ ] Watch progress bar update
- [ ] Check backend terminal for logs:
  ```
  ============================================================
  CLIP GENERATION STARTED
  ============================================================
  Number of clips to generate: 5
  Duration per clip: 10.00 seconds
  Source videos available: 3
    [Clip 1/5]
    📹 Source video: 'video1.mp4'
    ⏱️  Target duration: 10.00 seconds
    ✂️  Extracted 300 frames (10.00s) from random position
    ✅ Clip 1 complete: 10.00s
  ```

#### 4. Verify Results
- [ ] See "Your 5 Generated Clips are Ready! 🎉"
- [ ] See 5 clip cards in grid
- [ ] Each clip has thumbnail
- [ ] Click thumbnail - video should play
- [ ] Click "Download Clip X" - should download
- [ ] Verify downloaded clips are:
  - [ ] Approximately 10 seconds each
  - [ ] Different segments from source videos
  - [ ] Processed/resized videos

---

## 🔍 What to Look For

### ✅ Success Indicators:
- Progress bar moves smoothly (0% → 100%)
- Backend logs show each clip being processed
- Each clip is exactly the duration you specified
- Clips are randomly selected from source videos
- Each clip can be downloaded separately

### ❌ Problem Indicators:
- Progress bar stuck at 0%
- Clips are full-length videos (not cut)
- Clips are all from same video
- Clips are wrong duration
- Download buttons don't work

---

## 📊 Backend Logs to Watch

You should see something like:
```
============================================================
CLIP GENERATION STARTED
============================================================
Number of clips to generate: 5
Duration per clip: 10.00 seconds
Source videos available: 3
  1. video1.mp4
  2. video2.mp4
  3. video3.mp4
============================================================

[Clip 1/5]
  📹 Source video: 'video1.mp4'
  ⏱️  Target duration: 10.00 seconds
  ✂️  Extracted 300 frames (10.00s) from random position
  🎬 Processing 300 frames...
     - Resizing to 1080x1920
  ✅ Clip 1 complete: 10.00s (2.34 MB)

[Clip 2/5]
  📹 Source video: 'video3.mp4'
  ...
```

---

## 🐛 Troubleshooting

**If clips are wrong duration:**
- Check backend logs for actual duration
- Verify "Duration Per Clip" setting

**If clips aren't random:**
- Check backend logs - should show different source videos
- Verify you uploaded multiple videos

**If download doesn't work:**
- Check browser console (F12) for errors
- Verify backend completed processing
- Check backend logs for file paths

---

## 🎬 Ready to Test!

Start both servers and follow the checklist above. The detailed logs will help identify any issues.

