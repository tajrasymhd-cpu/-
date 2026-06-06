/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  BookOpen, 
  ChevronLeft, 
  ChevronRight, 
  Volume2, 
  Sparkles, 
  Award, 
  Compass, 
  HelpCircle,
  Megaphone,
  CheckCircle,
  Check
} from 'lucide-react';
import { wuduSteps, prayerSteps, prayerRules } from '../data/shiaPrayerData';

export default function PrayerGuide() {
  const [activeTab, setActiveTab] = useState<'wudu' | 'prayer' | 'rules'>('wudu');
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [testScore, setTestScore] = useState<number | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  
  // Shia Prayer Quiz questions for interactive training!
  const qiuzQuestions = [
    {
      id: 1,
      q: "ما هو حكم التكتف (وضع يد على يد) أثناء قراءة الصلاة عند مذهب أهل البيت (ع)؟",
      options: ["مباح ومستحب", "مبطل ومحرم تشريعي إلا لضرورة", "واجب مكمل"],
      correct: "مبطل ومحرم تشريعي إلا لضرورة"
    },
    {
      id: 2,
      q: "أين يجب السجود في فقه الشيعة الإمامية؟",
      options: ["على كل منسوج وملبوس", "على الأرض أو ما أنبتت مما لا يؤكل ولا يلبس", "على السجاد الحريري فقط"],
      correct: "على الأرض أو ما أنبتت مما لا يؤكل ولا يلبس"
    },
    {
      id: 3,
      q: "متى يؤتى بالقنوت المستحب في الصلاة؟",
      options: ["في الركعة الأولى قبل الفاتحة", "في الركعة الثانية بعد قراءة السورة وقبل الركوع", "في الركعة الثالثة بعد الركوع"],
      correct: "في الركعة الثانية بعد قراءة السورة وقبل الركوع"
    }
  ];

  const handleSpeech = (textToSpeak: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      if (isSpeaking) {
        setIsSpeaking(false);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.85; // slower and reverent
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } else {
      alert("ميزة نطق الكلمات غير مدعومة في متصفحك الحالي.");
    }
  };

  const handleNextStep = (maxSteps: number) => {
    if (currentStepIndex < maxSteps - 1) {
      setCurrentStepIndex(curr => curr + 1);
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(curr => curr - 1);
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const handleQuizAnswer = (qId: number, option: string) => {
    setSelectedAnswers(prev => ({ ...prev, [qId]: option }));
  };

  const evaluateQuiz = () => {
    let score = 0;
    qiuzQuestions.forEach(q => {
      if (selectedAnswers[q.id] === q.correct) {
        score += 1;
      }
    });
    setTestScore(score);
  };

  const activeStepsList = activeTab === 'wudu' ? wuduSteps : prayerSteps;
  const currentStep = activeStepsList[currentStepIndex];

  return (
    <div id="prayer-guide-wrapper" className="space-y-6">
      
      {/* Selector Subtabs */}
      <div className="flex bg-[#07130B] p-1.5 rounded-xl border border-[#D4AF37]/20 gap-1.5">
        <button
          id="wudu-tab-trigger"
          onClick={() => { setActiveTab('wudu'); setCurrentStepIndex(0); }}
          className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'wudu' 
              ? 'bg-[#D4AF37]/20 text-yellow-100 border border-[#D4AF37]/40' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          ١. وضوء أهل البيت العامة
        </button>
        <button
          id="prayer-action-tab-trigger"
          onClick={() => { setActiveTab('prayer'); setCurrentStepIndex(0); }}
          className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'prayer' 
              ? 'bg-[#D4AF37]/20 text-yellow-100 border border-[#D4AF37]/40' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          ٢. خطوات الصلاة الجعفرية
        </button>
        <button
          id="rules-tab-trigger"
          onClick={() => { setActiveTab('rules'); setCurrentStepIndex(0); }}
          className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'rules' 
              ? 'bg-[#D4AF37]/20 text-yellow-100 border border-[#D4AF37]/40' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          ٣. الأحكام الخاصّة والاختبار
        </button>
      </div>

      {/* Tabs rendering */}
      {activeTab !== 'rules' ? (
        <div className="bg-[#091810]/50 rounded-xl border border-[#D4AF37]/15 p-5 relative overflow-hidden">
          {/* Spiritual watermark background */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.015] pointer-events-none text-[120px] font-bold text-center select-none font-serif">
            يا حسين
          </div>

          {/* Current Step header & paging info */}
          <div className="flex justify-between items-center border-b border-[#D4AF37]/10 pb-3 mb-4">
            <span className="text-xs bg-emerald-950 px-2.5 py-1 text-emerald-400 font-extrabold rounded-full border border-emerald-800/40">
              الخطوة {currentStepIndex + 1} من أصل {activeStepsList.length}
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-[#D4AF37] font-semibold">{activeTab === 'wudu' ? 'شرح مراحل الوضوء بالتنازل' : 'أركان وواجبات الصلاة'}</span>
              <Sparkles size={12} className="text-[#D4AF37] animate-pulse" />
            </div>
          </div>

          {/* Details presentation card */}
          <div className="space-y-4 text-right">
            <div>
              <h3 id="prayer-step-title" className="font-sans font-black text-amber-100 text-lg sm:text-xl line-clamp-1">
                {currentStep.title}
              </h3>
              <p id="prayer-step-action" className="text-slate-400 text-xs font-semibold mt-1">{currentStep.action}</p>
            </div>

            {/* Simulated visualization / visual instruction */}
            <div className="bg-[#050B07] border border-[#D4AF37]/20 p-5 rounded-lg text-center flex flex-col items-center justify-center space-y-3 relative">
              
              {/* Special diagram placeholder with spiritual designs */}
              <div className="w-16 h-16 rounded-full bg-emerald-950/70 border border-[#D4AF37]/40 text-[#D4AF37] flex items-center justify-center text-xl font-bold font-serif shadow-inner">
                {currentStepIndex + 1}
              </div>

              <div className="space-y-2 max-w-md">
                <p id="prayer-step-description" className="text-slate-100 text-sm leading-relaxed text-center font-sans">
                  {currentStep.description}
                </p>
                {currentStep.instruction && (
                  <p className="text-amber-500/90 text-xs text-center font-sans bg-amber-950/20 py-1.5 px-3 rounded-md border border-amber-900/30">
                    💡 <b>ملاحظة فقهية:</b> {currentStep.instruction}
                  </p>
                )}
              </div>

              {/* Recitation block (Dhikr) */}
              {currentStep.dhikr && (
                <div className="w-full bg-[#0E1E15]/90 border-t border-[#D4AF37]/15 p-4 mt-2 rounded bg-opacity-70">
                  <span className="text-[10px] text-slate-500 block mb-1 font-serif">الذِّكر أو الدُّعاء المَلحوظ:</span>
                  <p id="prayer-step-dhikr" className="text-amber-200 text-sm sm:text-base font-serif font-bold text-center tracking-wide leading-loose bg-black/30 p-2.5 rounded border border-[#D4AF37]/10">
                    {currentStep.dhikr}
                  </p>
                  
                  {/* Reciter assistance speaker button */}
                  <button
                    id="recite-audio-helper"
                    onClick={() => handleSpeech(currentStep.dhikr || '')}
                    className={`mt-2 flex items-center gap-1.5 mx-auto text-xs px-3 py-1 rounded-full transition-all text-emerald-400 font-sans ${
                      isSpeaking ? 'bg-red-950/50 text-red-400 border border-red-900/40' : 'bg-emerald-950 hover:bg-emerald-900 border border-[#D4AF37]/20'
                    }`}
                  >
                    <Volume2 size={13} className={isSpeaking ? 'animate-bounce' : ''} />
                    <span>{isSpeaking ? 'إيقاف التلاوة' : 'تلقين لفظي وصوتي'}</span>
                  </button>
                </div>
              )}
            </div>
            
            {/* Guide Paging controls */}
            <div className="flex justify-between items-center pt-2">
              <button
                id="next-step-button"
                onClick={() => handleNextStep(activeStepsList.length)}
                disabled={currentStepIndex === activeStepsList.length - 1}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold leading-none bg-[#D4AF37]/10 hover:bg-[#D4AF37]/25 text-[#D4AF37] border border-[#D4AF37]/35 rounded-lg disabled:opacity-40 disabled:hover:bg-[#D4AF37]/10 transition-all select-none"
              >
                <ChevronRight size={14} />
                <span>الخطوة التالية</span>
              </button>

              <button
                id="prev-step-button"
                onClick={handlePrevStep}
                disabled={currentStepIndex === 0}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold leading-none bg-zinc-900 hover:bg-zinc-800 text-slate-300 border border-zinc-700/80 rounded-lg disabled:opacity-40 transition-all select-none"
              >
                <span>السابق</span>
                <ChevronLeft size={14} />
              </button>
            </div>

          </div>

        </div>
      ) : (
        <div className="space-y-6">
          {/* Rules Section list */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {prayerRules.map((rule, idx) => (
              <div key={idx} className="bg-[#09160E] border border-emerald-900/40 p-4 rounded-xl text-right flex flex-col justify-between">
                <div>
                  <h4 className="font-sans font-bold text-amber-200 text-sm border-b border-[#D4AF37]/10 pb-1.5 flex items-center gap-2 justify-end">
                    <span>{rule.title}</span>
                    <Compass size={14} className="text-[#D4AF37]" />
                  </h4>
                  <p className="text-slate-300 text-xs leading-relaxed mt-2 font-sans">{rule.content}</p>
                </div>
                <div className="mt-2.5 flex justify-end">
                  <span className="text-[10px] bg-emerald-950 text-emerald-400 font-mono px-2 py-0.5 rounded border border-emerald-900/40">جعفري مفصل</span>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Shia Prayer Quiz (تعليم الصلاة الشيعية بالتفاعلية) */}
          <div className="bg-emerald-950/20 p-5 rounded-xl border border-[#D4AF37]/20 relative">
            <div className="flex items-center gap-2 justify-end border-b border-[#D4AF37]/15 pb-2 mb-4">
              <h4 className="font-sans font-extrabold text-[#D4AF37] text-sm">اختبر معلوماتك لشرائح وأحكام الصلاة والوضوء</h4>
              <Award size={16} className="text-[#D4AF37]" />
            </div>

            <div className="space-y-4 text-right font-sans">
              {qiuzQuestions.map((q) => (
                <div key={q.id} className="space-y-2 bg-[#050D08] p-3 rounded-lg border border-emerald-950">
                  <p className="text-xs font-bold text-slate-200">{q.id}. {q.q}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 transition-all">
                    {q.options.map((option) => {
                      const isSelected = selectedAnswers[q.id] === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => handleQuizAnswer(q.id, option)}
                          className={`text-[11px] px-3 py-2 rounded-lg text-right transition-all border ${
                            isSelected 
                              ? 'bg-[#D4AF37]/30 text-amber-200 border-[#D4AF37]' 
                              : 'bg-[#0A1A10] text-slate-400 border-zinc-800 hover:text-slate-200'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div className="flex items-center justify-between pt-2">
                {testScore !== null ? (
                  <div className="bg-emerald-950/60 border border-emerald-500/20 p-3 rounded-lg flex items-center gap-2">
                    <CheckCircle size={16} className="text-emerald-400" />
                    <span className="text-xs font-bold text-emerald-400">
                      نتيجة اختبارك: {testScore} من أصل {qiuzQuestions.length} صحيحة!
                    </span>
                  </div>
                ) : (
                  <div className="h-6" />
                )}

                <button
                  id="submit-quiz-button"
                  onClick={evaluateQuiz}
                  className="bg-gradient-to-r from-emerald-800 to-amber-700 hover:from-emerald-700 hover:to-amber-600 text-slate-100 px-5 py-2 rounded-lg text-xs font-bold shadow-md hover:scale-102 transition-all border border-[#D4AF37]/20"
                >
                  تحقق من إجاباتك
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
