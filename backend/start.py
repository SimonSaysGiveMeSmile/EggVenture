#!/usr/bin/env python3
"""
JobHatch Startup Script
This script starts the JobHatch resume processing backend and serves the frontend.
"""

import os
import sys
import subprocess
import time
import webbrowser
import threading
import signal
import platform

# Check if we're on Windows
is_windows = platform.system() == "Windows"

def setup_environment():
    """Set up the Python environment if needed."""
    print("Setting up environment...")
    
    # Create necessary directories
    os.makedirs('users/user1/resumes', exist_ok=True)
    os.makedirs('users/user1/cover_letters', exist_ok=True)
    os.makedirs('users/user1/experiences', exist_ok=True)
    
    # Install required packages if needed
    try:
        print("Checking for required packages...")
        import flask
        import pdfplumber
        import PyPDF2
        import openai
        import reportlab
        print("All required packages are installed.")
    except ImportError as e:
        print(f"Missing package: {e}")
        print("Installing required packages...")
        pip_cmd = [sys.executable, "-m", "pip", "install", "-r", "server/requirements.txt"]
        subprocess.run(pip_cmd, check=True)

def start_backend():
    """Start the backend Flask server."""
    print("Starting backend server...")
    
    # Command to run the backend server
    if is_windows:
        # On Windows, use a shell for proper Python execution
        server_process = subprocess.Popen(
            "python server/server.py",
            shell=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )
    else:
        # On Unix-like systems
        server_process = subprocess.Popen(
            [sys.executable, "server/server.py"],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )
    
    # Wait for server to start
    print("Waiting for server to start...")
    time.sleep(3)
    return server_process

def serve_frontend():
    """Serve the frontend using a simple HTTP server."""
    print("Starting frontend server...")
    
    if is_windows:
        # On Windows, use a shell
        frontend_process = subprocess.Popen(
            "python -m http.server 8000",
            shell=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )
    else:
        # On Unix-like systems
        frontend_process = subprocess.Popen(
            [sys.executable, "-m", "http.server", "8000"],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )
    
    return frontend_process

def open_browser():
    """Open the browser to the app."""
    print("Opening browser...")
    webbrowser.open("http://localhost:8000/app.html")

def monitor_output(process, name):
    """Monitor and print output from a subprocess."""
    for line in iter(process.stdout.readline, ""):
        if line:
            print(f"[{name}] {line.strip()}")
    
    for line in iter(process.stderr.readline, ""):
        if line:
            print(f"[{name} ERROR] {line.strip()}")

def handle_shutdown(backend_process, frontend_process):
    """Handle proper shutdown of all processes."""
    def signal_handler(sig, frame):
        print("\nShutting down JobHatch...")
        
        if backend_process:
            print("Stopping backend server...")
            if is_windows:
                # On Windows, we need to terminate the process differently
                backend_process.terminate()
            else:
                backend_process.send_signal(signal.SIGTERM)
            backend_process.wait(timeout=5)
        
        if frontend_process:
            print("Stopping frontend server...")
            if is_windows:
                frontend_process.terminate()
            else:
                frontend_process.send_signal(signal.SIGTERM)
            frontend_process.wait(timeout=5)
        
        print("Shutdown complete. Goodbye!")
        sys.exit(0)
    
    signal.signal(signal.SIGINT, signal_handler)
    signal.signal(signal.SIGTERM, signal_handler)

def main():
    """Main function to start everything."""
    print("Starting JobHatch...")
    
    # Set up environment
    setup_environment()
    
    # Start backend
    backend_process = start_backend()
    
    # Start frontend
    frontend_process = serve_frontend()
    
    # Set up proper shutdown
    handle_shutdown(backend_process, frontend_process)
    
    # Start monitoring threads
    backend_thread = threading.Thread(
        target=monitor_output, 
        args=(backend_process, "Backend"),
        daemon=True
    )
    backend_thread.start()
    
    frontend_thread = threading.Thread(
        target=monitor_output, 
        args=(frontend_process, "Frontend"),
        daemon=True
    )
    frontend_thread.start()
    
    # Open browser
    open_browser()
    
    print("JobHatch is running!")
    print("Press Ctrl+C to stop.")
    
    try:
        # Keep the main thread alive
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        pass

if __name__ == "__main__":
    main() 