'use client';

import Link from "next/link";
import Image from "next/image";

export default function Home() {
  return (
    <div className="font-inter bg-gradient-to-br from-orange-200 via-orange-100 to-orange-200 min-h-screen">

      {/* Main Content */}
      <main className="flex items-center justify-center min-h-screen px-4">
        <div className="max-w-6xl w-full">
          
          {/* Hero Section */}
          <div className="text-center mb-20">
            {/* Logo and Branding */}
            <div className="mb-12">
              <div className="flex items-center justify-center mb-8 flex-wrap">
                <h1 className="text-6xl md:text-8xl font-bold text-gray-700 mr-6">KaraokeMaker</h1>
                
                {/* Your Logo */}
                <div className="flex items-center">
                  <Image
                    src="/logo.png"
                    alt="KaraokeMaker Logo"
                    width={180}
                    height={180}
                    className="mr-4 drop-shadow-lg"
                    priority
                  />
                  
                  {/* KM Letters */}
                  <div className="text-6xl font-bold text-gray-700">KM</div>
                </div>
              </div>
              
              <p className="text-3xl md:text-4xl text-gray-600 font-medium leading-relaxed mb-8">
                Turn any MP3 into a karaoke instantly
              </p>
              
              <p className="text-lg text-gray-500 max-w-2xl mx-auto mb-12">
                Upload your favorite songs and get professional-quality instrumental and vocal tracks using AI-powered audio separation technology.
              </p>
            </div>

            {/* Call to Action */}
            <div className="mb-16">
              <Link 
                href="/form"
                className="inline-block bg-white text-gray-800 text-2xl font-semibold px-12 py-4 rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 border border-gray-200 mb-4">
                Get Started
              </Link>
              <div className="text-gray-500 text-sm">
                No signup required • Free to use • Fast processing
              </div>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-8 mb-20">
            
            {/* Feature 1 */}
            <div className="bg-white bg-opacity-60 backdrop-blur-sm rounded-2xl p-8 text-center shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="w-16 h-16 bg-orange-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"></path>
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">AI-Powered</h3>
              <p className="text-gray-600">Advanced machine learning algorithms separate vocals from instruments with studio-quality results.</p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white bg-opacity-60 backdrop-blur-sm rounded-2xl p-8 text-center shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="w-16 h-16 bg-orange-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">Lightning Fast</h3>
              <p className="text-gray-600">Process your songs in minutes, not hours. Get your karaoke tracks ready for your next performance.</p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white bg-opacity-60 backdrop-blur-sm rounded-2xl p-8 text-center shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="w-16 h-16 bg-orange-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">High Quality</h3>
              <p className="text-gray-600">Crystal clear separation preserves audio quality for professional karaoke experiences.</p>
            </div>
          </div>

          {/* Format Support */}
          <div className="text-center bg-white bg-opacity-40 backdrop-blur-sm rounded-2xl p-8 shadow-lg">
            <h3 className="text-2xl font-semibold text-gray-700 mb-4">Supports All Major Formats</h3>
            <div className="flex flex-wrap justify-center gap-4 text-gray-600">
              <span className="bg-orange-100 px-4 py-2 rounded-full font-medium">MP3</span>
              <span className="bg-orange-100 px-4 py-2 rounded-full font-medium">WAV</span>
              <span className="bg-orange-100 px-4 py-2 rounded-full font-medium">FLAC</span>
              <span className="bg-orange-100 px-4 py-2 rounded-full font-medium">M4A</span>
              <span className="bg-orange-100 px-4 py-2 rounded-full font-medium">AAC</span>
              <span className="bg-orange-100 px-4 py-2 rounded-full font-medium">OGG</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
