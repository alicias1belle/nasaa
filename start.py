#!/usr/bin/env python3
"""
Kazakhstan Urban Planning Dashboard - Startup Script
Simple HTTP server to run the application locally
"""

import http.server
import socketserver
import webbrowser
import os
import sys
from pathlib import Path

def start_server(port=8000):
    """Start the HTTP server and open the application in browser"""
    
    # Change to the script directory
    script_dir = Path(__file__).parent
    os.chdir(script_dir)
    
    # Create a simple HTTP server
    handler = http.server.SimpleHTTPRequestHandler
    
    try:
        with socketserver.TCPServer(("", port), handler) as httpd:
            print(f"🌍 Kazakhstan Urban Planning Dashboard")
            print(f"🚀 Server starting on http://localhost:{port}")
            print(f"📊 NASA Earth Observation Data Integration")
            print(f"🏙️ Smart City Development for Kazakhstan")
            print(f"\n✨ Features:")
            print(f"   • Interactive Kazakhstan map with environmental issues")
            print(f"   • Almaty city planning recommendations")
            print(f"   • Climate predictions and analytics")
            print(f"   • NASA satellite data integration")
            print(f"\n🌐 Opening browser...")
            
            # Open browser
            webbrowser.open(f'http://localhost:{port}')
            
            print(f"\n🔄 Server running... Press Ctrl+C to stop")
            httpd.serve_forever()
            
    except KeyboardInterrupt:
        print(f"\n🛑 Server stopped")
        sys.exit(0)
    except OSError as e:
        if e.errno == 48:  # Address already in use
            print(f"❌ Port {port} is already in use. Trying port {port + 1}...")
            start_server(port + 1)
        else:
            print(f"❌ Error starting server: {e}")
            sys.exit(1)

if __name__ == "__main__":
    start_server()
