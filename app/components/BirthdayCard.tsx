'use client';

import { useState, useRef } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import Envelope from './Envelope';

export default function BirthdayCard() {
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const pages = [
    { name: 'Front Cover', id: 'front' },
    { name: 'Inside Spread 1', id: 'inside-spread-1' },
    { name: 'Inside Spread 2', id: 'inside-spread-2' },
    { name: 'Back Cover', id: 'back' }
  ];

  // Show double-page when viewing inside spreads
  const showDoublePage = currentPage === 1 || currentPage === 2;

  const handleFlip = (direction: 'next' | 'prev') => {
    if (isFlipping) return;
    
    setIsFlipping(true);
    
    if (direction === 'next') {
      setCurrentPage((prev) => {
        if (prev === 0) return 1; // Open front cover to first spread
        return Math.min(prev + 1, pages.length - 1);
      });
    } else {
      setCurrentPage((prev) => {
        if (prev === 1) return 0; // Close first spread back to front cover
        return Math.max(prev - 1, 0);
      });
    }
    
    setTimeout(() => setIsFlipping(false), 1000);
  };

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

      const pageElements = document.querySelectorAll('.card-page');
      
      for (let i = 0; i < pageElements.length; i++) {
        if (i > 0) doc.addPage();
        
        const canvas = await html2canvas(pageElements[i] as HTMLElement, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff'
        });
        
        const imgData = canvas.toDataURL('image/png');
        doc.addImage(imgData, 'PNG', 0, 0, 400, 600);
      }
      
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

  const handlePrint = () => {
    window.print();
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
        <button onClick={handlePrint}>Print</button>
        <div className="page-indicator">
          {pages[currentPage].name} ({currentPage + 1} of {pages.length})
        </div>
      </div>

      <div className={`flip-card-wrapper ${showDoublePage ? 'double-page' : ''}`}>
        <div 
          className={`flip-card ${isFlipping ? 'flipping' : ''}`}
          ref={cardRef}
          onClick={() => handleFlip('next')}
        >
          {/* Front Cover - Standalone */}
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
            <div className={`page-face page-back first-spread-left ${showDoublePage && currentPage === 1 ? 'show-as-double' : ''}`}>
              <div className="first-spread-left-content">
                <div className="inside-poem-text">
                  Now you&apos;re all<br />
                  <span className="poem-bold">grown up</span><br />
                  but that sense of joy&apos;s still here -<br />
                  it&apos;s <span className="poem-bold">wonderful</span> to watch you grow<br />
                  with every passing year
                </div>
                <div className="bottom-striped-border"></div>
              </div>
            </div>
          </div>

          {/* First Double Page Spread - Right Page */}
          <div className={`card-page page-1 ${currentPage === 1 ? 'active' : ''} ${currentPage > 1 ? 'flipped' : ''}`}>
            <div className={`page-face page-front first-spread-right ${showDoublePage && currentPage === 1 ? 'show-as-double' : ''}`}>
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
                <div className="bottom-striped-border"></div>
              </div>
            </div>
            <div className={`page-face page-back inside-spread-2-left ${showDoublePage && currentPage === 2 ? 'show-as-double' : ''}`}>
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
          </div>

          {/* Second Double Page Spread */}
          <div className={`card-page page-2 ${currentPage === 2 ? 'active' : ''} ${currentPage > 2 ? 'flipped' : ''}`}>
            <div className={`page-face page-front inside-spread-2-right ${currentPage === 2 ? 'show-as-double' : ''}`}>
              <div className="second-spread-right-content">
                <div className="dear-leo-handwritten">Dear Leo,</div>
                <div className="second-handwritten-text">
                  You&apos;re always such a<br />
                  <span className="handwritten-bold">pleasure</span><br />
                  and that&apos;s the way you&apos;ll stay -<br />
                  you&apos;ll be a precious<br />
                  <span className="handwritten-bold">Grandson</span><br />
                  for forever and a day<br />
                  Have a wonderful<br />
                  <span className="handwritten-bold">Birthday</span><br />
                  Have a wonderful day grandson<br />
                  wishing you good health and<br />
                  happiness always. We miss you.<br />
                  Love Nana-Nanni xx
                </div>
                <div className="bottom-striped-border"></div>
              </div>
            </div>
            <div className="page-face page-back back-cover-back">
              <div className="back-cover-content">
                <div className="back-stripe"></div>
                <div className="back-branding">
                  <div className="whispers-love">Whispers of Love</div>
                  <div className="back-from">From</div>
                  <div className="cardfactory">cardfactory</div>
                </div>
                <div className="back-info">
                  <div className="back-info-left">
                    <div>Designed and</div>
                    <div>printed in the UK.</div>
                    <div style={{ marginTop: '10px' }}>♻ Please Recycle Me.</div>
                    <div style={{ marginTop: '15px' }}>
                      <strong>FSC</strong><br />
                      MIX Board | Supporting<br />
                      responsible forestry<br />
                      FSC® C128081
                    </div>
                  </div>
                  <div className="back-info-center">
                    <div>cardfactory.co.uk</div>
                    <div style={{ marginTop: '10px' }}>█ █ █ █ █ █ █ █ █ █</div>
                    <div>5 057784 525767</div>
                  </div>
                  <div className="back-info-right">
                    <div>AAC/NW</div>
                    <div>2117915-ED24-48099</div>
                    <div style={{ marginTop: '10px' }}>✉ LETTER</div>
                    <div>UK</div>
                  </div>
                </div>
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
          disabled={isFlipping || currentPage === pages.length - 1}
        >
          Next →
        </button>
      </div>
    </div>
  );
}
