# How to Run the BPM Video Automation Program

## 🚀 Quick Start - Two Steps

You need to run **TWO things** at the same time:
1. **Backend** (Python server)
2. **Frontend** (React web app)

---

## Step 1: Start Backend (Terminal 1)

### Option A: Use Batch File (Easiest)
**Double-click:** `start_backend.bat`

### Option B: Manual Command
Open PowerShell or Command Prompt and run:

```powershell
cd backend
python main.py
```

**✅ You'll know it's working when you see:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000
```

**✅ Test it:** Open http://localhost:8000/health in your browser

**⚠️ Keep this window open!** Don't close it.

---

## Step 2: Start Frontend (Terminal 2)

Open a **NEW** PowerShell/Command Prompt window:

### Option A: Use Batch File (Easiest)
**Double-click:** `start_frontend.bat`

### Option B: Manual Command
```powershell
cd frontend
npm start
```

**✅ You'll know it's working when:**
- Browser automatically opens to http://localhost:3000
- You see: `Compiled successfully!`

---

## 📋 Visual Guide

```
┌─────────────────────────────────────────┐
│  TERMINAL 1 (Backend)                   │
├─────────────────────────────────────────┤
│  cd backend                             │
│  python main.py                         │
│  INFO: Uvicorn running on :8000        │
│  ← Keep this window open               │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  TERMINAL 2 (Frontend)                  │
├─────────────────────────────────────────┤
│  cd frontend                            │
│  npm start                              │
│  Compiled successfully!                 │
│  Local: http://localhost:3000          │
│  ← Keep this window open               │
└─────────────────────────────────────────┘
```

---

## 🎯 Using the Application

1. **Open Browser:** http://localhost:3000 (should open automatically)

2. **Upload Videos:**
   - Click upload area or drag & drop
   - Select multiple MP4 files

3. **Configure Settings:**
   - Set BPM (e.g., 120)
   - Set Duration (e.g., 30 seconds)
   - Set "Number of Clips to Generate" (e.g., 5)
   - Choose aspect ratio

4. **Generate:**
   - Click "Generate Video from X Sources"
   - Watch progress bar

5. **Download:**
   - When complete, download your clips!

---

## 🔧 Troubleshooting

### Backend Won't Start?
- Check if port 8000 is in use
- Make sure Python is installed: `python --version`
- Install dependencies: `pip install -r backend/requirements.txt`

### Frontend Won't Start?
- Make sure Node.js is installed: `node --version`
- Install dependencies: `cd frontend && npm install`
- Check if port 3000 is in use

### "Backend Connection Error"?
- Make sure backend is running (Terminal 1)
- Refresh the browser page (F5)
- Check http://localhost:8000/health in browser

### Port Already in Use?
- Close any other programs using ports 8000 or 3000
- Or change ports in the code

---

## 📝 Quick Reference

**Backend URL:** http://localhost:8000
**Frontend URL:** http://localhost:3000

**Backend Health Check:** http://localhost:8000/health
**Backend API Docs:** http://localhost:8000/docs

---

## 🎬 What You Need

- **Python 3.8+** (check: `python --version`)
- **Node.js 16+** (check: `node --version`)
- **MP4 video files** to upload

That's it! 🎉

