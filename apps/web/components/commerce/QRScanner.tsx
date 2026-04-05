/**
 * QR Scanner Component
 * 
 * Scans QR codes to access teacher menus and products.
 * Supports camera scanning and manual code entry.
 */

'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface QRScannerProps {
  onScan?: (data: string) => void;
  onError?: (error: Error) => void;
  redirectOnScan?: boolean;
  baseUrl?: string;
}

export function QRScanner({ 
  onScan, 
  onError, 
  redirectOnScan = true,
  baseUrl = typeof window !== 'undefined' ? window.location.origin : ''
}: QRScannerProps) {
  const router = useRouter();
  const [isScanning, setIsScanning] = useState(false);
  const [hasCamera, setHasCamera] = useState(true);
  const [manualCode, setManualCode] = useState('');
  const [showManual, setShowManual] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // For production, integrate html5-qrcode library
  // This is a simplified version

  const startScanning = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsScanning(true);
      }
    } catch (error) {
      console.error('Camera access denied:', error);
      setHasCamera(false);
      onError?.(error instanceof Error ? error : new Error('Camera access denied'));
    }
  }, [onError]);

  const stopScanning = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsScanning(false);
  }, []);

  const handleScan = useCallback((data: string) => {
    stopScanning();
    onScan?.(data);
    
    if (redirectOnScan && data.includes('/order')) {
      router.push(data);
    }
  }, [onScan, redirectOnScan, router, stopScanning]);

  const handleManualSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode.trim()) {
      // Build order URL from manual code
      const orderUrl = `${baseUrl}/order?code=${encodeURIComponent(manualCode.trim())}`;
      handleScan(orderUrl);
    }
  }, [manualCode, baseUrl, handleScan]);

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Scanner Container */}
      <div className="relative bg-black rounded-2xl overflow-hidden aspect-square">
        {hasCamera ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            
            {/* Scan Overlay */}
            <div className="absolute inset-0 pointer-events-none">
              {/* Corner markers */}
              <div className="absolute top-4 left-4 w-12 h-12 border-l-4 border-t-4 border-white rounded-tl-lg" />
              <div className="absolute top-4 right-4 w-12 h-12 border-r-4 border-t-4 border-white rounded-tr-lg" />
              <div className="absolute bottom-4 left-4 w-12 h-12 border-l-4 border-b-4 border-white rounded-bl-lg" />
              <div className="absolute bottom-4 right-4 w-12 h-12 border-r-4 border-b-4 border-white rounded-br-lg" />
              
              {/* Center frame */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-white/50 rounded-lg">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/10 to-transparent animate-scan" />
              </div>
              
              {/* Instructions */}
              <div className="absolute bottom-8 left-0 right-0 text-center">
                <p className="text-white/80 text-sm">Position QR code within frame</p>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-white">
            <div className="text-center">
              <svg className="w-16 h-16 mx-auto mb-4 text-white/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <p className="text-white/70">Camera not available</p>
              <button
                onClick={() => setShowManual(true)}
                className="mt-4 px-4 py-2 bg-white/20 rounded-lg text-white hover:bg-white/30 transition-colors"
              >
                Enter Code Manually
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="mt-4 flex gap-2">
        {isScanning ? (
          <button
            onClick={stopScanning}
            className="flex-1 py-3 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors"
          >
            Stop Scanning
          </button>
        ) : (
          <button
            onClick={startScanning}
            disabled={!hasCamera}
            className="flex-1 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Start Scanning
          </button>
        )}
        
        <button
          onClick={() => setShowManual(!showManual)}
          className="px-4 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
        >
          Manual
        </button>
      </div>

      {/* Manual Entry */}
      {showManual && (
        <form onSubmit={handleManualSubmit} className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Or enter code manually
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="XXXX-XXXX"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              type="submit"
              disabled={!manualCode.trim()}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 disabled:bg-gray-300 transition-colors"
            >
              Go
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

// =============================================================================
// SCAN RESULT COMPONENT
// =============================================================================

interface ScanResultProps {
  teacherName?: string;
  teacherImage?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ScanResult({ teacherName, teacherImage, onConfirm, onCancel }: ScanResultProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          
          <h3 className="text-lg font-semibold text-gray-900 mb-1">QR Code Scanned!</h3>
          <p className="text-gray-600 mb-4">
            You&apos;re about to order from {teacherName || 'a teacher'}
          </p>
          
          {teacherImage && (
            <img 
              src={teacherImage} 
              alt={teacherName}
              className="w-16 h-16 rounded-full mx-auto mb-4 object-cover"
            />
          )}
          
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 py-2 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              View Menu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
