# 🎤 Whisprr Audio Test App

A React test application for testing the Whisprr Audio Server endpoints.

## Features

- ✅ Real-time audio recording from microphone
- ✅ HTTP upload to `/upload` endpoint
- ✅ WebSocket connection for real-time streaming
- ✅ Server health check
- ✅ Visual recording timer
- ✅ Beautiful, responsive UI

## Prerequisites

1. **Whisprr Audio Server must be running**:
   ```bash
   # From the parent directory
   cd ..
   npm install
   whisprr listen --port=3001
   ```

## Installation

```bash
# Navigate to test-app directory
cd test-app

# Install dependencies
npm install
```

## Running the Test App

```bash
npm run dev
```

The app will start on `http://localhost:5173`

## How to Use

1. **Start the Whisprr Server** (in a separate terminal):
   ```bash
   whisprr listen --port=3001
   ```

2. **Open the test app** in your browser: `http://localhost:5173`

3. **Check Status**: The app will automatically check if the server is running

4. **Record Audio**:
   - Click "🎙️ Start Recording"
   - Allow microphone permissions when prompted
   - Speak into your microphone
   - Click "⏹️ Stop Recording" when done

5. **Upload Audio**:
   - Click "📤 Upload to Server"
   - The audio will be sent to the server via HTTP POST
   - You'll see the upload status

6. **Real-time Streaming**:
   - While recording, audio chunks are automatically sent via WebSocket
   - Check the server console to see real-time processing

## What Gets Tested

### HTTP Endpoint
- **POST `/upload`**: Uploads recorded audio file
- Sends audio as multipart/form-data
- Server converts it to WAV using FFmpeg

### WebSocket Connection
- Connects to `ws://localhost:3001`
- Sends real-time audio chunks during recording
- Receives `audio-processed` events from server

### Health Check
- **GET `/health`**: Checks if server is running
- Displays server status in the UI

## Troubleshooting

### Server Not Running
If you see "❌ Server is not running":
1. Make sure you've installed the server dependencies
2. Start the server: `whisprr listen --port=3001`
3. Refresh the test app

### Microphone Permission Denied
- Allow microphone access in your browser
- Check browser settings if blocked

### CORS Errors
The server is configured with CORS enabled by default (`--cors=*`)

## Development

Built with:
- React 18
- Vite
- Socket.IO Client
- MediaRecorder API

## Architecture

```
Test App (http://localhost:5173)
    ↓
    ├── HTTP POST → http://localhost:3001/upload
    └── WebSocket → ws://localhost:3001
```
