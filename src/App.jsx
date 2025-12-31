import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import html2canvas from 'html2canvas';
import { Share2, Volume2, VolumeX, Sparkles, Target, Pencil, Check, Play } from 'lucide-react';

const CountdownApp = () => {
  const [hasStarted, setHasStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());
  const [isMuted, setIsMuted] = useState(false);
  const [partyMode, setPartyMode] = useState(true);
  const [goal, setGoal] = useState(localStorage.getItem('res2026') || "");
  const [isEditingGoal, setIsEditingGoal] = useState(!localStorage.getItem('res2026'));
  
  const cardRef = useRef(null);
  const audioRef = useRef(null);

  function calculateTimeLeft() {
    const difference = +new Date("2026-01-01T00:00:00") - +new Date();
    if (difference <= 0) return null;
    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    };
  }

  useEffect(() => {
    if (!hasStarted) return;

    const timer = setInterval(() => {
      const remaining = calculateTimeLeft();
      setTimeLeft(remaining);

      if (!remaining) {
        triggerFireworks();
        if (!isMuted && audioRef.current) {
          audioRef.current.play().catch(e => console.error("Playback failed:", e));
        }
        clearInterval(timer);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [hasStarted, isMuted]);

  const triggerFireworks = () => {
    const end = Date.now() + 20 * 1000;
    const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff'];

    (function frame() {
      confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, colors });
      confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, colors });
      if (Date.now() < end) requestAnimationFrame(frame);
    }());
  };

  const handleStart = () => {
    setHasStarted(true);
    if (audioRef.current) {
      audioRef.current.play().then(() => {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }).catch(() => {});
    }
  };

  const handleShare = async () => {
    const canvas = await html2canvas(cardRef.current, { backgroundColor: '#000', scale: 2 });
    const link = document.createElement('a');
    link.download = 'My-2026-Countdown.png';
    link.href = canvas.toDataURL();
    link.click();
  };

  const isFinal10 = timeLeft?.days === 0 && timeLeft?.hours === 0 && timeLeft?.minutes === 0 && timeLeft?.seconds <= 10;

  if (!hasStarted) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black">
        <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover opacity-30">
          <source src="https://assets.mixkit.co/videos/preview/mixkit-stars-in-the-night-sky-slow-motion-3746-large.mp4" type="video/mp4" />
        </video>
        <button 
          onClick={handleStart}
          className="relative z-10 group flex flex-col items-center gap-4 text-white"
        >
          <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 group-hover:scale-110 transition-transform">
            <Play fill="white" size={32} />
          </div>
          <span className="font-bold tracking-[0.3em] text-sm uppercase">Enter 2026 Experience</span>
        </button>
      </div>
    );
  }

  return (
    <div className={`relative min-h-screen w-full flex items-center justify-center overflow-hidden transition-all duration-1000 ${partyMode ? 'bg-black' : 'bg-slate-900'}`}>
      
      <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover opacity-40 z-0">
        <source src="https://assets.mixkit.co/videos/preview/mixkit-stars-in-the-night-sky-slow-motion-3746-large.mp4" type="video/mp4" />
      </video>
      <div className={`absolute inset-0 z-10 backdrop-blur-[2px] ${partyMode ? 'bg-purple-950/20' : 'bg-black/40'}`}></div>

      <motion.div 
        animate={isFinal10 && partyMode ? { x: [-1, 1, -1, 1, 0], y: [-1, 1, -1, 1, 0] } : {}}
        transition={{ repeat: Infinity, duration: 0.1 }}
        className="relative z-20 w-full max-w-4xl px-4 flex flex-col items-center"
      >
        <button onClick={() => setPartyMode(!partyMode)} className={`mb-8 flex items-center gap-2 px-6 py-2 rounded-full border-2 transition-all cursor-pointer ${partyMode ? 'bg-yellow-400 border-yellow-200 text-black shadow-[0_0_30px_rgba(250,204,21,0.5)]' : 'bg-white/5 border-white/20 text-white'}`}>
          <Sparkles size={18} className={partyMode ? 'animate-spin' : ''} />
          <span className="font-bold text-xs uppercase tracking-widest">{partyMode ? 'Party Mode: ON' : 'Standard Mode'}</span>
        </button>

        <div ref={cardRef} className={`w-full p-8 md:p-16 rounded-[40px] backdrop-blur-3xl border transition-all duration-700 ${partyMode ? 'bg-white/5 border-purple-500/50 shadow-[0_0_100px_rgba(168,85,247,0.15)]' : 'bg-white/10 border-white/20'}`}>
          <h1 className={`text-3xl md:text-5xl font-black mb-10 tracking-tighter transition-all ${partyMode ? 'text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400' : 'text-white'}`}>
            {timeLeft ? "COUNTDOWN TO 2026" : "HAPPY NEW YEAR!"}
          </h1>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {timeLeft ? Object.entries(timeLeft).map(([unit, value]) => (
              <TimeBlock key={unit} unit={unit} value={value} partyMode={partyMode} />
            )) : (
              <motion.h2 initial={{ scale: 0 }} animate={{ scale: 1.2 }} className="col-span-4 text-8xl md:text-9xl font-black text-yellow-400 drop-shadow-2xl">
                2026
              </motion.h2>
            )}
          </div>

          <div className="mt-12 max-w-sm mx-auto bg-white/5 p-4 rounded-3xl border border-white/10">
            <div className="flex items-center gap-2 mb-2 text-white/40 text-[10px] uppercase font-black tracking-widest">
              <Target size={14} /> My 2026 Resolution
            </div>
            {isEditingGoal ? (
              <div className="flex gap-2">
                <input 
                  autoFocus
                  value={goal} 
                  onChange={(e) => setGoal(e.target.value)} 
                  onKeyDown={(e) => e.key === 'Enter' && (localStorage.setItem('res2026', goal), setIsEditingGoal(false))}
                  className="bg-transparent border-b border-white/20 text-white w-full focus:outline-none py-1 text-sm" 
                  placeholder="What is your goal?" 
                />
                <button onClick={() => { localStorage.setItem('res2026', goal); setIsEditingGoal(false); }} className="text-cyan-400"><Check size={20}/></button>
              </div>
            ) : (
              <div className="flex justify-between items-center group cursor-pointer" onClick={() => setIsEditingGoal(true)}>
                <p className="text-white italic text-base">"{goal || 'Achieve greatness'}"</p>
                <Pencil size={14} className="opacity-0 group-hover:opacity-100 text-white/40" />
              </div>
            )}
          </div>
        </div>

     
        <div className="mt-8 flex gap-4">
          <button onClick={handleShare} className="bg-white/5 hover:bg-white/10 text-white px-6 py-2 rounded-full flex items-center gap-2 backdrop-blur-md border border-white/10 transition-all cursor-pointer text-sm font-bold uppercase tracking-widest leading-none pt-3 pb-3">
            <Share2 size={16}/> Share
          </button>
          <button onClick={() => setIsMuted(!isMuted)} className="bg-white/5 hover:bg-white/10 text-white p-3 rounded-full backdrop-blur-md border border-white/10 cursor-pointer">
            {isMuted ? <VolumeX size={18}/> : <Volume2 size={18}/>}
          </button>
        </div>
      </motion.div>

      <audio ref={audioRef} src="https://actions.google.com/sounds/v1/foley/clock_chime.ogg" preload="auto" />
    </div>
  );
};

const TimeBlock = ({ unit, value, partyMode }) => (
  <div className="flex flex-col items-center">
    <div className={`relative w-full aspect-[4/5] md:w-32 md:h-44 rounded-[2rem] flex items-center justify-center border transition-all duration-700 ${partyMode ? 'bg-black/60 border-cyan-400/50 shadow-[0_0_20px_rgba(34,211,238,0.2)]' : 'bg-white/5 border-white/10'}`}>
      <AnimatePresence mode="popLayout">
        <motion.span
          key={value}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className={`text-5xl md:text-7xl font-mono font-bold ${partyMode ? 'text-cyan-400' : 'text-white'}`}
        >
          {value.toString().padStart(2, '0')}
        </motion.span>
      </AnimatePresence>
    </div>
    <span className={`mt-4 text-[10px] uppercase tracking-[0.3em] font-black ${partyMode ? 'text-cyan-400/60' : 'text-white/30'}`}>{unit}</span>
  </div>
);

export default CountdownApp;