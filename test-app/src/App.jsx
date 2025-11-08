import { useState, useRef, useEffect } from 'react';
import { io } from 'socket.io-client';
import './App.css';

const SERVER_URL = 'http://localhost:3001';

function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [serverStatus, setServerStatus] = useState('');
  const [audioChunks, setAudioChunks] = useState([]);
  const [recordingTime, setRecordingTime] = useState(0);
  
  const mediaRecorderRef = useRef(null);
  const socketRef = useRef(null);
  const timerRef = useRef(null);

  // Check server health on mount
  useEffect(() => {
    checkServerHealth();
  }, []);

  // Initialize WebSocket connection
  useEffect(() => {
    socketRef.current = io(SERVER_URL);

    socketRef.current.on('connect', () => {
      setIsConnected(true);
      console.log('✅ Connected to Whisprr server');
    });

    socketRef.current.on('disconnect', () => {
      setIsConnected(false);
      console.log('❌ Disconnected from Whisprr server');
    });

    socketRef.current.on('audio-processed', (data) => {
      console.log('📢 Audio processed:', data);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const checkServerHealth = async () => {
    try {
      const response = await fetch(`${SERVER_URL}/health`);
      const data = await response.json();
      setServerStatus(`✅ Server is running - ${data.message}`);
      console.log('Server health:', data);
    } catch (error) {
      setServerStatus('❌ Server is not running. Please start the server first.');
      console.error('Server health check failed:', error);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      const chunks = [];
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
          
          // Send chunk via WebSocket for real-time processing
          if (socketRef.current && socketRef.current.connected) {
            const reader = new FileReader();
            reader.onload = () => {
              socketRef.current.emit('audio-stream', reader.result);
            };
            reader.readAsArrayBuffer(event.data);
          }
        }
      };

      mediaRecorder.onstop = () => {
        setAudioChunks(chunks);
        stream.getTracks().forEach(track => track.stop());
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      };

      mediaRecorder.start(1000); // Capture data every second
      setIsRecording(true);
      setRecordingTime(0);
      
      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      
      console.log('🎤 Recording started');
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      console.log('⏹️ Recording stopped');
    }
  };

  const uploadAudio = async () => {
    if (audioChunks.length === 0) {
      alert('No audio recorded. Please record audio first.');
      return;
    }

    setUploadStatus('Uploading...');

    try {
      const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');

      const response = await fetch(`${SERVER_URL}/upload`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      
      if (data.success) {
        setUploadStatus(`✅ Upload successful! File: ${data.filename}`);
        console.log('Upload response:', data);
      } else {
        setUploadStatus('❌ Upload failed');
      }
    } catch (error) {
      setUploadStatus('❌ Upload error: ' + error.message);
      console.error('Upload error:', error);
    }
  };

  const clearRecording = () => {
    setAudioChunks([]);
    setUploadStatus('');
    setRecordingTime(0);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="app">
      <div className="container">
        <h1>🎤 Whisprr Audio Test App</h1>
        
        <div className="status-section">
          <div className={`status-badge ${serverStatus.includes('✅') ? 'connected' : 'disconnected'}`}>
            {serverStatus || 'Checking server...'}
          </div>
          <div className={`status-badge ${isConnected ? 'connected' : 'disconnected'}`}>
            WebSocket: {isConnected ? '✅ Connected' : '❌ Disconnected'}
          </div>
        </div>

        <div className="recording-section">
          <div className="recording-indicator">
            {isRecording && <span className="pulse"></span>}
            <span className="time">{formatTime(recordingTime)}</span>
          </div>

          <div className="button-group">
            <button
              onClick={startRecording}
              disabled={isRecording}
              className={`btn btn-primary ${isRecording ? 'disabled' : ''}`}
            >
              🎙️ Start Recording
            </button>

            <button
              onClick={stopRecording}
              disabled={!isRecording}
              className={`btn btn-danger ${!isRecording ? 'disabled' : ''}`}
            >
              ⏹️ Stop Recording
            </button>
          </div>

          {audioChunks.length > 0 && !isRecording && (
            <div className="recorded-section">
              <p className="success-message">✅ Audio recorded ({audioChunks.length} chunks)</p>
              
              <div className="button-group">
                <button onClick={uploadAudio} className="btn btn-success">
                  📤 Upload to Server
                </button>
                <button onClick={clearRecording} className="btn btn-secondary">
                  🗑️ Clear
                </button>
              </div>

              {uploadStatus && (
                <div className={`upload-status ${uploadStatus.includes('✅') ? 'success' : 'error'}`}>
                  {uploadStatus}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="info-section">
          <h3>📝 Instructions</h3>
          <ol>
            <li>Make sure the Whisprr server is running: <code>whisprr listen --port=3001</code></li>
            <li>Click "Start Recording" to record audio from your microphone</li>
            <li>Click "Stop Recording" when finished</li>
            <li>Click "Upload to Server" to send the audio to the server</li>
            <li>Audio chunks are also sent via WebSocket in real-time</li>
          </ol>
        </div>

        <div className="endpoints-section">
          <h3>🔗 Server Endpoints</h3>
          <ul>
            <li><strong>Health:</strong> GET {SERVER_URL}/health</li>
            <li><strong>Upload:</strong> POST {SERVER_URL}/upload</li>
            <li><strong>WebSocket:</strong> {SERVER_URL}</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default App;
