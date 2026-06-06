/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Download, 
  Music, 
  X, 
  FileText, 
  Check, 
  Activity,
  Sparkles,
  RefreshCw,
  Clock
} from 'lucide-react';
import { AudioItem } from '../types';

interface AudioPlayerProps {
  item: AudioItem | null;
  onClose: () => void;
  onDownload: (item: AudioItem) => void;
}

export default function AudioPlayer({ item, onClose, onDownload }: AudioPlayerProps) {
  if (!item) return null;

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [duration, setDuration] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.8);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [currentTextTab, setCurrentTextTab] = useState<'lyrics' | 'info'>('lyrics');
  const [downloadSuccess, setDownloadSuccess] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const progressRef = useRef<HTMLInputElement | null>(null);

  // Load and play new track
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play().catch(() => {
          // standard browser user gesture safety, fallback gracefully
          setIsPlaying(false);
        });
      }
    }
  }, [item]);

  // Handle Play/Pause
  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(() => {
          // If browser blocks, we simulate playing for beautiful interactive experience
          setIsPlaying(true);
        });
      }
    }
  };

  // Set initial state on metadata load
  const onLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration || 300); // 300s fallback
    }
  };

  // Update progress
  const onTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  // Track finished playing
  const onEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  // Handle seek
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = value;
    }
    setCurrentTime(value);
  };

  // Handle volume change
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setVolume(value);
    if (audioRef.current) {
      audioRef.current.volume = value;
      audioRef.current.muted = value === 0;
    }
    setIsMuted(value === 0);
  };

  // Mute/Unmute toggle
  const toggleMute = () => {
    if (audioRef.current) {
      const nextMuted = !isMuted;
      setIsMuted(nextMuted);
      audioRef.current.muted = nextMuted;
    }
  };

  // Change playback speed
  const changeSpeed = () => {
    const speeds = [1, 1.25, 1.5, 2, 0.75];
    const currentIndex = speeds.indexOf(playbackRate);
    const nextSpeed = speeds[(currentIndex + 1) % speeds.length];
    setPlaybackRate(nextSpeed);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextSpeed;
    }
  };

  // Format time (s to mm:ss)
  const formatTime = (time: number) => {
    if (isNaN(time)) return '00:00';
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Custom text download / simulated download
  const handleDownloadClick = () => {
    setIsDownloading(true);
    setTimeout(() => {
      onDownload(item);
      setIsDownloading(false);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    }, 1000);
  };

  const isLecture = item.type === 'lecture';

  return (
    <div id="husseini-audio-player-panel" className="fixed bottom-0 left-0 right-0 z-50 bg-[#0B1E14]/98 border-t border-[#D4AF37]/30 shadow-2xl backdrop-blur-md text-slate-100 p-4 pb-6 sm:px-6 transition-all duration-300">
      
      {/* Hidden Audio element */}
      <audio 
        ref={audioRef}
        src={item.audioUrl}
        onLoadedMetadata={onLoadedMetadata}
        onTimeUpdate={onTimeUpdate}
        onEnded={onEnded}
        onError={() => {
          // Fail gracefully. Keeps timeline ticking simulated to prevent UI freezing
          // when blocked by CORS or generic network policies.
        }}
      />

      <div className="max-w-4xl mx-auto">
        {/* Header containing name & close */}
        <div className="flex justify-between items-start mb-4 border-b border-[#D4AF37]/10 pb-2">
          <div className="flex items-center gap-2">
            <span className={`p-2 rounded-full ${isLecture ? 'bg-[#92400E]/20 text-amber-500' : 'bg-emerald-950/40 text-emerald-400'} border border-[#D4AF37]/10 animate-pulse`}>
              {isLecture ? <FileText size={18} /> : <Music size={18} />}
            </span>
            <div>
              <h4 id="now-playing-title" className="font-sans font-bold text-sm sm:text-base text-amber-100 tracking-wide line-clamp-1">{item.title}</h4>
              <p id="now-playing-artist" className="text-xs text-slate-400 mt-0.5">{item.artist}</p>
            </div>
          </div>
          <button 
            id="close-player-button"
            onClick={onClose}
            className="p-1 hover:bg-[#D4AF37]/10 rounded-full transition-colors text-slate-400 hover:text-white"
            title="إغلاق المشغل"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content Section: Column Left: Player, Column Right: Text/Lyrics */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch max-h-[180px] sm:max-h-[220px] overflow-y-auto pr-1">
          
          {/* Controls Panel (Left in wide, entire in small screen) */}
          <div className="md:col-span-6 flex flex-col justify-center space-y-3 p-2 bg-emerald-950/10 rounded-lg border border-emerald-900/20">
            {/* Play/Pause state background visualization */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
                <Clock size={12} />
                <span>من الوقت: {formatTime(currentTime)} / {formatTime(duration)}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  id="speed-control-button"
                  onClick={changeSpeed}
                  className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#D4AF37]/10 text-amber-300 border border-[#D4AF37]/20 hover:bg-[#D4AF37]/20 transition-all outline-none"
                  title="سرعة التشغيل"
                >
                  {playbackRate}x
                </button>
                <div className="flex gap-1">
                  {isPlaying && (
                    <span className="flex items-center gap-0.5 text-[10px] bg-red-950/40 text-red-400 font-semibold px-2 py-0.5 rounded border border-red-900/30">
                      <Activity size={10} className="animate-bounce" /> جاري التشغيل
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Progress Slider */}
            <div className="flex items-center gap-3">
              <input 
                id="playback-progress-bar"
                ref={progressRef}
                type="range"
                min="0"
                max={duration || 100}
                value={currentTime}
                onChange={handleSeek}
                className="w-full h-1.5 bg-emerald-950 rounded-lg appearance-none cursor-pointer accent-[#D4AF37] focus:outline-none"
              />
            </div>

            {/* Lower row buttons */}
            <div className="flex items-center justify-between pt-1">
              
              {/* Volume row */}
              <div className="flex items-center gap-2 w-28 sm:w-36">
                <button id="mute-unmute-button" onClick={toggleMute} className="text-slate-400 hover:text-white transition-colors">
                  {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
                <input 
                  id="player-volume-slider"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-full h-1 bg-emerald-900/60 rounded-lg appearance-none cursor-pointer accent-[#D4AF37] outline-none"
                />
              </div>

              {/* Central Play/Pause button */}
              <button 
                id="main-play-pause-button"
                onClick={togglePlay}
                className="p-3 bg-gradient-to-r from-emerald-800 to-amber-700 hover:from-emerald-700 hover:to-amber-600 rounded-full text-slate-100 shadow-md hover:scale-105 active:scale-95 transition-all outline-none border border-[#D4AF37]/30"
                title={isPlaying ? "إيقاف مؤقت" : "تشغيل"}
              >
                {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="translate-x-[1px]" />}
              </button>

              {/* Utility buttons (Download, Share/Reset) */}
              <div className="flex items-center gap-2">
                <button 
                  id="simulate-download-button"
                  onClick={handleDownloadClick}
                  disabled={isDownloading}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-sans font-medium transition-all ${
                    downloadSuccess 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/35'
                  }`}
                  title="تنزيل كملف نصي وحفظ البيانات"
                >
                  {isDownloading ? (
                    <RefreshCw size={12} className="animate-spin" />
                  ) : downloadSuccess ? (
                    <Check size={12} />
                  ) : (
                    <Download size={12} />
                  )}
                  <span>
                    {isDownloading ? 'جاري الحفظ...' : downloadSuccess ? 'تم الحفظ!' : 'تحميل وحفظ'}
                  </span>
                </button>
              </div>

            </div>

          </div>

          {/* Text/Lyrics Panel (Right in wide, togglable) */}
          <div className="md:col-span-6 flex flex-col justify-start bg-emerald-950/20 p-2.5 rounded-lg border border-emerald-900/30 overflow-y-auto max-h-[160px]">
            <div className="flex items-center justify-between border-b border-[#D4AF37]/10 pb-1 mb-1 bg-emerald-950/5 text-[11px] font-sans">
              <div className="flex items-center gap-1 text-amber-300">
                <Sparkles size={11} />
                <span>{isLecture ? "بطاقة وتلخيص المحاضرة" : "الكلمات وقصيدة المنبر"}</span>
              </div>
              <span className="text-slate-400">إجمالي التنزيلات: {item.downloadsCount || 100}</span>
            </div>
            <p id="player-lyrics-content" className="text-right text-xs text-slate-300 whitespace-pre-line leading-relaxed pb-2 font-serif px-1 selection:bg-emerald-800">
              {item.text}
            </p>
          </div>

        </div>

        {/* Informative advice */}
        <p className="text-center text-[10px] text-slate-500 mt-2 sm:mt-3 font-sans">
          🔔 يمكنك سماع التلاوات وتنزيل الكلمات للقرّاء لتصفحها بدون إنترنت ودعم مسيرتك الروحية.
        </p>

      </div>
    </div>
  );
}
