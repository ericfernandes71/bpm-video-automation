from fastapi import FastAPI, File, UploadFile, Form, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import StreamingResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import cv2
import numpy as np
import os
import tempfile
import shutil
import uuid
import math
import asyncio
import random
from typing import List, Optional
from pathlib import Path
import json
from sse_starlette.sse import EventSourceResponse

# Temporary storage
TEMP_DIR = Path(tempfile.gettempdir()) / "bpm_video_automation"
TEMP_DIR.mkdir(exist_ok=True)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    yield
    # Shutdown - cleanup temporary files
    if TEMP_DIR.exists():
        shutil.rmtree(TEMP_DIR)

app = FastAPI(title="BPM Video Automation", lifespan=lifespan)


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    """Log 4xx errors for troubleshooting"""
    if 400 <= exc.status_code < 500:
        print(f"\n{'='*60}")
        print(f"HTTP {exc.status_code} ERROR")
        print(f"{'='*60}")
        print(f"Path: {request.method} {request.url.path}")
        print(f"Detail: {exc.detail}")
        print(f"{'='*60}\n")
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail})


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Log 422 validation errors for troubleshooting"""
    errors = exc.errors()
    print(f"\n{'='*60}")
    print(f"HTTP 422 VALIDATION ERROR")
    print(f"{'='*60}")
    print(f"Path: {request.method} {request.url.path}")
    for err in errors:
        print(f"  - {err.get('loc', [])}: {err.get('msg', '')}")
    print(f"{'='*60}\n")
    return JSONResponse(status_code=422, content={"detail": errors})


# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "file://"],  # Allow both web and Electron
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Temporary storage
TEMP_DIR = Path(tempfile.gettempdir()) / "bpm_video_automation"
TEMP_DIR.mkdir(exist_ok=True)

# Processing status storage (in-memory for simplicity)
processing_status = {}

# Supported video extensions (OpenCV can read these)
ALLOWED_VIDEO_EXTENSIONS = {'.mp4', '.mov', '.avi', '.mkv', '.webm', '.wmv', '.flv', '.m4v', '.3gp'}


def get_video_info(video_path: str):
    """Get video properties"""
    cap = cv2.VideoCapture(video_path)
    fps = cap.get(cv2.CAP_PROP_FPS)
    frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    duration = frame_count / fps if fps > 0 else 0
    cap.release()
    return {
        "fps": fps,
        "frame_count": frame_count,
        "width": width,
        "height": height,
        "duration": duration
    }


def resize_with_letterbox(frame, target_width, target_height):
    """Resize frame maintaining aspect ratio with letterbox/pillarbox"""
    h, w = frame.shape[:2]
    target_aspect = target_width / target_height
    frame_aspect = w / h
    
    if frame_aspect > target_aspect:
        # Frame is wider - letterbox (black bars top/bottom)
        new_width = target_width
        new_height = int(target_width / frame_aspect)
    else:
        # Frame is taller - pillarbox (black bars left/right)
        new_height = target_height
        new_width = int(target_height * frame_aspect)
    
    resized = cv2.resize(frame, (new_width, new_height), interpolation=cv2.INTER_LINEAR)
    
    # Create black canvas
    canvas = np.zeros((target_height, target_width, 3), dtype=np.uint8)
    
    # Center the resized frame
    y_offset = (target_height - new_height) // 2
    x_offset = (target_width - new_width) // 2
    canvas[y_offset:y_offset+new_height, x_offset:x_offset+new_width] = resized
    
    return canvas


def apply_zoom_effect(frame, zoom_factor=1.1):
    """Apply subtle zoom effect"""
    h, w = frame.shape[:2]
    center_x, center_y = w // 2, h // 2
    
    # Calculate crop dimensions
    crop_w = int(w / zoom_factor)
    crop_h = int(h / zoom_factor)
    
    x1 = max(0, center_x - crop_w // 2)
    y1 = max(0, center_y - crop_h // 2)
    x2 = min(w, x1 + crop_w)
    y2 = min(h, y1 + crop_h)
    
    cropped = frame[y1:y2, x1:x2]
    zoomed = cv2.resize(cropped, (w, h), interpolation=cv2.INTER_LINEAR)
    
    return zoomed


def apply_shake_effect(frame, shake_intensity=5):
    """Apply slight shake/translation effect"""
    h, w = frame.shape[:2]
    dx = np.random.randint(-shake_intensity, shake_intensity + 1)
    dy = np.random.randint(-shake_intensity, shake_intensity + 1)
    
    M = np.float32([[1, 0, dx], [0, 1, dy]])
    shaken = cv2.warpAffine(frame, M, (w, h), borderMode=cv2.BORDER_REPLICATE)
    
    return shaken


def apply_rotation_effect(frame, max_rotation=2):
    """Apply slight rotation effect"""
    h, w = frame.shape[:2]
    angle = np.random.uniform(-max_rotation, max_rotation)
    center = (w // 2, h // 2)
    
    M = cv2.getRotationMatrix2D(center, angle, 1.0)
    rotated = cv2.warpAffine(frame, M, (w, h), borderMode=cv2.BORDER_REPLICATE)
    
    return rotated


def extract_random_clip(video_path: str, clip_duration: float):
    """Extract a random clip of given duration, returns frames + fps (matching working script)"""
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        return None, 0
    
    fps = cap.get(cv2.CAP_PROP_FPS)
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    duration = total_frames / fps if fps > 0 else 0
    
    if duration < clip_duration:
        cap.release()
        return None, 0
    
    start_time = random.uniform(0, duration - clip_duration)
    start_frame = int(start_time * fps)
    cap.set(cv2.CAP_PROP_POS_FRAMES, start_frame)
    
    frames = []
    frames_needed = int(clip_duration * fps)
    
    for _ in range(frames_needed):
        ok, frame = cap.read()
        if not ok:
            break
        frames.append(frame)
    
    cap.release()
    
    return frames, int(fps) if fps > 0 else 30


def resize_frame(frame, target_width: int, target_height: int):
    """Resize frame to target size with black bars if needed (matching working script)"""
    h, w = frame.shape[:2]
    scale = min(target_width / w, target_height / h)
    new_w = int(w * scale)
    new_h = int(h * scale)
    resized = cv2.resize(frame, (new_w, new_h))
    
    canvas = np.zeros((target_height, target_width, 3), dtype=np.uint8)
    x_off = (target_width - new_w) // 2
    y_off = (target_height - new_h) // 2
    canvas[y_off:y_off+new_h, x_off:x_off+new_w] = resized
    
    return canvas


async def process_video_async(
    video_paths: List[str],
    bpm: float,
    total_duration: float,
    number_of_clips: Optional[int],
    target_width: int,
    target_height: int,
    enable_zoom: bool,
    enable_shake: bool,
    enable_rotation: bool,
    random_order: bool,
    job_id: str
):
    """Generate ONE combined video from random segments"""
    try:
        beat_length = 60.0 / bpm
        if number_of_clips is None or number_of_clips <= 0:
            number_of_clips = int(total_duration / beat_length) if total_duration >= beat_length else 1
        else:
            number_of_clips = int(number_of_clips)
        clip_duration = beat_length
        if number_of_clips == 0:
            raise ValueError("Number of clips must be greater than 0")
        
        processing_status[job_id] = {
            "progress": 0,
            "status": "processing",
            "error": None,
            "output_paths": [],
            "total_clips": number_of_clips,
            "completed_clips": 0
        }
        
        available_videos = [v for v in video_paths if os.path.exists(v)]
        if not available_videos:
            raise ValueError("No valid video files found")
        if random_order:
            random.shuffle(available_videos)
        
        print(f"\n{'='*60}")
        print(f"VIDEO GENERATION STARTED")
        print(f"{'='*60}")
        print(f"Found {len(available_videos)} videos. Generating {number_of_clips} clips...")
        print(f"BPM: {bpm} → Beat length: {clip_duration:.2f}s per clip")
        print(f"{'='*60}\n")
        
        all_frames = []
        fps_final = 30
        
        for i in range(number_of_clips):
            vid = random.choice(available_videos)
            frames, fps = extract_random_clip(vid, clip_duration)
            if fps > 0:
                fps_final = fps
            if frames:
                for frame in frames:
                    processed_frame = frame.copy()
                    if enable_rotation and random.random() < 0.3:
                        processed_frame = apply_rotation_effect(processed_frame, max_rotation=2)
                    if enable_zoom and random.random() < 0.4:
                        processed_frame = apply_zoom_effect(processed_frame, zoom_factor=1.05 + random.random() * 0.1)
                    if enable_shake and random.random() < 0.5:
                        processed_frame = apply_shake_effect(processed_frame, shake_intensity=3)
                    resized_frame = resize_frame(processed_frame, target_width, target_height)
                    all_frames.append(resized_frame)
            
            processing_status[job_id]["completed_clips"] = i + 1
            progress = int(((i + 1) / number_of_clips) * 100)
            processing_status[job_id]["progress"] = min(progress, 99)
            print(f"Clip {i+1}/{number_of_clips} done → {os.path.basename(vid)}")
        
        output_path = TEMP_DIR / f"{job_id}_combined.mp4"
        fourcc = cv2.VideoWriter_fourcc(*'mp4v')
        writer = cv2.VideoWriter(str(output_path), fourcc, fps_final, (target_width, target_height))
        if not writer.isOpened():
            raise ValueError(f"Failed to open video writer for {output_path}")
        for frame in all_frames:
            writer.write(frame)
        writer.release()
        
        if not output_path.exists() or output_path.stat().st_size == 0:
            raise ValueError("Failed to create output video file")
        
        processing_status[job_id]["progress"] = 100
        processing_status[job_id]["status"] = "completed"
        processing_status[job_id]["output_paths"] = [str(output_path)]
        print(f"\n✅ Saved: {output_path} ({output_path.stat().st_size / 1024 / 1024:.2f} MB)\n")
        return [str(output_path)]
        
    except Exception as e:
        processing_status[job_id]["status"] = "error"
        processing_status[job_id]["error"] = str(e)
        import traceback
        traceback.print_exc()
        raise


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "ok", "message": "Backend is running"}


@app.post("/upload")
async def upload_videos(files: List[UploadFile] = File(...)):
    """Upload video files"""
    uploaded_paths = []
    errors = []
    
    if not files:
        raise HTTPException(status_code=400, detail="No files provided")
    
    print(f"Received {len(files)} file(s) for upload")
    
    for idx, file in enumerate(files):
        if not file.filename:
            error_msg = f"File {idx + 1} has no filename"
            print(f"Warning: {error_msg}")
            errors.append(error_msg)
            continue
            
        ext = os.path.splitext(file.filename)[1].lower()
        if ext not in ALLOWED_VIDEO_EXTENSIONS:
            error_msg = f"{file.filename} is not a supported video file (use MP4, MOV, AVI, MKV, WebM, WMV, FLV, M4V, 3GP)"
            print(f"Warning: {error_msg}")
            errors.append(error_msg)
            continue
        
        try:
            # Sanitize filename
            safe_filename = "".join(c for c in file.filename if c.isalnum() or c in (' ', '-', '_', '.')).strip()
            if not safe_filename:
                safe_filename = f"video_{idx + 1}.mp4"
            
            file_path = TEMP_DIR / f"{uuid.uuid4()}_{safe_filename}"
            
            # Ensure directory exists
            file_path.parent.mkdir(parents=True, exist_ok=True)
            
            print(f"Uploading file {idx + 1}/{len(files)}: {file.filename} -> {file_path}")
            
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
            
            # Verify file was written
            if file_path.exists():
                file_size = file_path.stat().st_size
                if file_size > 0:
                    uploaded_paths.append(str(file_path))
                    print(f"✓ Successfully uploaded {file.filename} ({file_size} bytes)")
                else:
                    error_msg = f"Failed to save {file.filename} (empty file)"
                    print(f"Error: {error_msg}")
                    errors.append(error_msg)
                    # Clean up empty file
                    try:
                        file_path.unlink()
                    except:
                        pass
            else:
                error_msg = f"Failed to save {file.filename} (file not created)"
                print(f"Error: {error_msg}")
                errors.append(error_msg)
        except Exception as e:
            error_msg = f"Error uploading {file.filename}: {str(e)}"
            print(f"Exception: {error_msg}")
            errors.append(error_msg)
            continue
    
    print(f"Upload complete: {len(uploaded_paths)}/{len(files)} files uploaded successfully")
    
    if not uploaded_paths:
        error_detail = "No valid video files uploaded"
        if errors:
            error_detail += f". Errors: {'; '.join(errors[:3])}"
        raise HTTPException(status_code=400, detail=error_detail)
    
    return {"uploaded_files": uploaded_paths, "count": len(uploaded_paths), "errors": errors if errors else None}


@app.post("/process-video")
async def process_video(
    bpm: float = Form(...),
    total_duration: float = Form(...),
    number_of_clips: Optional[int] = Form(default=None),
    number_of_videos: int = Form(default=1),
    target_width: int = Form(...),
    target_height: int = Form(...),
    video_paths: str = Form(...),  # JSON string of paths
    enable_zoom: bool = Form(default=False),
    enable_shake: bool = Form(default=False),
    enable_rotation: bool = Form(default=False),
    random_order: bool = Form(default=False)
):
    """Process videos and generate output"""
    try:
        video_list = json.loads(video_paths)
        if not video_list:
            raise HTTPException(status_code=400, detail="No video files provided")
        
        job_id = str(uuid.uuid4())
        
        print(f"Processing job {job_id} with {len(video_list)} source video(s):")
        for idx, path in enumerate(video_list):
            print(f"  {idx + 1}. {path}")
        
        # Start processing asynchronously
        asyncio.create_task(process_video_async(
            video_list,
            bpm,
            total_duration,
            number_of_clips,
            target_width,
            target_height,
            enable_zoom,
            enable_shake,
            enable_rotation,
            random_order,
            job_id
        ))
        
        return {"job_id": job_id, "status": "started"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/status/{job_id}")
async def get_status(job_id: str):
    """Get processing status"""
    if job_id not in processing_status:
        raise HTTPException(status_code=404, detail="Job not found")
    
    status = processing_status[job_id]
    return status


@app.get("/download/{job_id}/{video_index}")
async def download_video(job_id: str, video_index: int):
    """Download a specific processed video from a batch job"""
    if job_id not in processing_status:
        raise HTTPException(status_code=404, detail="Job not found")
    
    status = processing_status[job_id]
    if status["status"] != "completed":
        raise HTTPException(status_code=400, detail="Videos not ready")
    
    output_paths = status.get("output_paths", [])
    if not output_paths or video_index >= len(output_paths):
        raise HTTPException(status_code=404, detail="Video index not found")
    
    output_path = output_paths[video_index]
    if not os.path.exists(output_path):
        raise HTTPException(status_code=404, detail="Video file not found")
    
    return FileResponse(
        output_path,
        media_type="video/mp4",
        filename=f"bpm_video_{video_index + 1}.mp4"
    )


@app.get("/stream/{job_id}")
async def stream_status(job_id: str):
    """Server-sent events for status updates"""
    async def event_generator():
        while True:
            if job_id not in processing_status:
                yield {"event": "error", "data": json.dumps({"error": "Job not found"})}
                break
            
            status = processing_status[job_id]
            yield {"event": "progress", "data": json.dumps(status)}
            
            if status["status"] in ["completed", "error"]:
                break
            
            await asyncio.sleep(0.5)
    
    return EventSourceResponse(event_generator())


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

