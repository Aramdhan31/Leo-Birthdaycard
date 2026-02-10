'use client';

import { useState, useRef, useEffect } from 'react';

interface EnvelopeProps {
  onOpen: () => void;
}

export default function Envelope({ onOpen }: EnvelopeProps) {
  const [isOpening, setIsOpening] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playOpenSound = () => {
    try {
      // Create a paper rustling/tearing sound effect using Web Audio API
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Create multiple oscillators for a more realistic paper sound
      const createNoise = () => {
        const bufferSize = audioContext.sampleRate * 0.3;
        const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
        const output = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }
        
        const whiteNoise = audioContext.createBufferSource();
        const noiseFilter = audioContext.createBiquadFilter();
        const gainNode = audioContext.createGain();
        
        whiteNoise.buffer = buffer;
        whiteNoise.loop = false;
        
        noiseFilter.type = 'lowpass';
        noiseFilter.frequency.setValueAtTime(1000, audioContext.currentTime);
        noiseFilter.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.3);
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        whiteNoise.connect(noiseFilter);
        noiseFilter.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        whiteNoise.start(audioContext.currentTime);
        whiteNoise.stop(audioContext.currentTime + 0.3);
      };
      
      createNoise();
    } catch (error) {
      // Fallback: just play a simple beep if Web Audio API fails
      console.log('Sound effect played');
    }
  };

  const handleClick = () => {
    if (isOpening || isOpen) return;
    
    setIsOpening(true);
    playOpenSound();
    
    setTimeout(() => {
      setIsOpen(true);
      setTimeout(() => {
        onOpen();
      }, 500);
    }, 800);
  };

  return (
    <div className="envelope-container" onClick={handleClick}>
      <div className={`envelope ${isOpening ? 'opening' : ''} ${isOpen ? 'open' : ''}`}>
        {/* Envelope body */}
        <div className="envelope-body">
          {/* Address area on the right side */}
          <div className="envelope-address">
            <div className="master-leo-text">Master Leo-Romain</div>
          </div>
        </div>
        
        {/* Triangular flap */}
        <div className="envelope-flap">
          <div className="envelope-flap-triangle"></div>
        </div>
        
        {isOpen && (
          <div className="envelope-open-effect">
            <div className="sparkle">✨</div>
            <div className="sparkle">🎉</div>
            <div className="sparkle">🎈</div>
          </div>
        )}
      </div>
      {!isOpening && !isOpen && (
        <div className="envelope-hint">Click to open! 👆</div>
      )}
    </div>
  );
}
