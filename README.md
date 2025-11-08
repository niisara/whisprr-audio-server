# 🎤 Whisprr Audio Server

A standalone CLI audio server with embedded FFmpeg for audio processing and real-time transcription capabilities.

## Features

- ✅ Standalone CLI tool with embedded FFmpeg
- ✅ No external FFmpeg installation required
- ✅ CORS support for web app integration
- ✅ WebSocket support for real-time audio streaming
- ✅ HTTP endpoints for audio upload
- ✅ Automatic audio format conversion
- ✅ Cross-platform (Windows, macOS, Linux)

## Installation

Install globally via npm:

```bash
npm install -g whisprr-audio-server
```

## Usage

### Start the server

```bash
whisprr listen --port=3001
```

### Options

- `--port` or `-p`: Port to run the server on (default: 3001)
- `--cors` or `-c`: CORS origin (default: "*" - allows all origins)

### Examples

```bash
# Start on default port 3001 with open CORS
whisprr listen

# Start on custom port
whisprr listen --port=8080

# Start with specific CORS origin
whisprr listen --cors=http://localhost:5173

# Combine options
whisprr listen --port=3001 --cors=http://localhost:5173
```

## API Endpoints

### Health Check
```
GET /health
```

Returns server status and FFmpeg information.

### Upload Audio
```
POST /upload
Content-Type: multipart/form-data
Body: audio file (field name: "audio")
```

Uploads and converts audio to WAV format.

### WebSocket Events

Connect to `ws://localhost:3001` for real-time audio streaming.

**Client → Server:**
- `audio-stream`: Send audio stream chunks

**Server → Client:**
- `audio-processed`: Receive processing confirmation

## Web App Integration

Connect from your web application:

```javascript
// HTTP Example
const formData = new FormData();
formData.append('audio', audioBlob, 'recording.webm');

fetch('http://localhost:3001/upload', {
  method: 'POST',
  body: formData
})
  .then(response => response.json())
  .then(data => console.log(data));

// WebSocket Example
import { io } from 'socket.io-client';

const socket = io('http://localhost:3001');

socket.on('connect', () => {
  console.log('Connected to Whisprr server');
});

socket.emit('audio-stream', audioData);

socket.on('audio-processed', (data) => {
  console.log('Audio processed:', data);
});
```

## Development

### Local Testing

```bash
# Install dependencies
npm install

# Run locally
node bin/whisprr.js listen --port=3001

# Or use npm link for global testing
npm link
whisprr listen --port=3001
```

### Project Structure

```
whisprr-audio-server/
├── bin/
│   └── whisprr.js          # CLI entry point
├── lib/
│   └── server.js           # Server implementation
├── index.js                # Module exports
├── package.json            # Package configuration
└── README.md              # Documentation
```

## FFmpeg

This package includes FFmpeg binaries via `@ffmpeg-installer/ffmpeg`. No separate FFmpeg installation is required!

## License

MIT

## Author

Your Name

## Issues & Support

For issues and feature requests, please visit the GitHub repository.
