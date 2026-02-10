'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import Envelope from './Envelope';

export default function BirthdayCard() {
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [swipeHint, setSwipeHint] = useState(true);
  const [swipeProgress, setSwipeProgress] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const isSwipingRef = useRef(false);

  const pages = [
    { name: 'Front Cover', id: 'front' },
    { name: 'Inside Right', id: 'inside-right-1' },
    { name: 'Inside Left', id: 'inside-left-1' },
    { name: 'Inside Right 2', id: 'inside-right-2' },
    { name: 'Back Cover', id: 'back' }
  ];
  
  // Map currentPage to which card-page and face to show
  const getPageConfig = (pageNum: number) => {
    switch(pageNum) {
      case 0: return { cardPage: 0, showFront: true }; // Front Cover
      case 1: return { cardPage: 0, showFront: false }; // First Spread Left
      case 2: return { cardPage: 1, showFront: true }; // First Spread Right
      case 3: return { cardPage: 1, showFront: false }; // Second Spread Left
      case 4: return { cardPage: 2, showFront: true }; // Second Spread Right
      case 5: return { cardPage: 2, showFront: false }; // Back Cover
      default: return { cardPage: 0, showFront: true };
    }
  };

  // Show double-page only for specific pages
  const showDoublePage = false; // No double-page spreads, show single pages

  const handleFlip = useCallback((direction: 'next' | 'prev') => {
    if (isFlipping) return;
    
    setIsFlipping(true);
    setSwipeHint(false);
    setSwipeProgress(0);
    
    if (direction === 'next') {
      setCurrentPage((prev) => {
        // Stop at back cover (page 4), don't loop back
        if (prev >= pages.length - 1) return prev;
        return prev + 1;
      });
    } else {
      setCurrentPage((prev) => Math.max(prev - 1, 0));
    }
    
    setTimeout(() => setIsFlipping(false), 1000);
  }, [isFlipping, pages.length]);

  // Swipe detection
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      touchStartRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now()
      };
      isSwipingRef.current = false;
      setSwipeProgress(0);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!touchStartRef.current || isFlipping) return;
      
      const touch = e.touches[0];
      const deltaX = touch.clientX - touchStartRef.current.x;
      const deltaY = touch.clientY - touchStartRef.current.y;
      
      // Check if horizontal swipe is dominant
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 10) {
        isSwipingRef.current = true;
        e.preventDefault();
        
        const cardWidth = card.offsetWidth;
        const progress = Math.abs(deltaX) / cardWidth;
        setSwipeProgress(Math.min(progress, 1));
        
        // Apply visual feedback during swipe
        const direction = deltaX > 0 ? 'prev' : 'next';
        const canSwipe = (direction === 'next' && currentPage < pages.length - 1) ||
                         (direction === 'prev' && currentPage > 0);
        
        if (canSwipe) {
          card.style.transform = `translateX(${deltaX}px)`;
          card.style.transition = 'none';
        }
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!touchStartRef.current || !isSwipingRef.current || isFlipping) {
        card.style.transform = '';
        card.style.transition = '';
        setSwipeProgress(0);
        return;
      }

      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStartRef.current.x;
      const deltaY = touch.clientY - touchStartRef.current.y;
      const deltaTime = Date.now() - touchStartRef.current.time;
      const cardWidth = card.offsetWidth;
      
      // Reset transform
      card.style.transform = '';
      card.style.transition = '';
      
      // Determine if swipe was significant enough
      const swipeThreshold = cardWidth * 0.3; // 30% of card width
      const velocity = Math.abs(deltaX) / deltaTime;
      const minVelocity = 0.3; // pixels per ms
      
      if (Math.abs(deltaX) > swipeThreshold || velocity > minVelocity) {
        if (deltaX > 0 && currentPage > 0) {
          // Swipe right - go to previous page
          handleFlip('prev');
        } else if (deltaX < 0 && currentPage < pages.length - 1) {
          // Swipe left - go to next page
          handleFlip('next');
        }
      }
      
      setSwipeProgress(0);
      touchStartRef.current = null;
      isSwipingRef.current = false;
    };

    card.addEventListener('touchstart', handleTouchStart, { passive: false });
    card.addEventListener('touchmove', handleTouchMove, { passive: false });
    card.addEventListener('touchend', handleTouchEnd);

    return () => {
      card.removeEventListener('touchstart', handleTouchStart);
      card.removeEventListener('touchmove', handleTouchMove);
      card.removeEventListener('touchend', handleTouchEnd);
    };
  }, [currentPage, isFlipping, pages.length, handleFlip]);

  // Hide swipe hint after first interaction
  useEffect(() => {
    if (currentPage > 0) {
      const timer = setTimeout(() => setSwipeHint(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [currentPage]);

  // Auto-loop back to front cover after reaching back cover
  useEffect(() => {
    if (currentPage === pages.length - 1 && !isFlipping) {
      // Wait for the flip animation to complete, then show back cover for a moment, then loop back
      const timer = setTimeout(() => {
        setIsFlipping(true);
        setCurrentPage(0);
        setTimeout(() => setIsFlipping(false), 1000);
      }, 2000); // Show back cover for 2 seconds before looping back
      
      return () => clearTimeout(timer);
    }
  }, [currentPage, isFlipping, pages.length]);

  const generatePDF = async () => {
    const button = document.querySelector('.pdf-button') as HTMLButtonElement;
    const originalText = button?.textContent || 'Download PDF';
    
    if (button) {
      button.disabled = true;
      button.textContent = 'Generating PDF...';
    }

    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [400, 600]
      });

      // Define which page faces to capture
      const pagesToCapture = [
        { pageIndex: 0, face: 'front', needsActive: true, needsFlipped: false },  // Front Cover
        { pageIndex: 1, face: 'front', needsActive: true, needsFlipped: false },  // Inside Right - Poem
        { pageIndex: 2, face: 'front', needsActive: true, needsFlipped: false }, // Inside Left - Achievements
        { pageIndex: 3, face: 'front', needsActive: true, needsFlipped: false }, // Inside Right 2 - Dear Leo
        { pageIndex: 3, face: 'back', needsActive: true, needsFlipped: true }    // Back Cover
      ];

      const cardPages = document.querySelectorAll('.card-page');
      const pageFaces = document.querySelectorAll('.page-face');
      const flipCardWrapper = document.querySelector('.flip-card-wrapper') as HTMLElement;
      const flipCard = document.querySelector('.flip-card') as HTMLElement;
      
      // Store original classes and styles
      const originalClasses: { element: HTMLElement; classes: string }[] = [];
      const originalStyles: { element: HTMLElement; styles: { [key: string]: string } }[] = [];

      // Ensure wrapper and card are visible
      if (flipCardWrapper) {
        originalStyles.push({ 
          element: flipCardWrapper, 
          styles: {
            display: flipCardWrapper.style.display,
            visibility: flipCardWrapper.style.visibility,
            opacity: flipCardWrapper.style.opacity
          }
        });
        flipCardWrapper.style.setProperty('display', 'block', 'important');
        flipCardWrapper.style.setProperty('visibility', 'visible', 'important');
        flipCardWrapper.style.setProperty('opacity', '1', 'important');
      }

      if (flipCard) {
        originalStyles.push({ 
          element: flipCard, 
          styles: {
            display: flipCard.style.display,
            visibility: flipCard.style.visibility,
            opacity: flipCard.style.opacity,
            transform: flipCard.style.transform
          }
        });
        flipCard.style.setProperty('display', 'block', 'important');
        flipCard.style.setProperty('visibility', 'visible', 'important');
        flipCard.style.setProperty('opacity', '1', 'important');
        flipCard.style.setProperty('transform', 'none', 'important');
      }

      cardPages.forEach((page) => {
        const pageEl = page as HTMLElement;
        originalClasses.push({ element: pageEl, classes: pageEl.className });
        originalStyles.push({ 
          element: pageEl, 
          styles: {
            display: pageEl.style.display,
            visibility: pageEl.style.visibility,
            transform: pageEl.style.transform,
            position: pageEl.style.position,
            zIndex: pageEl.style.zIndex,
            opacity: pageEl.style.opacity
          }
        });
      });

      pageFaces.forEach((face) => {
        const faceEl = face as HTMLElement;
        originalStyles.push({ 
          element: faceEl, 
          styles: {
            display: faceEl.style.display,
            visibility: faceEl.style.visibility,
            opacity: faceEl.style.opacity,
            transform: faceEl.style.transform
          }
        });
      });

      for (let i = 0; i < pagesToCapture.length; i++) {
        const { pageIndex, face, needsActive, needsFlipped } = pagesToCapture[i];
        if (i > 0) doc.addPage();
        
        const pageElement = cardPages[pageIndex] as HTMLElement;
        
        // Set up the page to be visible
        pageElement.className = `card-page page-${pageIndex}${needsActive ? ' active' : ''}${needsFlipped ? ' flipped' : ''}`;
        pageElement.style.setProperty('display', 'block', 'important');
        pageElement.style.setProperty('visibility', 'visible', 'important');
        pageElement.style.setProperty('opacity', '1', 'important');
        pageElement.style.setProperty('transform', 'none', 'important');
        pageElement.style.setProperty('position', 'relative', 'important');
        pageElement.style.setProperty('z-index', '10', 'important');

        const faceSelector = face === 'front' ? '.page-front' : '.page-back';
        const faceElement = pageElement.querySelector(faceSelector) as HTMLElement;
        
        if (!faceElement) {
          console.warn(`Could not find ${face} face for page ${pageIndex}`);
          continue;
        }

        // Hide all other page faces
        pageFaces.forEach((f) => {
          const fEl = f as HTMLElement;
          if (f === faceElement) {
            fEl.style.setProperty('display', 'block', 'important');
            fEl.style.setProperty('visibility', 'visible', 'important');
            fEl.style.setProperty('opacity', '1', 'important');
            fEl.style.setProperty('transform', 'rotateY(0deg)', 'important');
            fEl.style.setProperty('position', 'relative', 'important');
            fEl.style.setProperty('backface-visibility', 'visible', 'important');
          } else {
            fEl.style.setProperty('display', 'none', 'important');
          }
        });

        // Hide other card pages
        cardPages.forEach((p, idx) => {
          if (idx !== pageIndex) {
            const pEl = p as HTMLElement;
            pEl.style.setProperty('display', 'none', 'important');
          }
        });

        // Ensure face element is properly positioned
        faceElement.style.setProperty('position', 'relative', 'important');
        faceElement.style.setProperty('left', '0', 'important');
        faceElement.style.setProperty('top', '0', 'important');
        faceElement.style.setProperty('width', '100%', 'important');
        faceElement.style.setProperty('height', '100%', 'important');

        // Wait for styles to apply
        await new Promise(resolve => setTimeout(resolve, 300));

        const canvas = await html2canvas(faceElement, {
          scale: 2,
          useCORS: true,
          logging: true,
          backgroundColor: '#ffffff',
          width: faceElement.offsetWidth || 400,
          height: faceElement.offsetHeight || 600,
          windowWidth: faceElement.scrollWidth || 400,
          windowHeight: faceElement.scrollHeight || 600,
          allowTaint: true
        });
        
        const imgData = canvas.toDataURL('image/png');
        const imgWidth = doc.internal.pageSize.getWidth();
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        // If image is taller than page, scale it down
        const pageHeight = doc.internal.pageSize.getHeight();
        if (imgHeight > pageHeight) {
          const scaledWidth = (canvas.width * pageHeight) / canvas.height;
          const scaledHeight = pageHeight;
          doc.addImage(imgData, 'PNG', (imgWidth - scaledWidth) / 2, 0, scaledWidth, scaledHeight);
        } else {
          doc.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
        }
      }

      // Restore original classes and styles
      originalClasses.forEach(({ element, classes }) => {
        element.className = classes;
      });

      originalStyles.forEach(({ element, styles }) => {
        Object.keys(styles).forEach((key) => {
          element.style.removeProperty(key);
        });
      });
      
      doc.save('Birthday-Card-Leo-Romain.pdf');
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = originalText;
      }
    }
  };


  if (!envelopeOpened) {
    return (
      <div className="card-app-container">
        <Envelope onOpen={() => setEnvelopeOpened(true)} />
      </div>
    );
  }

  return (
    <div className="card-app-container">
      <div className="controls">
        <button className="pdf-button" onClick={generatePDF}>Download PDF</button>
        <div className="page-indicator">
          {pages[currentPage].name} ({currentPage + 1} of {pages.length})
        </div>
      </div>

      <div className={`flip-card-wrapper ${showDoublePage ? 'double-page' : ''}`}>
        {swipeHint && currentPage === 0 && (
          <div className="swipe-hint">
            <div className="swipe-hint-icon">👆</div>
            <div className="swipe-hint-text">Swipe to open</div>
            <div className="swipe-hint-arrow">← →</div>
          </div>
        )}
        {swipeProgress > 0 && (
          <div className="swipe-progress-indicator" style={{ opacity: swipeProgress }}>
            <div className="swipe-progress-bar" style={{ width: `${swipeProgress * 100}%` }}></div>
          </div>
        )}
        <div 
          className={`flip-card ${isFlipping ? 'flipping' : ''} ${isSwipingRef.current ? 'swiping' : ''}`}
          ref={cardRef}
          onClick={() => {
            if (!isSwipingRef.current) {
              // If on last page, loop back to front (page 0)
              if (currentPage >= pages.length - 1) {
                setIsFlipping(true);
                setSwipeHint(false);
                setSwipeProgress(0);
                setCurrentPage(0);
                setTimeout(() => setIsFlipping(false), 1000);
              } else {
                handleFlip('next');
              }
            }
          }}
        >
          {/* Page 0: Front Cover */}
          <div className={`card-page page-0 ${currentPage === 0 ? 'active' : ''} ${currentPage > 0 ? 'flipped' : ''}`}>
            <div className="page-face page-front front-cover">
              <div className="front-banner">
                <div className="front-text">For a special</div>
                <div className="front-grandson">Grandson</div>
                <div className="front-text">on your</div>
                <div className="front-birthday">Birthday</div>
                <div className="front-body">
                  Since you were a baby<br />
                  when you were so <span className="front-metallic-grey">small</span><br />
                  you have been - and still are -<br />
                  so <span className="front-gold">loved</span><br />
                  by one and all<br /><br />
                  Thinking back, you always were<br />
                  a <span className="front-gold">lovely</span><br />
                  little boy -<br />
                  every day, you just seemed filled<br />
                  with happiness and<br />
                  <span className="front-gold">joy...</span>
                </div>
              </div>
              {currentPage === 0 && (
                <div className="flip-hint fun-hint">🎉 Click to open! 🎉</div>
              )}
            </div>
            <div className="page-face page-back">
              {/* Empty back */}
            </div>
          </div>

          {/* Page 1: Inside Right - Poem (Page 2) */}
          <div className={`card-page page-1 ${currentPage === 1 ? 'active' : ''} ${currentPage < 1 ? 'flipped' : currentPage > 1 ? 'flipped' : ''}`}>
            <div className={`page-face page-front first-spread-right ${currentPage === 1 ? 'active-front' : ''}`}>
              <div className="first-spread-left-content" style={{ background: '#faf8f0' }}>
                <div className="inside-poem-text">
                  Now you&apos;re all<br />
                  <span className="poem-bold poem-grown-up">grown up</span><br />
                  but that sense of joy&apos;s still here -<br />
                  it&apos;s <span className="poem-bold poem-wonderful">wonderful</span> to watch you grow<br />
                  with every passing year
                </div>
                <div className="bottom-striped-border"></div>
              </div>
            </div>
            <div className="page-face page-back">
              {/* Empty back */}
            </div>
          </div>

          {/* Page 2: Second Spread Left Side - Achievements poem (Page 3) */}
          <div className={`card-page page-2 ${currentPage === 2 ? 'active' : ''} ${currentPage < 2 ? 'flipped' : currentPage > 2 ? 'flipped' : ''}`}>
            <div className={`page-face page-front inside-spread-2-left ${currentPage === 2 ? 'active-front' : ''}`}>
              <div className="second-spread-left-content">
                <div className="second-printed-text">
                  All of your<br />
                  <span className="second-poem-bold">achievements</span><br />
                  and everything you do<br />
                  bring feelings of such<br />
                  <span className="second-poem-bold">pride</span><br />
                  in every moment spent with you
                </div>
                <div className="bottom-striped-border"></div>
              </div>
            </div>
            <div className="page-face page-back">
              {/* Empty back */}
            </div>
          </div>

          {/* Page 3: Second Spread Right Side - Dear Leo (Page 4) */}
          <div className={`card-page page-3 ${currentPage === 3 ? 'active' : ''} ${currentPage < 3 ? 'flipped' : ''}`}>
            <div className={`page-face page-front inside-spread-2-right ${currentPage === 3 ? 'active-front' : ''}`}>
              <div className="second-spread-right-content">
                <div className="dear-leo-handwritten">Dear Leo,</div>
                <div className="second-handwritten-text">
                  {/* Original card text - printed style */}
                  <div className="original-card-text">
                    You&apos;re always such a<br />
                    <span className="handwritten-bold handwritten-pleasure">pleasure</span><br />
                    and that&apos;s the way you&apos;ll stay -<br />
                    you&apos;ll be a precious<br />
                    <span className="handwritten-bold handwritten-grandson">Grandson</span><br />
                    for forever and a day<br />
                    Have a wonderful<br />
                    <span className="handwritten-bold handwritten-birthday">Birthday</span>
                  </div>
                  {/* Handwritten personal message - distinct style */}
                  <div className="handwritten-personal-message">
                    Have a wonderful day grandson<br />
                    Wishing you good health and<br />
                    happiness always. we miss you<br />
                    Love Nana & Nanie. xx
                  </div>
                </div>
                <div className="bottom-striped-border"></div>
              </div>
            </div>
            <div className={`page-face page-back back-cover-back ${currentPage === 4 ? 'active-back' : ''}`}>
              <div className="back-cover-content-white">
                {/* Simple white closing page */}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flip-controls">
        <button 
          className="flip-btn prev-btn" 
          onClick={(e) => {
            e.stopPropagation();
            handleFlip('prev');
          }}
          disabled={isFlipping || currentPage === 0}
        >
          ← Previous
        </button>
        <button 
          className="flip-btn next-btn" 
          onClick={(e) => {
            e.stopPropagation();
            handleFlip('next');
          }}
          disabled={isFlipping || currentPage >= pages.length - 1}
        >
          Next →
        </button>
      </div>
    </div>
  );
}
