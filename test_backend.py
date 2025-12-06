#!/usr/bin/env python3
"""Quick test script to verify backend is working"""
import requests
import sys

try:
    response = requests.get("http://localhost:8000/health", timeout=5)
    if response.status_code == 200:
        print("✓ Backend is running and responding!")
        print(f"Response: {response.json()}")
        sys.exit(0)
    else:
        print(f"✗ Backend returned status code: {response.status_code}")
        sys.exit(1)
except requests.exceptions.ConnectionError:
    print("✗ Cannot connect to backend on http://localhost:8000")
    print("\nMake sure the backend is running:")
    print("  cd backend")
    print("  python main.py")
    sys.exit(1)
except Exception as e:
    print(f"✗ Error: {e}")
    sys.exit(1)

