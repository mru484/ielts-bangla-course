"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft, ArrowRight, Award, BarChart3, BookOpen, Check, ChevronRight,
  Clock3, GraduationCap, Headphones, RotateCcw, Sparkles, Volume2, X,
} from "lucide-react";
import lessonData from "../lessons.json";

type Lesson = (typeof lessonData)[number];
type Level = "all" | "basic" | "intermediate" | "advanced";
type Tab = "lesson" | "examples" | "quiz" | "practice";
const STORAGE_KEY = "ielts_bn_course_v1";

const levelMeta = {
  basic: { label: "বেসিক", dot: "bg-emerald-500", badge: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  intermediate: { label: "ইন্টারমিডিয়েট", dot: "bg-amber-500", badge: "bg-amber-50 text-amber-700 ring-amber-200" },
  advanced: { label: "অ্যাডভান্সড", dot: "bg-violet-500", badge: "bg-violet-50 text-violet-700 ring-violet-200" },
};

function bn(value: number) {
  return String(value).replace(/\d/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)]);
}

export default function Home() {
  const lessons = lessonData as Lesson[];
  const [completed, setCompleted] = useState<number[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, Record<number, number>>>({});
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [filter, setFilter] = useState<Level>("all");
  const [activeLesson, setActiveLesson] = useState<number | null>(null);
  const [tab, setTab] = useState<Tab>("lesson");
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [scores, setScores] = useState({ listening: 6.5, reading: 6, writing: 6, speaking: 6.5 });
  const [toast, setToast] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setCompleted(Array.isArray(parsed.completed) ? parsed.completed : []);
        setQuizAnswers(parsed.quizAnswers ?? {});
        setNotes(parsed.notes ?? {});
      }
    } catch {}
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ completed, quizAnswers, notes }));
  }, [completed, quizAnswers, notes, mounted]);

  const selectedLesson = activeLesson ? lessons.find((lesson) => lesson.id === activeLesson) : null;
  const progress = Math.round((completed.length / lessons.length) * 100);
  const nextLesson = lessons.find((lesson) => !completed.includes(lesson.id)) ?? lessons[0];
  const visibleLessons = useMemo(
    () => (filter === "all" ? lessons : lessons.filter((lesson) => lesson.level === filter)),
    [filter, lessons],
  );

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  }
  function openLesson(id: number, nextTab: Tab = "lesson") {
    setActiveLesson(id);
    setTab(nextTab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function goHome() { setActiveLesson(null); }
  function toggleComplete(id: number) {
    setCompleted((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }
  function resetProgress() {
    setCompleted([]); setQuizAnswers({}); setNotes({});
    showToast("অগ্রগতি রিসেট করা হয়েছে");
  }
  function speak(text: string) {
    if (!("speechSynthesis" in window)) { showToast("এই ব্রাউজারে উচ্চারণ সুবিধা নেই"); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-GB"; utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  }

  const average = (scores.listening + scores.reading + scores.writing + scores.speaking) / 4;
  const overallBand = (Math.round(average * 2) / 2).toFixed(1);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-8">
          <button onClick={goHome} className="flex items-center gap-3 text-left">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-indigo-600 text-sm font-black text-white shadow-[0_8px_24px_rgba(79,70,229,.24)]">IE</div>
            <div><div className="text-[15px] font-bold leading-tight text-slate-950">IELTS বাংলা</div><div className="mt-0.5 hidden text-xs text-slate-500 sm:block">শূন্য থেকে ব্যান্ড ৭+</div></div>
          </button>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:flex">
              <span className="text-slate-500">অগ্রগতি</span><strong className="text-indigo-700">{bn(completed.length)} / {bn(lessons.length)}</strong>
            </div>
            <button onClick={() => setCalculatorOpen(true)} className="flex h-10 items-center gap-2 rounded-xl bg-slate-900 px-3.5 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700">
              <BarChart3 size={16} /><span className="hidden sm:inline">ব্যান্ড ক্যালকুলেটর</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-7 lg:px-8 lg:py-10">
        <AnimatePresence mode="wait">
          {!selectedLesson ? (
            <motion.section key="home" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-7">
              <div className="relative overflow-hidden rounded-[28px] bg-[#171A3A] px-6 py-8 text-white shadow-[0_24px_60px_rgba(23,26,58,.16)] sm:px-9 sm:py-10">
                <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-indigo-500/30 blur-3xl" />
                <div className="relative max-w-3xl">
                  <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/8 px-3 py-1.5 text-xs font-semibold text-indigo-100">
                    <Sparkles size={14} className="text-amber-300" />১৮টি পূর্ণাঙ্গ শেখার ক্লাস
                  </div>
                  <h1 className="max-w-2xl text-3xl font-black leading-[1.18] tracking-tight sm:text-5xl">
                    IELTS, শিখুন নিজের<span className="block text-indigo-300">গতি ও আত্মবিশ্বাসে।</span>
                  </h1>
                  <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">প্রথম থেকে অ্যাডভান্সড—চারটি মডিউল, সহজ বাংলা ব্যাখ্যা, উচ্চারণ অনুশীলন এবং ব্যক্তিগত নোট একটি জায়গায়।</p>
                </div>
                <div className="relative mt-8 grid gap-4 rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur sm:grid-cols-[1fr_auto] sm:items-center">
                  <div>
                    <div className="mb-2 flex items-center justify-between text-xs"><span className="font-medium text-slate-300">কোর্স অগ্রগতি</span><span className="font-bold text-white">{bn(progress)}% • {bn(completed.length)}/{bn(lessons.length)} ক্লাস</span></div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-cyan-300" animate={{ width: `${progress}%` }} transition={{ duration: 0.6 }} /></div>
                  </div>
                  <button onClick={() => openLesson(nextLesson.id)} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-indigo-700 shadow-lg transition hover:-translate-y-0.5">
                    {completed.length === 0 ? "ক্লাস ১ শুরু করুন" : `ক্লাস ${bn(nextLesson.id)} চালিয়ে যান`}<ArrowRight size={17} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { icon: BookOpen, value: "১৮", label: "পূর্ণাঙ্গ ক্লাস", color: "text-indigo-600 bg-indigo-50" },
                  { icon: Headphones, value: "৪", label: "পরীক্ষার মডিউল", color: "text-sky-600 bg-sky-50" },
                  { icon: GraduationCap, value: "৭+", label: "ব্যান্ড লক্ষ্যমাত্রা", color: "text-violet-600 bg-violet-50" },
                  { icon: Award, value: "সব", label: "ফ্রি অনুশীলন", color: "text-emerald-600 bg-emerald-50" },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_8px_30px_rgba(15,23,42,.04)]">
                    <div className={`mb-3 grid h-9 w-9 place-items-center rounded-xl ${item.color}`}><item.icon size={18} /></div>
                    <div className="text-xl font-black text-slate-950">{item.value}</div><div className="mt-1 text-xs text-slate-500">{item.label}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {([["all","সব ক্লাস"],["basic","বেসিক"],["intermediate","ইন্টারমিডিয়েট"],["advanced","অ্যাডভান্সড"]] as [Level,string][]).map(([key,label]) => (
                    <button key={key} onClick={() => setFilter(key)} className={`rounded-full px-4 py-2 text-xs font-bold transition ${filter === key ? "bg-slate-900 text-white shadow-md" : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-700"}`}>{label}</button>
                  ))}
                </div>
                <button onClick={resetProgress} className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-rose-600"><RotateCcw size={13} />অগ্রগতি রিসেট</button>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {visibleLessons.map((lesson, index) => {
                  const meta = levelMeta[lesson.level as keyof typeof levelMeta];
                  const isDone = completed.includes(lesson.id);
                  return (
                    <motion.button layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.025 }} key={lesson.id} onClick={() => openLesson(lesson.id)}
                      className={`group flex min-h-56 flex-col rounded-[22px] border bg-white p-5 text-left shadow-[0_10px_35px_rgba(15,23,42,.055)] transition hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(15,23,42,.10)] ${isDone ? "border-emerald-300" : "border-slate-200"}`}>
                      <div className="flex w-full items-center justify-between">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${meta.badge}`}><span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />{meta.label}</span>
                        {isDone ? <span className="grid h-7 w-7 place-items-center rounded-full bg-emerald-500 text-white"><Check size={14} /></span> : <span className="flex items-center gap-1 text-[11px] text-slate-400"><Clock3 size={12} />{lesson.duration}</span>}
                      </div>
                      <div className="mt-5 text-xs font-bold text-indigo-600">ক্লাস {bn(lesson.id)} • {lesson.module}</div>
                      <h2 className="mt-2 text-lg font-black leading-snug text-slate-950">{lesson.title}</h2>
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">{lesson.summary}</p>
                      <div className="mt-auto flex w-full items-center justify-between pt-5 text-xs font-bold text-slate-700"><span>{isDone ? "আবার রিভিশন করুন" : "ক্লাসটি শুরু করুন"}</span><span className="grid h-8 w-8 place-items-center rounded-full bg-slate-50 transition group-hover:bg-indigo-600 group-hover:text-white"><ChevronRight size={16} /></span></div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.section>
          ) : (
            <motion.section key={`lesson-${selectedLesson.id}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button onClick={goHome} className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-bold text-slate-700 hover:bg-slate-50"><ArrowLeft size={16} />সব ক্লাস</button>
                <button onClick={() => toggleComplete(selectedLesson.id)} className={`flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-bold transition ${completed.includes(selectedLesson.id) ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" : "bg-slate-900 text-white"}`}>
                  {completed.includes(selectedLesson.id) ? <><Check size={16} />সম্পন্ন হয়েছে</> : "ক্লাসটি সম্পন্ন করুন"}
                </button>
              </div>

              <div className="overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-[0_15px_45px_rgba(15,23,42,.06)]">
                <div className="border-b border-slate-100 px-5 py-6 sm:px-7">
                  <div className="mb-3 flex flex-wrap gap-2">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700">ক্লাস {bn(selectedLesson.id)}</span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">{selectedLesson.module}</span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">{selectedLesson.duration}</span>
                  </div>
                  <h1 className="text-2xl font-black leading-tight text-slate-950 sm:text-3xl">{selectedLesson.title}</h1>
                  <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-500">{selectedLesson.summary}</p>
                  <div className="mt-6 flex gap-2 overflow-x-auto border-b border-slate-100 pb-3">
                    {([["lesson","পাঠ"],["examples","উদাহরণ"],["quiz","কুইজ"],["practice","নোটবুক"]] as [Tab,string][]).map(([key,label]) => (
                      <button key={key} onClick={() => setTab(key)} className={`shrink-0 rounded-xl px-4 py-2 text-sm font-bold transition ${tab === key ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{label}</button>
                    ))}
                  </div>
                </div>
                <div className="p-5 sm:p-7">
                  {tab === "lesson" && <div className="space-y-3.5">{selectedLesson.points.map((point,index) => (
                    <div key={point.heading} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                      <h3 className="flex items-center gap-3 font-black text-slate-900"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-indigo-100 text-xs text-indigo-700">{bn(index+1)}</span>{point.heading}</h3>
                      <p className="mt-2 pl-10 text-sm leading-7 text-slate-600 sm:text-base">{point.text}</p>
                    </div>
                  ))}</div>}

                  {tab === "examples" && <div className="space-y-3">{selectedLesson.examples.map((example) => (
                    <div key={example.en} className="flex flex-col gap-3 rounded-2xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div><p className="en text-base font-bold text-slate-900">{example.en}</p><p className="mt-1 text-sm text-slate-500">{example.bn}</p></div>
                      <button onClick={() => speak(example.en)} className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-50 px-4 text-xs font-bold text-indigo-700 hover:bg-indigo-100"><Volume2 size={16} />শুনুন</button>
                    </div>
                  ))}</div>}

                  {tab === "quiz" && <Quiz lesson={selectedLesson} answers={quizAnswers[selectedLesson.id] ?? {}} onAnswer={(qi,oi) => setQuizAnswers((current) => ({...current,[selectedLesson.id]:{...(current[selectedLesson.id] ?? {}),[qi]:oi}}))} onReset={() => setQuizAnswers((current) => ({...current,[selectedLesson.id]:{}}))} />}

                  {tab === "practice" && <div className="space-y-4">
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5"><div className="text-xs font-black uppercase tracking-wider text-amber-700">আজকের অনুশীলন</div><p className="mt-2 text-sm leading-7 text-slate-800 sm:text-base">{selectedLesson.task}</p></div>
                    <label className="block text-sm font-black text-slate-800">আপনার ব্যক্তিগত নোটবুক</label>
                    <textarea value={notes[selectedLesson.id] ?? ""} onChange={(event) => setNotes((current) => ({...current,[selectedLesson.id]:event.target.value}))} rows={7} placeholder="এখানে উত্তর বা গুরুত্বপূর্ণ কথা লিখুন..." className="w-full resize-y rounded-2xl border border-slate-300 px-4 py-3 text-sm leading-7 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" />
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>লিখলেই অটো-সেভ হবে</span>
                      <button onClick={() => { toggleComplete(selectedLesson.id); if (selectedLesson.id < lessons.length) openLesson(selectedLesson.id+1); else goHome(); }} className="flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-4 font-bold text-white hover:bg-emerald-700">সম্পন্ন করে এগিয়ে যান<ArrowRight size={16} /></button>
                    </div>
                  </div>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button disabled={selectedLesson.id===1} onClick={() => openLesson(selectedLesson.id-1)} className="flex h-14 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 disabled:opacity-40"><ArrowLeft size={16} />আগের ক্লাস</button>
                <button disabled={selectedLesson.id===lessons.length} onClick={() => openLesson(selectedLesson.id+1)} className="flex h-14 items-center justify-end gap-2 rounded-2xl bg-indigo-600 px-4 text-sm font-bold text-white disabled:opacity-40">পরের ক্লাস<ArrowRight size={16} /></button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-10 border-t border-slate-200 bg-white"><div className="mx-auto max-w-7xl px-5 py-5 text-center text-xs text-slate-400 lg:px-8">নিয়মিত অনুশীলনই সাফল্যের চাবিকাঠি • অগ্রগতি এই ডিভাইসে সংরক্ষিত থাকে</div></footer>

      <AnimatePresence>{calculatorOpen && (
        <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={(event)=>event.target===event.currentTarget&&setCalculatorOpen(false)} className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm">
          <motion.div initial={{scale:.96,y:12}} animate={{scale:1,y:0}} exit={{scale:.96,y:12}} className="w-full max-w-md rounded-[24px] border border-white/50 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between"><div><h2 className="text-lg font-black text-slate-950">ব্যান্ড স্কোর ক্যালকুলেটর</h2><p className="mt-1 text-xs text-slate-500">চারটি মডিউলের গড় হিসাব করুন</p></div><button onClick={()=>setCalculatorOpen(false)} className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-500"><X size={17}/></button></div>
            <div className="mt-6 space-y-5">{([["listening","Listening"],["reading","Reading"],["writing","Writing"],["speaking","Speaking"]] as const).map(([key,label]) => (
              <div key={key}><div className="mb-2 flex justify-between text-sm"><span className="font-bold text-slate-700">{label}</span><strong className="en text-indigo-700">{scores[key].toFixed(1)}</strong></div><input type="range" min="1" max="9" step="0.5" value={scores[key]} onChange={(event)=>setScores((current)=>({...current,[key]:Number(event.target.value)}))} className="band-range w-full"/></div>
            ))}</div>
            <div className="mt-6 rounded-2xl bg-indigo-50 p-5 text-center ring-1 ring-indigo-100"><div className="text-[11px] font-bold uppercase tracking-widest text-indigo-500">আপনার সামগ্রিক ব্যান্ড</div><div className="en mt-1 text-5xl font-black text-indigo-800">{overallBand}</div></div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>

      <AnimatePresence>{toast && <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:12}} className="fixed bottom-5 right-5 z-[60] rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white shadow-xl">{toast}</motion.div>}</AnimatePresence>
    </div>
  );
}

function Quiz({lesson,answers,onAnswer,onReset}:{lesson:Lesson;answers:Record<number,number>;onAnswer:(qi:number,oi:number)=>void;onReset:()=>void}) {
  const correct=lesson.quiz.filter((question,index)=>answers[index]===question.answer).length;
  return <div className="space-y-4">
    <div className="flex items-center justify-between rounded-2xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm"><span className="font-bold text-indigo-800">স্কোর: {bn(correct)} / {bn(lesson.quiz.length)}</span><button onClick={onReset} className="text-xs font-bold text-indigo-600 underline underline-offset-2">কুইজ আবার দিন</button></div>
    {lesson.quiz.map((question,qi)=>{
      const picked=answers[qi]; const answered=picked!==undefined;
      return <div key={question.q} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
        <p className="font-black text-slate-900">{bn(qi+1)}. {question.q}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">{question.options.map((option,oi)=>{
          let style="border-slate-200 bg-white text-slate-700 hover:border-indigo-300";
          if(answered&&oi===question.answer) style="border-emerald-300 bg-emerald-50 text-emerald-800";
          else if(answered&&oi===picked) style="border-rose-300 bg-rose-50 text-rose-800";
          else if(answered) style="border-slate-200 bg-white text-slate-400";
          return <button key={option} onClick={()=>onAnswer(qi,oi)} className={`rounded-xl border px-3.5 py-3 text-left text-sm transition ${style}`}>{option}</button>;
        })}</div>
        {answered&&<div className={`mt-3 rounded-xl px-3 py-2.5 text-sm ${picked===question.answer?"bg-emerald-50 text-emerald-800":"bg-amber-50 text-amber-800"}`}><strong>{picked===question.answer?"সঠিক উত্তর!":"আরেকটু দেখুন:"}</strong> {question.explain}</div>}
      </div>;
    })}
  </div>;
}
