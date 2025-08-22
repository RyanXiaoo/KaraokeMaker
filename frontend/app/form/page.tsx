'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';

interface FileInfo {
  name: string;
  size: number;
}

type VolumeLevel = 'none' | 'low' | 'medium';
type ProcessingStatus = 'idle' | 'processing' | 'success' | 'error';

export default function FormPage() {
  const [song, setSong] = useState('');
  const [artist, setArtist] = useState('');
  const [volume, setVolume] = useState<VolumeLevel>('low');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileInfo, setFileInfo] = useState<FileInfo | null>(null);
  const [status, setStatus] = useState<ProcessingStatus>('idle');
  const [taskId, setTaskId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  // API Base URL
  const API_BASE_URL = 'http://localhost:5001/api';

  // File validation
  const isValidFile = (file: File): boolean => {
    const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/flac', 'audio/mp4', 'audio/aac', 'audio/ogg'];
    const allowedExtensions = ['.mp3', '.wav', '.flac', '.m4a', '.aac', '.ogg'];
    
    const fileName = file.name.toLowerCase();
    const isValidExtension = allowedExtensions.some(ext => fileName.endsWith(ext));
    
    return allowedTypes.includes(file.type) || isValidExtension;
  };

  // Handle file selection
  const handleFileSelection = (file: File) => {
    if (!isValidFile(file)) {
      alert('Please select a valid audio file (MP3, WAV, FLAC, M4A, AAC, or OGG)');
      return;
    }
    
    if (file.size > 100 * 1024 * 1024) {
      alert('File size must be less than 100MB');
      return;
    }
    
    setSelectedFile(file);
    setFileInfo({ name: file.name, size: file.size });
  };

  // File input change handler
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelection(file);
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    dropZoneRef.current?.classList.add('border-orange-300', 'bg-orange-50');
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dropZoneRef.current?.classList.remove('border-orange-300', 'bg-orange-50');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dropZoneRef.current?.classList.remove('border-orange-300', 'bg-orange-50');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelection(files[0]);
    }
  };

  // Remove file
  const removeFile = () => {
    setSelectedFile(null);
    setFileInfo(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Map volume to quality
  const mapVolumeToQuality = (volume: VolumeLevel): string => {
    const volumeMap = {
      'none': 'fast',
      'low': 'balanced',
      'medium': 'high'
    };
    return volumeMap[volume];
  };

  // Create karaoke
  const createKaraoke = async () => {
    if (!selectedFile) {
      alert('Please select an audio file');
      return;
    }
    
    if (!song.trim()) {
      alert('Please enter a song name');
      return;
    }
    
    if (!artist.trim()) {
      alert('Please enter an artist name');
      return;
    }
    
    setStatus('processing');
    
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('quality', mapVolumeToQuality(volume));
      
      const response = await fetch(`${API_BASE_URL}/upload`, {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.status === 'completed') {
        setTaskId(result.task_id);
        setStatus('success');
      } else if (result.status === 'failed') {
        throw new Error(result.error || 'Processing failed');
      } else {
        throw new Error('Unexpected response status');
      }
      
    } catch (error) {
      console.error('Error creating karaoke:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Unknown error occurred');
      setStatus('error');
    }
  };

  // Download file
  const downloadFile = async (trackType: 'instrumental' | 'vocals') => {
    if (!taskId) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/download/${taskId}/${trackType}`);
      
      if (!response.ok) {
        throw new Error(`Download failed: ${response.status}`);
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      
      a.href = url;
      a.download = `${taskId}_${trackType}.wav`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error('Download error:', error);
      alert('Download failed. Please try again.');
    }
  };

  // Reset form
  const resetForm = () => {
    setStatus('idle');
    removeFile();
    setSong('');
    setArtist('');
    setVolume('low');
    setTaskId(null);
    setErrorMessage('');
  };

  return (
    <div className="font-inter bg-gradient-to-br from-orange-200 via-orange-100 to-orange-200 min-h-screen">

      {/* Main Content */}
              <main className="flex items-center justify-center min-h-screen">
        <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-3xl p-12 shadow-xl max-w-md w-full mx-4">
          
          {/* Song Input */}
          <div className="mb-6">
            <label htmlFor="song" className="block text-gray-700 text-lg font-medium mb-3">
              Song:
            </label>
            <input 
              type="text" 
              id="song" 
              value={song}
              onChange={(e) => setSong(e.target.value)}
              className="w-full px-4 py-3 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-transparent bg-white shadow-sm"
              placeholder="Enter song name"
            />
          </div>

          {/* Artist Input */}
          <div className="mb-6">
            <label htmlFor="artist" className="block text-gray-700 text-lg font-medium mb-3">
              Artist:
            </label>
            <input 
              type="text" 
              id="artist" 
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              className="w-full px-4 py-3 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-transparent bg-white shadow-sm"
              placeholder="Enter artist name"
            />
          </div>

          {/* Volume Selector */}
          <div className="mb-8">
            <label className="block text-gray-700 text-lg font-medium mb-3">Volume:</label>
            <div className="flex bg-gray-100 rounded-full p-1">
              {(['none', 'low', 'medium'] as VolumeLevel[]).map((vol) => (
                <button 
                  key={vol}
                  type="button" 
                  onClick={() => setVolume(vol)}
                  className={`flex-1 py-2 px-4 rounded-full text-sm font-medium transition-all duration-200 ${
                    volume === vol 
                      ? 'bg-orange-300 text-white' 
                      : 'text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {vol.charAt(0).toUpperCase() + vol.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* File Upload Area */}
          <div className="mb-8">
            <div 
              ref={dropZoneRef}
              className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer hover:border-orange-300 hover:bg-orange-50 transition-all duration-200 ${
                fileInfo ? 'border-green-300 bg-green-50' : 'border-gray-300'
              }`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="text-gray-600 text-lg">
                <span>{fileInfo ? `File selected: ${fileInfo.name}` : 'Drag and Drop file here or '}</span>
                {!fileInfo && (
                  <button type="button" className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-lg transition-colors duration-200">
                    Browse
                  </button>
                )}
              </div>
              
              <input 
                ref={fileInputRef}
                type="file" 
                accept=".mp3,.wav,.flac,.m4a,.aac,.ogg"
                className="hidden" 
                onChange={handleFileInputChange}
              />
            </div>
            
            {/* File Info Display */}
            {fileInfo && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-green-800">{fileInfo.name}</div>
                    <div className="text-sm text-green-600">{formatFileSize(fileInfo.size)}</div>
                  </div>
                  <button 
                    type="button" 
                    onClick={removeFile}
                    className="text-red-500 hover:text-red-700 font-bold text-xl"
                  >
                    ×
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="space-y-4">
            <button 
              type="button" 
              onClick={createKaraoke}
              disabled={status === 'processing'}
              className="w-full bg-orange-300 hover:bg-orange-400 disabled:bg-gray-300 text-white text-xl font-semibold py-4 rounded-full transition-all duration-200 transform hover:scale-105 shadow-lg disabled:transform-none"
            >
              {status === 'processing' ? 'Creating...' : 'Create'}
            </button>
            
            <div className="text-center">
              <Link 
                href="/"
                className="text-gray-600 hover:text-gray-800 underline transition-colors duration-200"
              >
                Return home
              </Link>
            </div>
          </div>

          {/* Processing Status */}
          {status === 'processing' && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mr-3"></div>
                <div>
                  <div className="font-medium text-blue-800">Processing your audio...</div>
                  <div className="text-sm text-blue-600">This may take a few minutes</div>
                </div>
              </div>
            </div>
          )}

          {/* Success Status */}
          {status === 'success' && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="text-green-800 font-medium mb-3">✅ Karaoke created successfully!</div>
              <div className="space-y-2">
                <button 
                  onClick={() => downloadFile('instrumental')}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-colors duration-200"
                >
                  Download Instrumental Track
                </button>
                <button 
                  onClick={() => downloadFile('vocals')}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors duration-200"
                >
                  Download Vocals Track
                </button>
              </div>
            </div>
          )}

          {/* Error Status */}
          {status === 'error' && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="text-red-800 font-medium mb-2">❌ Processing failed</div>
              <div className="text-sm text-red-600 mb-3">{errorMessage}</div>
              <button 
                onClick={resetForm}
                className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition-colors duration-200"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
} 