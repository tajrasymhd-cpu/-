/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Home as HomeIcon, 
  Music, 
  BookOpen, 
  Smartphone, 
  PlusCircle, 
  Search, 
  Download, 
  Sparkles, 
  Clock, 
  Calendar, 
  RotateCcw, 
  Info,
  Check,
  ChevronLeft,
  Award,
  Book,
  Heart,
  HelpCircle,
  Play
} from 'lucide-react';

import { AudioItem, ZiyaratItem } from './types';
import { initialAudioList } from './data/audiosData';
import { ziyaratList } from './data/ziyaratData';
import AudioPlayer from './components/AudioPlayer';
import AddContentModal from './components/AddContentModal';
import PrayerGuide from './components/PrayerGuide';

export default function App() {
  // --- Persistent Storage State ---
  const [audioList, setAudioList] = useState<AudioItem[]>(() => {
    const saved = localStorage.getItem('husseini_audios_v2');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return initialAudioList;
      }
    }
    return initialAudioList;
  });

  useEffect(() => {
    localStorage.setItem('husseini_audios_v2', JSON.stringify(audioList));
  }, [audioList]);

  // --- Layout States ---
  const [activeTab, setActiveTab] = useState<'home' | 'audios' | 'prayer' | 'ziyarat' | 'android'>('home');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'latmiya' | 'poem' | 'lecture'>('all');
  const [selectedZiyarat, setSelectedZiyarat] = useState<ZiyaratItem>(ziyaratList[0]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeAudio, setActiveAudio] = useState<AudioItem | null>(null);

  // --- Tasbih / Dhikr state ---
  const [dhikrType, setDhikrType] = useState<'salawat' | 'fatima' | 'hussein' | 'istighfar'>('salawat');
  const [dhikrCount, setDhikrCount] = useState<number>(0);
  const [fatimaPart, setFatimaPart] = useState<'allah' | 'hamd' | 'subhan'>('allah');

  // --- Ziyarat interactive counters ---
  const [lanCount, setLanCount] = useState<number>(0);
  const [salamCount, setSalamCount] = useState<number>(0);
  const [fontSizeClass, setFontSizeClass] = useState<'text-sm' | 'text-base' | 'text-lg' | 'text-xl'>('text-base');

  // --- Notification Toast State ---
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // --- Dynamic local calculations (Hijri Date and Timetable for Husseini App) ---
  const [timeStr, setTimeStr] = useState('');
  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setTimeStr(d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 10000);
    return () => clearInterval(timer);
  }, []);

  // --- Shia Electronic Tasbih Mechanism ---
  const handleTasbihClick = () => {
    // Sound synthesis feedback (humble sine wave click)
    try {
      if ('AudioContext' in window || 'webkitAudioContext' in window) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(440, ctx.currentTime); // 440hz elegant tone
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.1);
        osc.stop(ctx.currentTime + 0.1);
      }
    } catch (e) {
      // safe fallback
    }

    if (dhikrType === 'fatima') {
      // Fatima Al-Zahra Tasbih progression
      // 34 الله أكبر -> 33 الحمد لله -> 33 سبحان الله
      if (fatimaPart === 'allah') {
        if (dhikrCount < 33) {
          setDhikrCount(prev => prev + 1);
        } else {
          setDhikrCount(1);
          setFatimaPart('hamd');
          triggerToast("انتقلت إلى: الحمد لله (٣٣ مرة)");
        }
      } else if (fatimaPart === 'hamd') {
        if (dhikrCount < 32) {
          setDhikrCount(prev => prev + 1);
        } else {
          setDhikrCount(1);
          setFatimaPart('subhan');
          triggerToast("انتقلت إلى: سبحان الله (٣٣ مرة)");
        }
      } else if (fatimaPart === 'subhan') {
        if (dhikrCount < 32) {
          setDhikrCount(prev => prev + 1);
        } else {
          setDhikrCount(0);
          setFatimaPart('allah');
          triggerToast("أكملت تسبيح الزهراء عليها السلام مبارك قبول الطاعة!");
        }
      }
    } else {
      // Standard incremental counters
      setDhikrCount(prev => prev + 1);
    }
  };

  const resetDhikr = () => {
    setDhikrCount(0);
    setFatimaPart('allah');
    triggerToast("تم إعادة تصفير العداد");
  };

  // --- Audio addition handler ---
  const handleAddAudioItem = (newItem: Omit<AudioItem, 'id' | 'downloadsCount'>) => {
    const formatted: AudioItem = {
      ...newItem,
      id: `custom_${Date.now()}`,
      downloadsCount: 0
    };
    setAudioList(prev => [formatted, ...prev]);
    triggerToast("تمت إضافة القصيدة/المحاضرة إلى حقيبتك بنجاح!");
  };

  // --- Delete custom audio item ---
  const handleDeleteAudio = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // don't play
    setAudioList(prev => prev.filter(a => a.id !== id));
    if (activeAudio?.id === id) {
      setActiveAudio(null);
    }
    triggerToast("تمت إزالة الكلمة بنجاح");
  };

  // --- Functional Text/Mp3 simulated download ---
  const handleDownloadItem = (item: AudioItem) => {
    // Generate text file containing title, artist and lyrics
    const header = `===================================\n` +
                   `🍀 الحقيبة الحسينية المتكاملة 🍀\n` +
                   `العنوان: ${item.title}\n` +
                   `الرادود/الخطيب: ${item.artist}\n` +
                   `المدة: ${item.duration}\n` +
                   `التصنيف: ${item.type === 'latmiya' ? 'لطمية حسينية' : item.type === 'lecture' ? 'محاضرة دينية' : 'قصيدة منبرية'}\n` +
                   `===================================\n\n` +
                   `النص والكلمات:\n\n` +
                   `${item.text}\n\n` +
                   `===================================\n` +
                   `تم تنزيلها بسعادة عبر تطبيق الحقيبة الحسينية للأندرويد. تقبل الله أعمالكم.`;
    
    const blob = new Blob([header], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${item.title} - ${item.artist}.txt`;
    link.click();
    URL.revokeObjectURL(url);

    // Increment download counter state
    setAudioList(prev => prev.map(a => {
      if (a.id === item.id) {
        return { ...a, downloadsCount: (a.downloadsCount || 0) + 1 };
      }
      return a;
    }));
    
    triggerToast(`📥 تم تحميل كلمات "${item.title}" في ملف نصي.`);
  };

  // --- Filtering list logic ---
  const filteredAudios = audioList.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.artist.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.text.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (selectedCategory === 'all') return matchesSearch;
    return item.type === selectedCategory && matchesSearch;
  });

  return (
    <div id="husseini-app-root" className="min-h-screen bg-[#020704] text-slate-100 flex flex-col justify-between selection:bg-emerald-950 font-sans">
      
      {/* BACKGROUND GRAPHIC ACCENTS */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_bottom,#082012_0%,#020704_80%)] pointer-events-none z-0" />

      {/* TOAST SYSTEM */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#0A1A10] border-2 border-[#D4AF37]/50 px-5 py-3 rounded-full text-xs font-bold text-[#D4AF37] shadow-xl text-center font-sans animate-bounce flex items-center gap-2">
          <Sparkles size={14} className="animate-spin text-amber-500" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* CORE WRAPPER: Smartphone frame layout centering on Desktop screens */}
      <div className="w-full max-w-md mx-auto bg-[#030d07] border-0 sm:border-x sm:border-y sm:my-4 sm:border-[#D4AF37]/25 sm:rounded-[40px] shadow-[0_0_50px_rgba(212,175,55,0.08)] relative z-10 flex flex-col overflow-hidden min-h-screen sm:min-h-[90vh]">
        
        {/* Device simulated camera notch and battery strip (Only visible on tall displays) */}
        <div className="hidden sm:flex bg-black px-6 py-1.5 justify-between items-center text-[10px] text-zinc-500 font-mono select-none">
          <span>{timeStr}</span>
          <div className="w-20 h-4 bg-[#141414] rounded-b-xl mx-auto absolute left-1/2 -translate-x-1/2 top-0" />
          <div className="flex items-center gap-1.5 direction-ltr">
            <span>🔋 98%</span>
            <span>📱 LTE</span>
          </div>
        </div>

        {/* PRIMARY APP HEADER */}
        <header id="main-app-header" className="bg-gradient-to-b from-[#0A2012]/90 to-[#040E08]/90 border-b border-[#D4AF37]/20 px-4 py-4 sticky top-0 z-40 backdrop-blur-sm">
          <div className="flex justify-between items-center">
            
            {/* Left side: Notification info icons */}
            <div className="flex items-center gap-1.5">
              <button 
                id="android-tutorial-header-trigger"
                onClick={() => setActiveTab('android')}
                className={`p-2 rounded-full border border-[#D4AF37]/20 transition-all ${
                  activeTab === 'android' ? 'bg-[#D4AF37]/20 text-yellow-100' : 'bg-emerald-950/20 text-[#D4AF37] hover:bg-[#D4AF37]/10'
                }`}
                title="تنزيل التطبيق للأندرويد"
              >
                <Smartphone size={16} />
              </button>
              
              <div className="bg-emerald-950/40 border border-emerald-900/30 px-2.5 py-1 rounded-md">
                <span className="text-[10px] font-mono font-bold text-emerald-400">كربلاء المقدسة</span>
              </div>
            </div>

            {/* Right side: App Branding */}
            <div className="text-right">
              <div className="flex items-center gap-1.5 justify-end">
                <h1 className="font-sans font-black text-amber-100 text-lg tracking-wide">الـحقيبة الحُـسَـيْـنِيَّة</h1>
                <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
              </div>
              <p className="text-[9px] text-[#D4AF37] font-semibold tracking-normal">المستودع الشامل وعزاء العترة</p>
            </div>

          </div>
        </header>

        {/* MAIN BODY NAVIGATION PANEL (SCROLLER CONTAINER) */}
        <main className="flex-1 overflow-y-auto p-4 space-y-5 pb-32">
          
          {/* TAB 1: HOME & AUDIO-PLAYER SUMMARY */}
          {activeTab === 'home' && (
            <div className="space-y-5 animate-fade-in text-right">
              
              {/* Spiritual Greetings Welcome */}
              <div className="bg-gradient-to-b from-[#0B2515] to-[#040F09] border border-[#D4AF37]/30 p-4 rounded-2xl relative shadow-lg">
                <div className="absolute top-2 left-2 text-[#D4AF37]/20">
                  <BookOpen size={48} />
                </div>
                <span className="text-[10px] bg-red-950/40 text-red-400 border border-red-900/40 px-2.5 py-0.5 rounded-full font-bold">حديث المأتم</span>
                <p className="text-sm font-serif text-slate-100 mt-2 font-medium leading-relaxed">
                  "إنَّ لِقَتْلِ الْحُسَيْنِ حَرَارَةً فِي قُلُوبِ الْمُؤْمِنِينَ لَا تَبْرُدُ أَبَداً."
                </p>
                <p className="text-[10px] text-[#D4AF37] mt-1.5 font-sans">- رسول الله محمد صلى الله عليه وآله وسلم</p>
                
                <div className="border-t border-[#D4AF37]/10 mt-3 pt-2.5 flex justify-between items-center text-[10px] text-slate-400">
                  <span>العد التنازلي لعزاء الطف متواصل</span>
                  <div className="flex items-center gap-1 text-[#D4AF37]">
                    <Calendar size={11} />
                    <span>١٤٤٧ هـ - كربلاء</span>
                  </div>
                </div>
              </div>

              {/* DYNAMIC SHIA DHIKR COUNTER (مسبحة الكترونية تفاعلية) */}
              <div className="bg-[#07150C]/90 border border-[#D4AF37]/15 p-5 rounded-2xl shadow-md flex flex-col items-center">
                <div className="w-full flex justify-between items-center border-b border-[#D4AF37]/10 pb-2 mb-3">
                  <button 
                    id="reset-tasbih-button"
                    onClick={resetDhikr} 
                    className="p-1.5 hover:bg-red-950/20 hover:text-red-400 rounded-full transition-colors text-slate-500"
                    title="إعادة الصفر"
                  >
                    <RotateCcw size={15} />
                  </button>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-amber-100 font-extrabold font-sans">المسبحة الإلكترونية الحسينية</span>
                    <Sparkles size={12} className="text-[#D4AF37]" />
                  </div>
                </div>

                {/* Dhikr Selector Buttons */}
                <div className="w-full grid grid-cols-4 gap-1 mb-4">
                  {[
                    { id: 'salawat', label: 'صلوات' },
                    { id: 'fatima', label: 'الزهراء' },
                    { id: 'hussein', label: 'يا حسين' },
                    { id: 'istighfar', label: 'استغفار' },
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => { setDhikrType(tab.id as any); setDhikrCount(0); setFatimaPart('allah'); }}
                      className={`py-1.5 text-[10px] font-bold rounded-lg border transition-all ${
                        dhikrType === tab.id
                          ? 'bg-[#D4AF37]/15 text-[#D4AF37] border-[#D4AF37]/40 font-semibold'
                          : 'bg-emerald-950/10 text-slate-400 border-transparent hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Subtext info for Fatima style */}
                {dhikrType === 'fatima' && (
                  <p className="text-[10px] text-amber-500 font-serif mb-2 text-center animate-pulse">
                    {fatimaPart === 'allah' && 'الخطوة الأولى: الله أكبر ٣٤ مرة'}
                    {fatimaPart === 'hamd' && 'الخطوة الثانية: الحمد لله ٣٣ مرة'}
                    {fatimaPart === 'subhan' && 'الخطوة الثالثة: سبحان الله ٣٣ مرة'}
                  </p>
                )}

                {/* Progressive Click Wheel */}
                <button
                  id="main-tasbih-click-wheel"
                  onClick={handleTasbihClick}
                  className="w-36 h-36 rounded-full bg-gradient-to-br from-emerald-950/90 to-emerald-900 border-4 border-[#D4AF37]/30 shadow-inner hover:scale-[1.02] active:scale-95 hover:border-[#D4AF37]/60 transition-all flex flex-col justify-center items-center relative focus:outline-none select-none my-2"
                >
                  <span className="text-3xl font-black font-mono text-amber-100 tracking-wider">
                    {dhikrCount}
                  </span>
                  
                  {/* Miniature text tag */}
                  <span className="text-[10px] text-[#D4AF37] mt-1 font-sans">
                    {dhikrType === 'salawat' && 'اللهم صلِّ على محمد'}
                    {dhikrType === 'fatima' && (fatimaPart === 'allah' ? 'الله أكبر' : fatimaPart === 'hamd' ? 'الحمد لله' : 'سبحان الله')}
                    {dhikrType === 'hussein' && 'يا حـسـيـن'}
                    {dhikrType === 'istighfar' && 'أستغفر الله واتوب إليه'}
                  </span>

                  <span className="absolute bottom-2 text-[8px] text-slate-500 font-sans tracking-tight">اضغط للتسبيح</span>
                </button>

                <p className="text-[9px] text-[#D4AF37] mt-3 font-semibold">مسبحة من تربة كربلاء مباركة لحفظ الصرخة ومضاعفة الثواب</p>
              </div>

              {/* QUICK LAUNCH: Shia Prayer Education Card */}
              <div className="bg-[#050D07] border border-emerald-900/50 p-4 rounded-2xl flex items-center justify-between gap-3 text-right">
                <button
                  id="go-to-prayer-guide"
                  onClick={() => setActiveTab('prayer')}
                  className="bg-emerald-800 hover:bg-emerald-700 text-slate-100 p-2.5 rounded-xl border border-[#D4AF37]/10 text-xs font-bold font-sans transition-all flex items-center gap-1 active:scale-95"
                >
                  <span>ابدأ التعلم الآن</span>
                  <ChevronLeft size={12} />
                </button>
                <div className="flex-1">
                  <h4 className="font-sans font-bold text-sm text-yellow-100 tracking-wide">مرشد الصلاة والوضوء الشيعي</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">خطوة بخطوة بالصور والأذكار وفقه الوضوء الجعفري الصحيح.</p>
                </div>
              </div>

              {/* RECOMMENDED MATTERS & LATEST */}
              <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                  <button onClick={() => setActiveTab('audios')} className="text-[11px] text-[#D4AF37] hover:underline">عرض كل المادة ({audioList.length})</button>
                  <h4 className="font-sans font-extrabold text-[#D4AF37] text-xs">قصائد ومحاضرات مقترحة</h4>
                </div>

                <div className="space-y-2">
                  {audioList.slice(0, 3).map((item) => (
                    <div 
                      key={item.id}
                      onClick={() => setActiveAudio(item)}
                      className="bg-[#07140B] hover:bg-emerald-950/20 border border-emerald-900/30 p-3 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer group"
                    >
                      {/* Left: action trigger */}
                      <button 
                        id={`play-item-home-${item.id}`}
                        className="p-2 bg-emerald-950 hover:bg-[#D4AF37]/15 rounded-full text-[#D4AF37] transition-all group-hover:scale-105 border border-[#D4AF37]/10"
                      >
                        <Play size={12} fill="currentColor" />
                      </button>

                      {/* Right: title */}
                      <div className="flex-1 text-right">
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold font-sans ${
                          item.type === 'lecture' ? 'bg-amber-950/40 text-amber-500' : 'bg-emerald-950 text-emerald-400'
                        }`}>
                          {item.type === 'lecture' ? 'محاضرة' : 'قصيدة/لطمية'}
                        </span>
                        <h5 className="font-sans font-bold text-xs text-amber-100 tracking-wide mt-1 group-hover:text-white transition-colors">{item.title}</h5>
                        <p className="text-[10px] text-slate-400 mt-0.5">{item.artist}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: AUDIOS & LECTURE LISTING */}
          {activeTab === 'audios' && (
            <div className="space-y-4 animate-fade-in text-right font-sans">
              
              {/* Custom add Trigger & heading */}
              <div className="flex items-center justify-between border-b border-[#D4AF37]/15 pb-2">
                <button
                  id="open-add-dialog-button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="bg-gradient-to-r from-emerald-800 to-amber-700 hover:from-emerald-700 hover:to-amber-600 text-slate-100 px-3 py-1.5 rounded-lg text-xs font-bold border border-[#D4AF37]/20 flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
                >
                  <PlusCircle size={14} />
                  <span>إضافة لطمية/محاضرة</span>
                </button>
                <h3 className="font-sans font-black text-[#D4AF37] text-sm">العزاء واللطميات والمجالس</h3>
              </div>

              {/* Filtering + Search container */}
              <div className="space-y-2">
                <div className="relative">
                  <input
                    id="audio-search-input"
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="ابحث عن قصيدة، رادود، أو كلمة..."
                    className="w-full bg-[#050B07] border border-[#D4AF37]/20 focus:border-[#D4AF37] rounded-xl px-4 py-2.5 text-xs text-slate-300 placeholder:text-slate-600 font-sans outline-none text-right"
                  />
                  <Search size={14} className="absolute left-3.5 top-3.5 text-slate-600" />
                </div>

                {/* Categories Pills */}
                <div className="flex gap-1 justify-end overflow-x-auto py-1">
                  {[
                    { id: 'all', label: 'الكل' },
                    { id: 'latmiya', label: 'اللطميات' },
                    { id: 'poem', label: 'القصائد' },
                    { id: 'lecture', label: 'المحاضرات' },
                  ].map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id as any)}
                      className={`text-xs px-3 py-1 rounded-full border transition-all truncate select-none ${
                        selectedCategory === cat.id
                          ? 'bg-[#D4AF37]/25 text-[#D4AF37] border-[#D4AF37]/40'
                          : 'bg-emerald-950/10 text-slate-400 border-zinc-800 hover:text-slate-200'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Audio and items list card rendering */}
              <div className="space-y-3">
                {filteredAudios.length > 0 ? (
                  filteredAudios.map((item) => {
                    const isItemPlaying = activeAudio?.id === item.id;
                    return (
                      <div
                        id={`audio-card-${item.id}`}
                        key={item.id}
                        onClick={() => setActiveAudio(item)}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer text-right flex flex-col justify-between relative overflow-hidden ${
                          isItemPlaying 
                            ? 'bg-gradient-to-r from-emerald-950/80 to-[#0A2615] border-[#D4AF37]' 
                            : 'bg-[#051108] hover:bg-emerald-950/10 border-[#D4AF37]/10'
                        }`}
                      >
                        {/* Audio Wave Indicator on Playing item */}
                        {isItemPlaying && (
                          <div className="absolute left-0 bottom-0 top-0 w-1.5 bg-[#D4AF37] animate-pulse" />
                        )}

                        <div className="flex justify-between items-start gap-2">
                          {/* Left actions: play and delete */}
                          <div className="flex items-center gap-1.5">
                            <button
                              id={`download-action-on-${item.id}`}
                              onClick={(e) => { e.stopPropagation(); handleDownloadItem(item); }}
                              className="p-1.5 bg-[#0A1D11] hover:bg-[#D4AF37]/20 rounded-md text-[#D4AF37] transition-all border border-[#D4AF37]/25"
                              title="تنزيل كملف نصي وحفظ"
                            >
                              <Download size={12} />
                            </button>
                            
                            {item.isUserAdded && (
                              <button
                                id={`delete-custom-${item.id}`}
                                onClick={(e) => handleDeleteAudio(item.id, e)}
                                className="p-1.5 bg-red-950 hover:bg-red-900 rounded-md text-red-400 transition-colors border border-red-900/30"
                                title="إزالة من القائمة"
                              >
                                حذف
                              </button>
                            )}
                          </div>

                          {/* Right Meta detail */}
                          <div className="flex-1">
                            <div className="flex items-center justify-end gap-1.5">
                              <span className="text-[9px] font-mono text-slate-500">{item.duration}</span>
                              <span className={`text-[8px] px-1.5 py-0.5 rounded font-extrabold ${
                                item.type === 'lecture' ? 'bg-amber-950 text-amber-500' : 'bg-emerald-950 text-emerald-400'
                              }`}>
                                {item.type === 'latmiya' ? 'لطمية حماسية' : item.type === 'lecture' ? 'محاضرة' : 'قصيدة'}
                              </span>
                            </div>
                            
                            <h4 className="font-sans font-bold text-sm text-yellow-100 tracking-wide mt-1.5 group-hover:text-white line-clamp-1">
                              {item.title}
                            </h4>
                            <p className="text-[10px] text-slate-400 mt-0.5">{item.artist}</p>
                          </div>
                        </div>

                        {/* Miniature text snippet */}
                        <p className="text-[10px] text-slate-500 truncate mt-2 leading-relaxed text-right border-t border-emerald-900/20 pt-1.5">
                          {item.text}
                        </p>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-12 bg-[#051108]/40 rounded-xl border border-[#D4AF37]/10 space-y-2">
                    <Music size={32} className="mx-auto text-slate-600 animate-bounce" />
                    <p className="text-xs text-slate-400">لا يوجد مواد حسينية مطابقة للبحث حالياً.</p>
                    <button
                      onClick={() => { setSearchTerm(''); setSelectedCategory('all'); }}
                      className="text-xs text-[#D4AF37] underline"
                    >
                      إعادة تصفير خيارات الفلترة
                    </button>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 3: SHIA PRAYER EDUCATION COMPONENT */}
          {activeTab === 'prayer' && (
            <div className="space-y-4 animate-fade-in">
              <div className="text-right">
                <h3 className="font-sans font-black text-[#D4AF37] text-lg">مرشد ودروس الصلاة الشيعية</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">تعلّم الوضوء الشرعي الجعفري الدقيق وسنن وأفعال الصلاة ومبطلاتها بالأذكار.</p>
              </div>

              <PrayerGuide />
            </div>
          )}

          {/* TAB 4: ESSENTIAL SHIA ZIYARATS */}
          {activeTab === 'ziyarat' && (
            <div className="space-y-4 animate-fade-in text-right">
              
              {/* Ziyarat Selector Pills */}
              <div className="bg-[#050C07] p-1.5 rounded-xl border border-emerald-900/30">
                <span className="text-[10px] text-slate-500 block mb-1 font-sans">اختر الزيارة لقراءتها ومتابعة العداد:</span>
                <div className="grid grid-cols-3 gap-1">
                  {ziyaratList.map((z) => (
                    <button
                      key={z.id}
                      onClick={() => { setSelectedZiyarat(z); setLanCount(0); setSalamCount(0); }}
                      className={`py-1.5 text-[10px] font-bold rounded-lg border transition-all truncate ${
                        selectedZiyarat.id === z.id
                          ? 'bg-[#D4AF37]/20 text-[#D4AF37] border-[#D4AF37]/50 font-semibold'
                          : 'bg-emerald-950/20 text-slate-400 border-transparent hover:text-slate-200'
                      }`}
                    >
                      {z.title.split(' ')[0]} {z.title.split(' ')[1] || ''}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ziyarat Text Card */}
              <div className="bg-[#06140C] border border-[#D4AF37]/20 rounded-2xl p-5 shadow-lg space-y-4">
                
                {/* Text Sizing utility row */}
                <div className="flex justify-between items-center border-b border-[#D4AF37]/10 pb-2">
                  <div className="flex gap-1">
                    <button 
                      onClick={() => setFontSizeClass('text-sm')} 
                      className={`w-6 h-6 text-[10px] rounded transition-all ${fontSizeClass === 'text-sm' ? 'bg-[#D4AF37] text-slate-900 font-bold' : 'bg-slate-950 text-slate-300'}`}
                    >
                      ص
                    </button>
                    <button 
                      onClick={() => setFontSizeClass('text-base')} 
                      className={`w-6 h-6 text-xs rounded transition-all ${fontSizeClass === 'text-base' ? 'bg-[#D4AF37] text-slate-900 font-bold' : 'bg-slate-950 text-slate-300'}`}
                    >
                      م
                    </button>
                    <button 
                      onClick={() => setFontSizeClass('text-lg')} 
                      className={`w-6 h-6 text-xs rounded transition-all ${fontSizeClass === 'text-lg' ? 'bg-[#D4AF37] text-slate-900 font-bold' : 'bg-slate-950 text-slate-300'}`}
                    >
                      ك
                    </button>
                    <button 
                      onClick={() => setFontSizeClass('text-xl')} 
                      className={`w-6 h-6 text-xs rounded transition-all ${fontSizeClass === 'text-xl' ? 'bg-[#D4AF37] text-slate-900 font-bold' : 'bg-slate-950 text-slate-300'}`}
                    >
                      ع
                    </button>
                  </div>
                  <div>
                    <h4 className="font-sans font-black text-amber-200 text-sm">{selectedZiyarat.title}</h4>
                    <span className="text-[9px] text-[#D4AF37] font-semibold">{selectedZiyarat.subtitle}</span>
                  </div>
                </div>

                {/* Merits description info */}
                {selectedZiyarat.merits && (
                  <p className="text-[10px] text-amber-600 font-serif leading-relaxed bg-[#D4AF37]/5 p-2.5 rounded-lg border border-[#D4AF37]/10">
                    ℹ️ <b>فضل ومقام الزيارة:</b> {selectedZiyarat.merits}
                  </p>
                )}

                {/* THE LITURGICAL TEXT (AMIRI TYPE) */}
                <div className="max-h-[300px] overflow-y-auto pr-1 bg-[#030A05] p-3 rounded-lg border border-emerald-950 shadow-inner">
                  <p className={`font-serif leading-loose text-slate-200 whitespace-pre-line text-center ${fontSizeClass}`}>
                    {selectedZiyarat.text}
                  </p>
                </div>

                {/* SIGNATURE INTERACTIVE HELPER: 100x Lan & 100x Salam counters for Ziyarat Ashura! */}
                {selectedZiyarat.hasCounters && (
                  <div className="bg-[#040C07] p-4 rounded-xl border border-red-950/80 space-y-3">
                    <span className="text-[10px] text-red-400 block font-sans text-center">أدوات مساعدة المستند الجعفري في زيارة عاشوراء (١٠٠ مرة)</span>
                    
                    <div className="grid grid-cols-2 gap-2">
                      
                      {/* Lan Counter card */}
                      <div className="p-3 bg-red-950/20 rounded-lg border border-red-900/30 flex flex-col items-center">
                        <span className="text-[10px] text-red-300 block mb-1 font-sans">قول اللعن (١٠٠ مرة)</span>
                        <div className="text-xl font-bold text-red-400 font-mono mb-1">{lanCount} / ١٠٠</div>
                        
                        <div className="flex gap-1.5 w-full">
                          <button
                            onClick={() => lanCount < 100 ? setLanCount(prev => prev + 1) : null}
                            className="flex-1 py-1 bg-red-900/40 hover:bg-red-900/60 font-sans text-[10px] text-red-200 border border-red-800/40 rounded-md transition-all active:scale-95"
                          >
                            + عداد
                          </button>
                          <button 
                            onClick={() => setLanCount(0)}
                            className="text-[9px] p-1 text-slate-500 hover:text-slate-300"
                          >
                            تصفير
                          </button>
                        </div>
                      </div>

                      {/* Salam Counter card */}
                      <div className="p-3 bg-emerald-950/20 rounded-lg border border-emerald-900/30 flex flex-col items-center">
                        <span className="text-[10px] text-emerald-300 block mb-1 font-sans">قول السلام (١٠٠ مرة)</span>
                        <div className="text-xl font-bold text-emerald-400 font-mono mb-1">{salamCount} / ١٠٠</div>
                        
                        <div className="flex gap-1.5 w-full">
                          <button
                            onClick={() => salamCount < 100 ? setSalamCount(prev => prev + 1) : null}
                            className="flex-1 py-1 bg-emerald-900/40 hover:bg-emerald-900/60 font-sans text-[10px] text-emerald-200 border border-emerald-800/40 rounded-md transition-all active:scale-95"
                          >
                            + عداد
                          </button>
                          <button 
                            onClick={() => setSalamCount(0)}
                            className="text-[9px] p-1 text-slate-500 hover:text-slate-300"
                          >
                            تصفير
                          </button>
                        </div>
                      </div>

                    </div>

                    <p className="text-[9px] text-amber-500/80 text-center font-sans mt-1">
                      💡 يضمن هذا العداد الذكي عدم السهو أو النسيان أثناء فصول التلاوة الطويلة.
                    </p>
                  </div>
                )}

                {/* Text downloading Option for Ziyarats */}
                <button
                  id="download-ziyarat-text"
                  onClick={() => {
                    const header = `=== زيارة ${selectedZiyarat.title} ===\n\n${selectedZiyarat.text}`;
                    const blob = new Blob([header], { type: 'text/plain;charset=utf-8' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `${selectedZiyarat.title}.txt`;
                    link.click();
                    URL.revokeObjectURL(url);
                    triggerToast("📥 تم تنزيل نص الزيارة المبارك كملف نصوص.");
                  }}
                  className="w-full py-2.5 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 text-[#D4AF37] hover:text-white transition-all rounded-lg text-xs font-sans font-bold border border-[#D4AF37]/35 flex items-center justify-center gap-2"
                >
                  <Download size={13} />
                  <span>تنزيل نص الزيارة الكامل للقراءة دون نت</span>
                </button>

              </div>
            </div>
          )}

          {/* TAB 5: HOW TO INSTALL ANDROID TUTORIAL */}
          {activeTab === 'android' && (
            <div className="space-y-4 animate-fade-in text-right font-sans">
              <div className="border-b border-[#D4AF37]/15 pb-2">
                <h3 className="font-sans font-black text-[#D4AF37] text-sm">تثبيت التطبيق على جهاز الأندرويد</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">خطوات تشغيل حقيبتك الحسينية كبرنامج متكامل على هاتف Android الخاص بك.</p>
              </div>

              {/* Steps container */}
              <div className="bg-[#06120A] border border-[#D4AF37]/20 rounded-2xl p-5 space-y-4">
                
                <div className="flex justify-center py-2">
                  <Smartphone className="text-[#D4AF37] w-12 h-12 animate-pulse" />
                </div>

                <h4 className="font-bold text-amber-200 text-sm text-center">خطوات التثبيت والتنزيل (PWA)</h4>
                
                <ol className="list-decimal list-inside space-y-3.5 text-xs text-slate-300 leading-relaxed pr-1">
                  
                  <li>
                    <b>افتح التطبيق عبر متصفح Google Chrome</b> على هاتف أندرويد الخاص بك.
                  </li>
                  
                  <li>
                    اضغط على زر <b>القائمة الثلاثية النقاط</b> في أعلى يمين المتصفح.
                  </li>
                  
                  <li>
                    اختر خيار <b>"الإضافة إلى الشاشة الرئيسية" (Add to Home Screen)</b> أو <b>"تثبيت التطبيق" (Install App)</b>.
                  </li>

                  <li>
                    انتظر ثوانٍ معدودة، وسيتحول التطبيق لبرنامج مستقل بأيقونة جميلة باسم <b>(الحقيبة الحسينية)</b> على شاشة جوالك، يتيح لك تصفح كل اللطميات وتعليم الصلاة والزيارات بدون ظهور الروابط أو شريط المتصفح المزعج وبكامل شاشتك!
                  </li>

                </ol>

                <div className="bg-emerald-950/20 p-3 rounded-lg border border-emerald-900/40">
                  <span className="text-amber-500 text-[10px] font-bold block mb-1">💡 مزايا هذه الإمكانية في هاتف الأندرويد:</span>
                  <ul className="list-disc list-inside text-[11px] text-slate-400 space-y-1">
                    <li>سرعة فائقة في التشغيل الفوري.</li>
                    <li>حفظ تلقائي للقصائد والمحاضرات المدخلة عبر مخزن الأندرويد الآمن.</li>
                    <li>سهولة القراءة بالوضع المظلم المريح للعين أثناء المجالس العزائية والصلوات.</li>
                  </ul>
                </div>

                <div className="text-center pt-2">
                  <button
                    onClick={() => setActiveTab('home')}
                    className="bg-gradient-to-r from-emerald-800 to-amber-700 hover:from-emerald-700 hover:to-amber-600 text-slate-100 px-6 py-2.5 rounded-lg text-xs font-bold transition-all border border-[#D4AF37]/20 shadow-md"
                  >
                    عد للرئيسية
                  </button>
                </div>

              </div>
            </div>
          )}

        </main>

        {/* BOTTOM GLOBAL FLOATING DOCKED NAVIGATION BAR */}
        <nav id="bottom-docked-navigation-bar" className="absolute bottom-3 left-4 right-4 bg-[#05130A]/95 backdrop-blur-md rounded-2xl border-2 border-[#D4AF37]/30 shadow-2xl flex justify-around items-center py-2 z-40">
          
          <button
            id="tab-button-home"
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 p-2 focus:outline-none transition-all ${
              activeTab === 'home' ? 'text-amber-300 scale-105 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <HomeIcon size={18} />
            <span className="text-[9px]">الرئيسية</span>
          </button>

          <button
            id="tab-button-audios"
            onClick={() => setActiveTab('audios')}
            className={`flex flex-col items-center gap-1 p-2 focus:outline-none transition-all ${
              activeTab === 'audios' ? 'text-amber-300 scale-105 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Music size={18} />
            <span className="text-[9px]">اللطميات</span>
          </button>

          <button
            id="tab-button-prayer"
            onClick={() => setActiveTab('prayer')}
            className={`flex flex-col items-center gap-1 p-2 focus:outline-none transition-all ${
              activeTab === 'prayer' ? 'text-amber-300 scale-105 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Award size={18} />
            <span className="text-[9px]">تعليم الصلاة</span>
          </button>

          <button
            id="tab-button-ziyarat"
            onClick={() => setActiveTab('ziyarat')}
            className={`flex flex-col items-center gap-1 p-2 focus:outline-none transition-all ${
              activeTab === 'ziyarat' ? 'text-amber-300 scale-105 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen size={18} />
            <span className="text-[9px]">الزيارات</span>
          </button>

          <button
            id="tab-button-android"
            onClick={() => setActiveTab('android')}
            className={`flex flex-col items-center gap-1 p-2 focus:outline-none transition-all ${
              activeTab === 'android' ? 'text-amber-300 scale-105 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Smartphone size={18} />
            <span className="text-[9px]">أندرويد</span>
          </button>

        </nav>

        {/* BOTTOM CONTINUOUS MUSIC PLAYER OVERLAY */}
        {activeAudio && (
          <AudioPlayer 
            item={activeAudio}
            onClose={() => setActiveAudio(null)}
            onDownload={handleDownloadItem}
          />
        )}

        {/* MODAL VIEW: ADD NEW CONTENT (لطميات / قصائد / محاضرات) */}
        {isAddModalOpen && (
          <AddContentModal 
            onClose={() => setIsAddModalOpen(false)}
            onAdd={handleAddAudioItem}
          />
        )}

      </div>
    </div>
  );
}
