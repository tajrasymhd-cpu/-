/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  X, 
  PlusCircle, 
  BookOpen, 
  MessageSquare, 
  Clock, 
  Music, 
  User, 
  Sparkles,
  Check
} from 'lucide-react';
import { AudioItem } from '../types';

interface AddContentModalProps {
  onClose: () => void;
  onAdd: (newItem: Omit<AudioItem, 'id' | 'downloadsCount'>) => void;
}

export default function AddContentModal({ onClose, onAdd }: AddContentModalProps) {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [type, setType] = useState<'latmiya' | 'poem' | 'lecture'>('latmiya');
  const [text, setText] = useState('');
  const [duration, setDuration] = useState('06:30');
  const [audioUrl, setAudioUrl] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('يرجى كتابة عنوان المادة');
      return;
    }
    if (!artist.trim()) {
      setError('يرجى كتابة اسم الرادود أو الخطيب');
      return;
    }
    if (!text.trim()) {
      setError('يرجى ملء كلمات النص أو تلخيص المحاضرة');
      return;
    }

    // Prepare a simulated working audio URL if empty to let them play with ease
    const effectiveAudioUrl = audioUrl.trim() || "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3";

    onAdd({
      title: title.trim(),
      artist: artist.trim(),
      type,
      text: text.trim(),
      duration: duration.trim() || "05:00",
      audioUrl: effectiveAudioUrl,
      isUserAdded: true
    });

    setSuccess(true);
    setError('');
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  const autofillTemplate = (category: 'latmiya' | 'lecture') => {
    if (category === 'latmiya') {
      setTitle('قصيدة في حب علي عليه السلام');
      setArtist('الملا علي الوائلي');
      setType('latmiya');
      setDuration('05:40');
      setText(`يا قسيم النار والجنة وصي المصطفى
نور عرسك شق غسق الليل واكتفى
أنت مولى الحق والميزان جفن المصحفا
إن غابت الدنيـا جثونا في رباك حبا ودفا`);
    } else {
      setTitle('دروس العقيدة والجهاد في كربلاء');
      setArtist('الشيخ محمد الأسدي');
      setType('lecture');
      setDuration('12:15');
      setText(`محاضرة تتكامل في غرس القيم الأخلاقية لجيل الشباب:
١. فهم شجاعة القاسم بن الحسن عليه السلام.
٢. التربية العقائدية داخل البيوت وحب الخدمة الحسينية.
٣. دور الأخلاق الرفيعة في حوار الآخرين والدفاع عن مبادئ الحق.`);
    }
  };

  return (
    <div id="add-content-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0A1710] border border-[#D4AF37]/45 rounded-xl w-full max-w-lg overflow-hidden shadow-2xl transition-all scale-100 flex flex-col max-h-[90vh]">
        
        {/* Banner with Title */}
        <div className="bg-gradient-to-r from-emerald-950 to-[#0A1D12] px-5 py-4 border-b border-[#D4AF37]/20 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <PlusCircle size={20} className="text-[#D4AF37] animate-pulse" />
            <h3 className="font-sans font-bold text-amber-100 text-lg">إضافة محتوى حسيني جديد</h3>
          </div>
          <button 
            id="close-modal-x"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white hover:bg-emerald-900/40 rounded-full transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 flex-1 text-right">
          
          {/* Quick template autocomp */}
          <div className="bg-emerald-950/30 p-2.5 rounded-lg border border-[#D4AF37]/10 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span className="text-xs text-slate-400 font-sans">⚡ تعبئة نموذج سريع كمثال:</span>
            <div className="flex gap-2">
              <button 
                type="button" 
                onClick={() => autofillTemplate('latmiya')}
                className="text-[11px] bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 text-[#D4AF37] px-2 py-1 rounded border border-[#D4AF37]/20"
              >
                لطمية/قصيدة
              </button>
              <button 
                type="button" 
                onClick={() => autofillTemplate('lecture')}
                className="text-[11px] bg-emerald-900/30 hover:bg-emerald-900/50 text-emerald-400 px-2 py-1 rounded border border-emerald-800/30"
              >
                محاضرة دينية
              </button>
            </div>
          </div>

          {success ? (
            <div className="flex flex-col items-center justify-center py-8 text-center bg-emerald-950/20 rounded-lg border border-emerald-500/30 space-y-2 animate-bounce">
              <span className="p-3 bg-emerald-500/20 rounded-full text-emerald-400">
                <Check size={28} />
              </span>
              <h4 className="font-sans font-bold text-emerald-400 text-base">تمت الإضافة بنجاح!</h4>
              <p className="text-xs text-slate-400 font-sans">تم الحفظ في مخزنك المحلي وسينعكس فوراً في القائمة.</p>
            </div>
          ) : (
            <>
              {error && (
                <div className="text-xs bg-red-950/40 text-red-400 border border-red-900/35 p-2.5 rounded-md">
                  ⚠️ {error}
                </div>
              )}

              {/* Title input */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-amber-200">العنوان المستبسل / عنوان الدرس <span className="text-red-500">*</span></label>
                <div className="relative">
                  <input
                    id="new-item-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="مثال: يـا عباس جفن طفولتي"
                    className="w-full bg-[#050D09] border border-[#D4AF37]/20 focus:border-[#D4AF37] rounded-md px-3 py-2 text-xs text-slate-300 placeholder:text-slate-600 outline-none text-right font-sans"
                  />
                  <BookOpen size={14} className="absolute left-3 top-3 text-slate-600" />
                </div>
              </div>

              {/* Artist input */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-amber-200">الرادود الحسيني / الخطيب الديني <span className="text-red-500">*</span></label>
                <div className="relative">
                  <input
                    id="new-item-artist"
                    type="text"
                    required
                    value={artist}
                    onChange={(e) => setArtist(e.target.value)}
                    placeholder="مثال: الحاج باسم الكربلائي"
                    className="w-full bg-[#050D09] border border-[#D4AF37]/20 focus:border-[#D4AF37] rounded-md px-3 py-2 text-xs text-slate-300 placeholder:text-slate-600 outline-none text-right font-sans"
                  />
                  <User size={14} className="absolute left-3 top-3 text-slate-600" />
                </div>
              </div>

              {/* Grid block for category & duration */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-amber-200">النوع والتصنيف</label>
                  <select
                    id="new-item-type"
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full bg-[#050D09] border border-[#D4AF37]/20 focus:border-[#D4AF37] rounded-md px-2 py-2 text-xs text-slate-300 outline-none text-right font-sans"
                  >
                    <option value="latmiya">لطمية حماسية</option>
                    <option value="poem">قصيدة منبرية / عزاء</option>
                    <option value="lecture">محاضرة إسلامية</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-amber-200">المدة التقريبية</label>
                  <div className="relative">
                    <input
                      id="new-item-duration"
                      type="text"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      placeholder="06:30"
                      className="w-full bg-[#050D09] border border-[#D4AF37]/20 focus:border-[#D4AF37] rounded-md px-3 py-2 text-xs text-slate-300 placeholder:text-slate-600 outline-none text-center font-mono"
                    />
                    <Clock size={14} className="absolute left-3 top-3 text-slate-600" />
                  </div>
                </div>
              </div>

              {/* Optional audio link */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-amber-200">رابط الصوت / MP3 (اختياري)</label>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-none">سنزوده بملف صوت وقراءة مدمجة تلقائياً إذا تركته خالياً.</p>
                <div className="relative">
                  <input
                    id="new-item-audio-url"
                    type="url"
                    value={audioUrl}
                    onChange={(e) => setAudioUrl(e.target.value)}
                    placeholder="https://example.com/audio.mp3"
                    className="w-full bg-[#050D09] border border-[#D4AF37]/20 focus:border-[#D4AF37] rounded-md px-3 py-2 text-xs text-slate-300 placeholder:text-slate-600 outline-none text-left font-mono"
                  />
                  <Music size={14} className="absolute left-3 top-3 text-slate-600" />
                </div>
              </div>

              {/* Lyrics / Text */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-amber-200">الكلمات أو الملخص الشامل للمادة <span className="text-red-500">*</span></label>
                <textarea
                  id="new-item-text"
                  required
                  rows={4}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="اكتب هنا كلمات القصيدة أو ملخص للمحاضرة ومحاورها لغرض القراءة وحفظ الوعظ..."
                  className="w-full bg-[#050D09] border border-[#D4AF37]/20 focus:border-[#D4AF37] rounded-md px-3 py-2 text-xs text-slate-300 placeholder:text-slate-600 outline-none text-right font-serif leading-relaxed"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <button
                  id="submit-new-item"
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-emerald-800 to-amber-700 hover:from-emerald-700 hover:to-amber-600 text-slate-100 py-2.5 rounded-lg text-xs font-bold font-sans shadow-lg hover:scale-[1.01] active:scale-95 transition-all outline-none border border-[#D4AF37]/20 flex items-center justify-center gap-1.5"
                >
                  <Sparkles size={14} />
                  <span>تخزين المادة في الحقيبة</span>
                </button>
                <button
                  id="cancel-modal"
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-slate-300 font-medium font-sans rounded-lg text-xs border border-zinc-700 transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </>
          )}

        </form>

        <div className="bg-[#050D09] px-5 py-3 border-t border-[#D4AF37]/10 flex items-center gap-2 text-[10px] text-slate-500 font-sans justify-center">
          <span>🔒 يتم حفظ البيانات في متصفحك بشكل آمن وخاص ومستمر بين الزيارات.</span>
        </div>

      </div>
    </div>
  );
}
