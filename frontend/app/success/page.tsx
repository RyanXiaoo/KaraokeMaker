'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

export default function SuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [taskId, setTaskId] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [song, setSong] = useState<string>('');
  const [artist, setArtist] = useState<string>('');
  const [isDownloading, setIsDownloading] = useState<{instrumental: boolean, vocals: boolean}>({
    instrumental: false,
    vocals: false
  });

  // API Base URL
  const API_BASE_URL = 'http://localhost:5001/api';

  useEffect(() => {
    const id = searchParams.get('taskId');
    const file = searchParams.get('fileName');
    const songName = searchParams.get('song');
    const artistName = searchParams.get('artist');
    
    if (!id) {
      // Redirect to form if no task ID
      router.replace('/form');
      return;
    }
    
    setTaskId(id);
    setFileName(file || 'Unknown File');
    setSong(songName || 'Unknown Song');
    setArtist(artistName || 'Unknown Artist');
  }, [searchParams, router]);

  // Download file
  const downloadFile = async (trackType: 'instrumental' | 'vocals') => {
    if (!taskId) return;
    
    setIsDownloading(prev => ({ ...prev, [trackType]: true }));
    
    try {
      const response = await fetch(`${API_BASE_URL}/download/${taskId}/${trackType}`);
      
      if (!response.ok) {
        throw new Error(`Download failed: ${response.status}`);
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      
      a.href = url;
      a.download = `${song.replace(/[^a-z0-9]/gi, '_')}_${trackType}.wav`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error('Download error:', error);
      alert('Download failed. Please try again.');
    } finally {
      setIsDownloading(prev => ({ ...prev, [trackType]: false }));
    }
  };

  const createAnother = () => {
    router.push('/form');
  };

  if (!taskId) {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="font-inter from-orange-200 via-orange-100 to-orange-200 bg-gradient-to-br min-h-screen">
      <main className="flex items-center justify-center min-h-screen p-4">
        <div className="bg-white bg-opacity-95 backdrop-blur-sm rounded-3xl p-12 shadow-xl max-w-lg w-full mx-4">
          

          {/* Song Info */}
          <div className="bg-green-50 border border-green-200 rounded-2xl p-6 mb-8">
            <div className="text-center">
              <div className="text-xl font-semibold text-green-800 mb-1">
                {song}
              </div>
              <div className="text-lg text-green-600 mb-2">
                by {artist}
              </div>
              <div className="text-sm text-green-500">
                Original file: {fileName}
              </div>
            </div>
          </div>

          {/* Download Buttons */}
          <div className="space-y-4 mb-8">
            <div className="text-center text-gray-700 font-medium mb-4">
              Download your tracks:
            </div>
            
            <button 
              onClick={() => downloadFile('instrumental')}
              disabled={isDownloading.instrumental}
              className="w-full bg-orange-400 hover:bg-orange-500 disabled:bg-orange-300 text-white font-semibold py-4 px-6 rounded-full transition-all duration-200 transform hover:scale-105 shadow-lg disabled:transform-none flex items-center justify-center"
            >
              {isDownloading.instrumental ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Downloading...
                </>
              ) : (
                <>
                  🎵 Download Instrumental Track
                </>
              )}
            </button>
            
            <button 
              onClick={() => downloadFile('vocals')}
              disabled={isDownloading.vocals}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-blue-400 text-white font-semibold py-4 px-6 rounded-full transition-all duration-200 transform hover:scale-105 shadow-lg disabled:transform-none flex items-center justify-center"
            >
              {isDownloading.vocals ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Downloading...
                </>
              ) : (
                <>
                  🎤 Download Vocals Track
                </>
              )}
            </button>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button 
              onClick={createAnother}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-full transition-all duration-200 transform hover:scale-105 shadow-lg"
            >
              Create Another Karaoke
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
        </div>
      </main>
    </div>
  );
} 