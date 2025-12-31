import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import html2canvas from 'html2canvas';
import { Share2, Volume2, VolumeX, Sparkles, Target, Pencil, Check, Play, Heart } from 'lucide-react';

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
    (function frame() {
      confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 } });
      confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 } });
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
    link.download = 'Titus-2026-Countdown.png';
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
        <button onClick={handleStart} className="relative z-10 group flex flex-col items-center gap-6 text-white cursor-pointer">
          <div className="w-24 h-24 bg-white/5 backdrop-blur-xl rounded-full flex items-center justify-center border border-white/20 group-hover:scale-110 group-hover:bg-white/10 transition-all duration-500 shadow-2xl">
            <Play fill="white" size={32} className="ml-2" />
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-black tracking-widest mb-2 uppercase">Open Experience</h2>
            <p className="text-white/50 text-xs font-bold tracking-widest uppercase">From Titus Kamau</p>
          </div>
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
        animate={isFinal10 && partyMode ? { x: [-1, 1], y: [-1, 1] } : {}}
        transition={{ repeat: Infinity, duration: 0.1 }}
        className="relative z-20 w-full max-w-4xl px-4 flex flex-col items-center"
      >
        <button onClick={() => setPartyMode(!partyMode)} className={`mb-8 flex items-center gap-2 px-6 py-2 rounded-full border-2 transition-all cursor-pointer ${partyMode ? 'bg-yellow-400 border-yellow-200 text-black shadow-[0_0_40px_rgba(250,204,21,0.4)]' : 'bg-white/5 border-white/20 text-white'}`}>
          <Sparkles size={18} className={partyMode ? 'animate-spin' : ''} />
          <span className="font-bold text-xs uppercase tracking-widest leading-none">{partyMode ? 'Party: ON' : 'Party: OFF'}</span>
        </button>

        <div ref={cardRef} className={`w-full p-8 md:p-16 rounded-[3rem] backdrop-blur-3xl border transition-all duration-700 ${partyMode ? 'bg-white/5 border-purple-500/50 shadow-[0_0_100px_rgba(168,85,247,0.1)]' : 'bg-white/10 border-white/20'}`}>
          <h1 className={`text-4xl md:text-6xl font-black mb-12 tracking-tighter text-center transition-all ${partyMode ? 'text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-white to-purple-400' : 'text-white'}`}>
            {timeLeft ? "COUNTDOWN TO 2026" : "WELCOME TO 2026"}
          </h1>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 mb-12">
            {timeLeft ? Object.entries(timeLeft).map(([unit, value]) => (
              <TimeBlock key={unit} unit={unit} value={value} partyMode={partyMode} />
            )) : (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="col-span-4 flex justify-center">
                <span className="text-9xl font-black text-yellow-400 drop-shadow-[0_0_30px_rgba(250,204,21,0.6)]">2026</span>
              </motion.div>
            )}
          </div>

          <div className="flex flex-col gap-6 max-w-md mx-auto">
            {/* Resolution Input */}
            <div className="bg-black/30 p-5 rounded-3xl border border-white/10">
              <div className="flex items-center gap-2 mb-2 text-white/30 text-[10px] uppercase font-black tracking-widest">
                <Target size={14} /> My 2026 Goal
              </div>
              {isEditingGoal ? (
                <div className="flex gap-2">
                  <input autoFocus value={goal} onChange={(e) => setGoal(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (localStorage.setItem('res2026', goal), setIsEditingGoal(false))} className="bg-transparent border-b border-white/20 text-white w-full focus:outline-none py-1 text-sm font-medium" placeholder="My goal is..." />
                  <button onClick={() => { localStorage.setItem('res2026', goal); setIsEditingGoal(false); }} className="text-cyan-400 cursor-pointer"><Check size={20}/></button>
                </div>
              ) : (
                <div className="flex justify-between items-center group cursor-pointer" onClick={() => setIsEditingGoal(true)}>
                  <p className="text-white italic text-lg font-light leading-relaxed">"{goal || 'Achieve greatness'}"</p>
                  <Pencil size={14} className="opacity-0 group-hover:opacity-100 text-white/40 transition-opacity" />
                </div>
              )}
            </div>

            {/* MESSAGE FROM TITUS */}
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className={`flex flex-col items-center py-4 px-6 rounded-3xl border transition-all duration-500 ${!timeLeft ? 'bg-red-500/20 border-red-500/50 scale-110 shadow-[0_0_30px_rgba(239,68,68,0.3)]' : 'bg-white/5 border-white/5'}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }}>
                  <Heart size={16} fill="#ef4444" color="#ef4444" />
                </motion.div>
                <span className="text-white text-sm font-black tracking-[0.2em] uppercase">Happy New Year</span>
                <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.5 }}>
                  <Heart size={16} fill="#ef4444" color="#ef4444" />
                </motion.div>
              </div>
              <p className="text-white/60 text-[11px] font-bold tracking-widest uppercase">With love from Titus Kamau</p>
            </motion.div>
          </div>
        </div>

        <div className="mt-12 flex gap-4">
          <button onClick={handleShare} className="bg-white/5 hover:bg-white/10 text-white px-8 py-3 rounded-full flex items-center gap-3 backdrop-blur-md border border-white/10 transition-all cursor-pointer text-xs font-black uppercase tracking-widest leading-none">
            <Share2 size={16}/> Share
          </button>
          <button onClick={() => setIsMuted(!isMuted)} className="bg-white/5 hover:bg-white/10 text-white p-4 rounded-full backdrop-blur-md border border-white/10 cursor-pointer transition-all">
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
    <div className={`relative w-full aspect-[4/5] md:w-36 md:h-48 rounded-[2.5rem] flex items-center justify-center border transition-all duration-700 ${partyMode ? 'bg-black/80 border-cyan-400/30 shadow-[0_0_30px_rgba(34,211,238,0.1)]' : 'bg-white/5 border-white/10'}`}>
      <AnimatePresence mode="popLayout">
        <motion.span
          key={value}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.4, ease: "circOut" }}
          className={`text-6xl md:text-8xl font-mono font-black ${partyMode ? 'text-cyan-400 [text-shadow:0_0_20px_rgba(34,211,238,0.5)]' : 'text-white'}`}
        >
          {value.toString().padStart(2, '0')}
        </motion.span>
      </AnimatePresence>
    </div>
    <span className={`mt-5 text-[10px] md:text-xs uppercase tracking-[0.4em] font-black ${partyMode ? 'text-cyan-400/50' : 'text-white/20'}`}>{unit}</span>
  </div>
);

export default CountdownApp;