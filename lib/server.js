const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;
const ffmpeg = require('fluent-ffmpeg');

// Set FFmpeg path to the embedded binary
ffmpeg.setFfmpegPath(ffmpegPath);

function startServer(port = 3001, corsOrigin = '*') {
  const app = express();
  const server = http.createServer(app);
  
  // Configure CORS
  const corsOptions = {
    origin: corsOrigin,
    methods: ['GET', 'POST'],
    credentials: true
  };
  
  app.use(cors(corsOptions));
  app.use(express.json());
  
  // Configure Socket.IO with CORS
  const io = new Server(server, {
    cors: corsOptions
  });
  
  // Create uploads directory if it doesn't exist
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  
  // Configure multer for file uploads
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, 'audio-' + uniqueSuffix + path.extname(file.originalname));
    }
  });
  
  const upload = multer({ storage });
  
  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({ 
      status: 'ok', 
      message: 'Whisprr Audio Server is running',
      ffmpeg: ffmpegPath
    });
  });
  
  // Audio upload endpoint
  app.post('/upload', upload.single('audio'), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file provided' });
    }
    
    const audioPath = req.file.path;
    const outputPath = audioPath.replace(path.extname(audioPath), '.wav');
    
    // Convert audio to WAV using FFmpeg
    ffmpeg(audioPath)
      .toFormat('wav')
      .on('end', () => {
        console.log('✅ Audio converted successfully');
        
        // Clean up original file
        fs.unlinkSync(audioPath);
        
        res.json({
          success: true,
          message: 'Audio uploaded and converted',
          filename: path.basename(outputPath)
        });
      })
      .on('error', (err) => {
        console.error('❌ FFmpeg conversion error:', err);
        res.status(500).json({ error: 'Audio conversion failed' });
      })
      .save(outputPath);
  });
  
  // WebSocket connection handling
  io.on('connection', (socket) => {
    console.log('🔌 Client connected:', socket.id);
    
    socket.on('audio-stream', (data) => {
      // Handle real-time audio streaming
      console.log('📢 Received audio stream chunk');
      
      // Echo back for testing or process as needed
      socket.emit('audio-processed', {
        timestamp: Date.now(),
        message: 'Audio chunk received'
      });
    });
    
    socket.on('disconnect', () => {
      console.log('🔌 Client disconnected:', socket.id);
    });
  });
  
  // Start server
  server.listen(port, () => {
    console.log('');
    console.log('✨ Whisprr Audio Server is running!');
    console.log(`📍 HTTP Server: http://localhost:${port}`);
    console.log(`🔌 WebSocket: ws://localhost:${port}`);
    console.log(`🎯 Health Check: http://localhost:${port}/health`);
    console.log(`🎤 Upload Endpoint: http://localhost:${port}/upload`);
    console.log(`🛠️  FFmpeg: ${ffmpegPath}`);
    console.log('');
    console.log('Press Ctrl+C to stop the server');
  });
  
  // Graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n👋 Shutting down server...');
    server.close(() => {
      console.log('✅ Server stopped');
      process.exit(0);
    });
  });
  
  return server;
}

module.exports = { startServer };
