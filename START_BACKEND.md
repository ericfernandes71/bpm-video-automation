# How to Start the Backend Server

## Option 1: Use the Batch File (Easiest)

**Double-click:** `start_backend.bat`

Or run in PowerShell:
```powershell
.\start_backend.bat
```

## Option 2: Manual Start

Open PowerShell or Command Prompt in the project folder and run:

```powershell
cd backend
python main.py
```

## Option 3: With Virtual Environment (Recommended)

```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

---

## Verify Backend is Running

**Option 1: Check in Browser**
- Open: http://localhost:8000/health
- Should see: `{"status":"ok","message":"Backend is running"}`

**Option 2: Check API Docs**
- Open: http://localhost:8000/docs
- Should see FastAPI automatic documentation

**Option 3: Check Terminal Output**
- Should see: `INFO: Uvicorn running on http://0.0.0.0:8000`

---

## Common Issues

### Port 8000 Already in Use
If you get an error about port 8000 being in use:
1. Find what's using it: `netstat -ano | findstr :8000`
2. Kill the process or change the port in `main.py`

### Python Not Found
- Make sure Python is installed: `python --version`
- If not found, try `py` instead of `python`

### Dependencies Missing
Run: `pip install -r backend/requirements.txt`

### OpenCV Issues
Some systems need: `pip install opencv-python-headless` instead

---

## Quick Start Commands

**Windows PowerShell:**
```powershell
cd "C:\Users\hippi\OneDrive\Desktop\Code\bpm automation"
cd backend
python main.py
```

**Keep it Running:**
- Don't close the terminal window
- Keep it running while using the frontend
- Press `Ctrl+C` to stop

