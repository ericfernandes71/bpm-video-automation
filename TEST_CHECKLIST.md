# Testing Checklist - BPM Video Automation

## Quick Test Guide

### ✅ Pre-Test Setup

1. **Start Backend:**
   ```bash
   cd backend
   python main.py
   ```
   - Should see: `INFO: Uvicorn running on http://0.0.0.0:8000`
   - Test: Visit http://localhost:8000/health

2. **Start Frontend (New Terminal):**
   ```bash
   cd frontend
   npm start
   ```
   - Should open http://localhost:3000 automatically

---

## Test Scenario: Generate 5 Clips

### Step 1: Upload Videos
- [ ] Upload 2-3 source MP4 videos
- [ ] Verify all videos show as thumbnails in grid
- [ ] Check browser console (F12) - should see upload logs

### Step 2: Configure Settings
- [ ] Set BPM (e.g., 120)
- [ ] Set Duration (e.g., 30 seconds)
- [ ] **Set "Number of Clips to Generate" = 5**
- [ ] Choose aspect ratio (e.g., 9:16)
- [ ] Enable/disable effects as desired

### Step 3: Generate Clips
- [ ] Click "Generate Video from X Sources" button
- [ ] **Verify progress bar appears**
- [ ] **Watch progress:**
   - Should show: "Generating clips... (1/5 clips completed)"
   - Progress bar should move: 0% → 20% → 40% → 60% → 80% → 100%
- [ ] Check backend terminal for logs:
   ```
   Generating 5 separate clip videos from X source video(s)
   Generated clip 1/5: ...
   Generated clip 2/5: ...
   ...
   Clip generation complete: 5/5 clips generated
   ```

### Step 4: Download Clips
- [ ] When complete, should see "Your 5 Generated Clips are Ready! 🎉"
- [ ] Should see 5 clip cards in a grid
- [ ] Each clip should have:
   - [ ] Thumbnail preview (click to play)
   - [ ] "Download Clip 1", "Download Clip 2", etc. button
- [ ] Click each download button - should download the clip
- [ ] Verify downloaded files are separate MP4 files

---

## Expected Behavior

✅ **Correct:**
- 5 separate clip files generated
- Each clip is a standalone video file
- Progress bar updates smoothly
- All 5 clips show with thumbnails
- Each clip can be downloaded individually

❌ **Incorrect:**
- Only 1 video generated
- Progress bar stuck at 0%
- "Download" buttons don't work
- Clips not showing after processing

---

## Troubleshooting

### Progress Bar Not Moving?
- Check backend terminal for errors
- Verify videos are valid MP4 files
- Check browser console (F12) for errors

### Clips Not Showing?
- Check if status shows "completed"
- Check browser console for downloadUrls array
- Verify backend logs show "Clip generation complete"

### Downloads Not Working?
- Check backend terminal for download request errors
- Verify file paths exist in backend logs
- Try clicking download button again

### Backend Errors?
- Check Python version: `python --version` (needs 3.8+)
- Verify all dependencies: `pip install -r requirements.txt`
- Check OpenCV installation: `python -c "import cv2; print(cv2.__version__)"`

---

## Quick Status Check

**Backend Health:**
```bash
curl http://localhost:8000/health
# Should return: {"status":"ok","message":"Backend is running"}
```

**Check Backend Logs:**
- Look for: "Generating X separate clip videos"
- Look for: "Generated clip X/Y"
- Look for: "Clip generation complete"

**Check Frontend Console (F12):**
- Look for: "Processing video with X source video(s)"
- Look for: upload/download logs
- Check Network tab for API responses

---

## Success Criteria

✅ All tests pass when:
1. Multiple clips are generated (based on "Number of Clips" setting)
2. Progress bar updates correctly
3. All clips appear in grid after completion
4. Each clip can be downloaded as a separate file
5. No errors in browser console or backend terminal

