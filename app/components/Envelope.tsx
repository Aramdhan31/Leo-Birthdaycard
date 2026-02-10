'use client';

import { useState, useRef, useEffect } from 'react';

interface EnvelopeProps {
  onOpen: () => void;
}

export default function Envelope({ onOpen }: EnvelopeProps) {
  const [isOpening, setIsOpening] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Create audio element for envelope opening sound
    audioRef.current = new Audio('/envelope-open-sound.mp3');
    audioRef.current.preload = 'auto';
    audioRef.current.volume = 0.7; // Set volume to 70%
    
    return () => {
      // Cleanup
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const playOpenSound = () => {
    try {
      if (audioRef.current) {
        // Reset audio to start
        audioRef.current.currentTime = 0;
        // Play the sound
        audioRef.current.play().catch((error) => {
          console.log('Could not play audio:', error);
        });
      }
    } catch (error) {
      console.log('Error playing sound:', error);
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
          <div className="envelope-to-text">To Leo</div>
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
