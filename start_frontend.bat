@echo off
echo Starting React Frontend...
cd frontend
if not exist node_modules (
    echo Installing dependencies...
    call npm install
)
npm start

