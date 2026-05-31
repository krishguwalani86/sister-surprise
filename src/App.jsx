import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, GripHorizontal } from 'lucide-react';

// --- DATA CONFIGURATION ---
// Add your sister's photos here. You can use local paths (e.g., '/images/pic1.jpg') 
// if you put them in the public folder, or web URLs like below.
const BACKGROUND_PHOTOS = [
  "/images/img1.jpg",
  "/images/img2.jpg",
  "/images/img3.jpg",
  "/images/img4.jpg",
  "/images/img5.jpg",
  "/images/img6.jpg",
  "/images/img7.jpg",
  "/images/img8.jpg",
  "/images/img9.jpg",
  "/images/img10.jpg",
  "/images/img11.jpg"
];

// The 6 cards requested with their specific audio files
const CARDS = [
  { id: 0, name: "Papa", audioSrc: "/audio/papa.mp3", quote: "Wisdom & Strength" },
  { id: 1, name: "Mom", audioSrc: "/audio/mom.mp3", quote: "Warmth & Love" },
  { id: 2, name: "Dadi", audioSrc: "/audio/dadi.mp3", quote: "Blessings & Grace" },
  { id: 3, name: "Krish", audioSrc: "/audio/krish.mp3", quote: "Partner in Crime" },
  { id: 4, name: "Aparna", audioSrc: "/audio/aparna.mp3", quote: "Unfiltered Laughs" },
  { id: 5, name: "Simran", audioSrc: "/audio/simran.mp3", quote: "Secrets & Memories" },
];

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [introText, setIntroText] = useState("");
  const fullIntroText = "Some people go with the flow. Others redirect the river. Happy 18th Birthday to the latter.";
  
  // Carousel State
  
  const [activeIndex, setActiveIndex] = useState(0); // Start with middle card (Papa)
  const [dragStart, setDragStart] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  
  // Audio State
  const [playingId, setPlayingId] = useState(null);
  const audioRef = useRef(new Audio());

  // --- NEW: Background Music State & Logic ---
  const bgAudioRef = useRef(null);

  useEffect(() => {
    // 1. Setup the background audio
    bgAudioRef.current = new Audio('/audio/bg-music.mp3');
    bgAudioRef.current.loop = true;
    bgAudioRef.current.volume = 0.2; // Set to 20% volume so it doesn't overpower the voice notes!

    // 2. Play on first interaction (browser requirement)
    const startMusic = () => {
      bgAudioRef.current.play().catch(e => console.log("Waiting for user interaction"));
      // Remove the listener once the music starts
      document.removeEventListener('click', startMusic);
    };

    // Listen for any click on the entire webpage
    document.addEventListener('click', startMusic);

    // Cleanup when component unmounts
    return () => {
      document.removeEventListener('click', startMusic);
      if (bgAudioRef.current) bgAudioRef.current.pause();
    };
  }, []);

  // Intro Typing Effect
  useEffect(() => {
    let i = 0;
    const typingInterval = setInterval(() => {
      if (i < fullIntroText.length) {
        setIntroText(fullIntroText.slice(0, i + 1));
        i++;
      } else {
        clearInterval(typingInterval);
        setTimeout(() => setShowIntro(false), 2500); // Fade out after 2.5 seconds
      }
    }, 50); // Typing speed
    
    return () => clearInterval(typingInterval);
  }, []);

  // Audio Play/Pause Logic
  const toggleAudio = (id, src) => {
    if (playingId === id) {
      audioRef.current.pause();
      setPlayingId(null);
    } else {
      audioRef.current.src = src;
      audioRef.current.play().catch(e => console.log("Audio play blocked by browser. User needs to interact first.", e));
      setPlayingId(id);
    }
  };

  // Stop audio when audio ends naturally
  useEffect(() => {
    const audioEl = audioRef.current;
    const handleEnded = () => setPlayingId(null);
    audioEl.addEventListener('ended', handleEnded);
    return () => audioEl.removeEventListener('ended', handleEnded);
  }, []);

  // Dragging Logic for Carousel
  const handleDragStart = (e) => {
    setIsDragging(true);
    setDragStart(e.type === 'touchstart' ? e.touches[0].clientX : e.clientX);
  };

  const handleDragMove = (e) => {
    if (!isDragging) return;
    const currentX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
    const diff = currentX - dragStart;
    // Limit max drag offset
    if (Math.abs(diff) < 300) {
      setDragOffset(diff);
    }
  };

  const handleDragEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    
    // Threshold to trigger a slide change
    if (dragOffset > 100 && activeIndex > 0) {
      setActiveIndex(prev => prev - 1);
    } else if (dragOffset < -100 && activeIndex < CARDS.length - 1) {
      setActiveIndex(prev => prev + 1);
    }
    
    setDragOffset(0);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black font-sans select-none">
      
      {/* 1. INTRO SCREEN */}
      <div 
        className={`absolute inset-0 z-50 flex items-center justify-center bg-[#111] transition-opacity duration-1000 ease-in-out ${showIntro ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      >
        <div className="max-w-3xl px-8 text-center">
          <p className="text-2xl md:text-4xl text-[#E5D9C5] font-serif leading-relaxed tracking-wide">
            "{introText}"
          </p>
        </div>
      </div>

      {/* 2. DYNAMIC BACKGROUND WALL */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {/* Animated Photo Grid */}
        <div className="absolute inset-0 flex flex-wrap w-[150vw] h-[150vh] opacity-60 -left-[25vw] -top-[25vh] animate-[spin_120s_linear_infinite]">
            {BACKGROUND_PHOTOS.map((src, i) => (
               <img 
                 key={i} 
                 src={src} 
                 alt="background" 
                 className="w-1/4 h-1/4 object-cover p-2 rounded-xl"
                 style={{ animation: `pulse ${5 + (i%3)}s infinite alternate` }}
               />
            ))}
        </div>
        {/* Nude/Beige Overlay for Readability */}
        <div className="absolute inset-0 bg-[#E5D9C5]/70 backdrop-blur-[2px]"></div>
        {/* Elegant Vignette Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#C4B7A6]/90 via-transparent to-[#2B2B2B]/20"></div>
      </div>

      {/* 3. MAIN CONTENT (Only visible after intro) */}
      <div 
        className={`relative z-10 w-full h-full flex flex-col items-center justify-between py-12 px-8 transition-opacity duration-1000 delay-500 ${!showIntro ? 'opacity-100' : 'opacity-0'}`}
      >
        
        {/* Header */}
        <div className="text-center mt-6 z-20">
          <h1 className="text-5xl md:text-7xl font-serif font-black text-[#2B2B2B] tracking-tight shadow-sm">
            Happy 18th Birthday <span className="block mt-2 text-[#8B3A3A] italic uppercase font-normal">Dear Chetna</span>
          </h1>
          <p className="mt-4 text-[#2B2B2B] tracking-widest text-sm uppercase font-bold bg-[#E5D9C5]/50 inline-block px-4 py-1 rounded-full border border-[#C4B7A6]">
            Swipe cards to hear messages
          </p>
        </div>

        {/* Carousel Container */}
        <div 
          className="relative w-full max-w-5xl h-96 flex items-center justify-center cursor-grab active:cursor-grabbing perspective-1000"
          onMouseDown={handleDragStart}
          onMouseMove={handleDragMove}
          onMouseUp={handleDragEnd}
          onMouseLeave={handleDragEnd}
          onTouchStart={handleDragStart}
          onTouchMove={handleDragMove}
          onTouchEnd={handleDragEnd}
        >
          {CARDS.map((card, index) => {
            // Calculate distance from center card
            const distance = index - activeIndex;
            // Calculate visual transformations
            const translateX = distance * 250 + (isDragging ? dragOffset : 0);
            const scale = 1 - Math.abs(distance) * 0.15;
            const zIndex = 50 - Math.abs(distance);
            const opacity = 1 - Math.abs(distance) * 0.3;
            const rotateY = distance * -15; // Creates a slight 3D curve
            
            // Check if this is the currently active/focused card
            const isActive = distance === 0;

            return (
              <div 
                key={card.id}
                className="absolute w-72 h-80 rounded-2xl shadow-2xl flex flex-col items-center justify-center p-6 border-2 transition-transform duration-300 ease-out"
                style={{
                  transform: `translateX(${translateX}px) scale(${scale}) rotateY(${rotateY}deg)`,
                  zIndex: zIndex,
                  opacity: opacity,
                  backgroundColor: isActive ? '#FFFFFF' : '#DDBEA9',
                  borderColor: isActive ? '#8B3A3A' : '#C4B7A6',
                  pointerEvents: isActive ? 'auto' : 'none', // Only click middle card
                  transition: isDragging ? 'none' : 'all 0.4s cubic-bezier(0.25, 1, 0.5, 1)'
                }}
              >
                <div className="absolute top-4 text-[#C4B7A6]">
                  <GripHorizontal size={20} />
                </div>
                
                <h2 className="text-4xl font-serif font-bold text-[#2B2B2B] mb-2">{card.name}</h2>
                <p className="text-[#8B3A3A] italic font-serif mb-8 text-center leading-tight">
                  "{card.quote}"
                </p>

                {/* Play Button - Only active on the focused card */}
                {isActive && (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation(); // Prevent triggering drag
                      toggleAudio(card.id, card.audioSrc);
                    }}
                    className={`w-16 h-16 rounded-full flex items-center justify-center text-white shadow-lg transition-transform hover:scale-105 active:scale-95 ${playingId === card.id ? 'bg-[#2B2B2B]' : 'bg-[#8B3A3A]'}`}
                  >
                    {playingId === card.id ? (
                      <Pause size={28} fill="currentColor" />
                    ) : (
                      <Play size={28} fill="currentColor" className="ml-1" /> 
                    )}
                  </button>
                )}
                
                {isActive && (
                  <p className="mt-4 text-xs font-bold text-[#2B2B2B]/50 uppercase tracking-widest">
                    {playingId === card.id ? 'Playing...' : 'Tap to Listen'}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Carousel Navigation Indicators */}
        <div className="flex space-x-3 mb-6 z-20">
          {CARDS.map((_, idx) => (
            <div 
              key={idx} 
              className={`h-2 rounded-full transition-all duration-300 ${activeIndex === idx ? 'w-8 bg-[#8B3A3A]' : 'w-2 bg-[#2B2B2B]/30'}`}
            />
          ))}
        </div>
      </div>
      
    </div>
  );
}