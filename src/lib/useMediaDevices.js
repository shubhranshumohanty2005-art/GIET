'use client';
import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * Custom hook for managing camera and microphone via browser MediaStream APIs.
 * Provides:
 *  - Camera: live video stream bound to a <video> ref (using callback ref for reliable mounting)
 *  - Mic (Speech-to-Text): real-time transcription via Web Speech API
 */
export function useMediaDevices() {
  // ---- Camera ----
  // Use state for the video element to trigger effects on mount
  const [videoElement, setVideoElement] = useState(null);
  const streamRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);

  // Callback ref to reliably detect when the video tag is mounted/unmounted
  const videoRef = useCallback((node) => {
    setVideoElement(node);
  }, []);

  const startCamera = useCallback(async () => {
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false, // audio handled separately via Speech API
      });
      streamRef.current = stream;
      setCameraActive(true);
    } catch (err) {
      console.error('Camera access error:', err);
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera permission denied. Please allow camera access in your browser settings.'
          : err.name === 'NotFoundError'
            ? 'No camera found. Please connect a camera and try again.'
            : `Camera error: ${err.message}`
      );
      setCameraActive(false);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoElement) {
      videoElement.srcObject = null;
    }
    setCameraActive(false);
  }, [videoElement]);

  const toggleCamera = useCallback(() => {
    if (cameraActive) {
      stopCamera();
    } else {
      startCamera();
    }
  }, [cameraActive, startCamera, stopCamera]);

  // Sync stream → video element whenever either changes
  useEffect(() => {
    if (cameraActive && streamRef.current && videoElement) {
      videoElement.srcObject = streamRef.current;
    }
  }, [cameraActive, videoElement]);


  // ---- Microphone / Speech-to-Text ----
  const recognitionRef = useRef(null);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [micError, setMicError] = useState(null);

  const getSpeechRecognition = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return null;
    return new SpeechRecognition();
  }, []);

  const startListening = useCallback(() => {
    const recognition = getSpeechRecognition();
    if (!recognition) {
      setMicError('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    setMicError(null);
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let final = '';
      let interim = '';
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript + ' ';
        } else {
          interim += result[0].transcript;
        }
      }
      if (final) setTranscript(prev => prev + final);
      setInterimTranscript(interim);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      if (event.error === 'not-allowed') {
        setMicError('Microphone permission denied. Please allow mic access in your browser settings.');
      } else if (event.error === 'no-speech') {
        // Silently restart — user just hasn't spoken yet
        return;
      } else {
        setMicError(`Mic error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      // Auto-restart if still supposed to be listening
      if (recognitionRef.current) {
        try { recognition.start(); } catch { /* ignore */ }
      }
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
      setIsListening(true);
      setTranscript('');
      setInterimTranscript('');
    } catch (err) {
      setMicError(`Could not start speech recognition: ${err.message}`);
    }
  }, [getSpeechRecognition]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.onend = null; // prevent auto-restart
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
    setInterimTranscript('');
  }, []);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (recognitionRef.current) {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      }
    };
  }, []);

  return {
    // Camera
    videoRef, // Now a callback function, not a RefObject
    videoElement, // The actual video DOM element (for body language analysis)
    cameraActive,
    cameraError,
    startCamera,
    stopCamera,
    toggleCamera,

    // Mic / Speech-to-Text
    isListening,
    transcript,
    interimTranscript,
    micError,
    startListening,
    stopListening,
    toggleListening,
    setTranscript,
  };
}
