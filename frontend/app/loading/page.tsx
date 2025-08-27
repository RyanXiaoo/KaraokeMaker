'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

export default function LoadingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [taskId, setTaskId] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [song, setSong] = useState('');
  const [artist, setArtist] = useState('');
  const [error, setError] = useState<string | null>(null);

  // API Base URL
  const API_BASE_URL = 'http://localhost:5001/api';

  useEffect(() => {
    // Get parameters from URL
    const id = searchParams.get('taskId');
    const file = searchParams.get('fileName');
    const songName = searchParams.get('song');
    const artistName = searchParams.get('artist');
    
    if (!id) {
      router.push('/form');
      return;
    }
    
    setTaskId(id);
    setFileName(file || 'Unknown file');
    setSong(songName || 'Unknown Song');
    setArtist(artistName || 'Unknown Artist');
    
    // Start polling for completion
    const pollProgress = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/status/${id}`);
        const result = await response.json();
        
        if (result.status === 'completed') {
          // Redirect to success page after a delay
          setTimeout(() => {
            router.push(`/success?taskId=${id}&fileName=${encodeURIComponent(fileName)}&song=${encodeURIComponent(song)}&artist=${encodeURIComponent(artist)}`);
          }, 2000);
        } else if (result.status === 'failed') {
          setError(result.error || 'Processing failed');
        }
        // For processing or not_found, just keep the animation running
      } catch (err) {
        console.error('Error checking status:', err);
        setError('Failed to get status updates');
      }
    };
    
    // Poll every 2 seconds
    const interval = setInterval(pollProgress, 2000);
    
    // Initial poll
    pollProgress();
    
    return () => clearInterval(interval);
  }, [searchParams, router]);

  if (error) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-orange-200 via-orange-100 to-orange-200 flex items-center justify-center z-50">
        <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-3xl p-12 shadow-xl max-w-md w-full mx-4 text-center">
          <div className="text-red-600 text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-700 mb-4">Processing Failed</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link 
            href="/form"
            className="inline-block bg-orange-300 hover:bg-orange-400 text-white font-semibold px-8 py-3 rounded-full transition-colors duration-200"
          >
            Try Again
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-orange-200 via-orange-100 to-orange-200 flex flex-col items-center justify-center z-50">
      {/* Musical Notes Animation - Floating across the screen */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Animated musical notes floating around */}
        <div className="absolute top-1/4 left-8 text-4xl animate-bounce" style={{ animationDelay: '0s' }}>🎵</div>
        <div className="absolute top-1/3 right-12 text-3xl animate-bounce" style={{ animationDelay: '0.5s' }}>🎶</div>
        <div className="absolute bottom-1/3 left-16 text-2xl animate-bounce" style={{ animationDelay: '1s' }}>🎼</div>
        <div className="absolute bottom-1/4 right-8 text-4xl animate-bounce" style={{ animationDelay: '1.5s' }}>🎵</div>
        <div className="absolute top-1/2 left-1/4 text-3xl animate-bounce" style={{ animationDelay: '2s' }}>🎶</div>
        <div className="absolute top-3/4 right-1/4 text-2xl animate-bounce" style={{ animationDelay: '2.5s' }}>🎼</div>
        <div className="absolute top-1/6 right-1/3 text-3xl animate-bounce" style={{ animationDelay: '3s' }}>🎵</div>
        <div className="absolute bottom-1/6 left-1/3 text-2xl animate-bounce" style={{ animationDelay: '3.5s' }}>🎶</div>
      </div>

      {/* Microphone Icon with Pulsing Rings */}
      <div className="flex justify-center mb-8 relative">
        <div className="relative">
          {/* Multiple pulsing rings for more dramatic effect */}
          <div className="absolute inset-0 rounded-full bg-orange-300 opacity-20 animate-ping" style={{ animationDuration: '2s' }}></div>
          <div className="absolute inset-0 rounded-full bg-orange-400 opacity-30 animate-ping" style={{ animationDelay: '0.5s', animationDuration: '2s' }}></div>
          <div className="absolute inset-0 rounded-full bg-orange-500 opacity-20 animate-ping" style={{ animationDelay: '1s', animationDuration: '2s' }}></div>
          
          {/* Microphone icon */}
          <div className="relative z-10 w-20 h-20 bg-orange-500 rounded-full flex items-center justify-center shadow-2xl">
            <div className="text-white text-3xl">🎤</div>
          </div>
        </div>
      </div>

      {/* Simple Processing Text */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-700 mb-4">Processing Your Audio</h2>
        <p className="text-gray-600 text-lg">File: {fileName}</p>
      </div>
    </div>
  );
} 