'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  X,
  Sparkles,
  MessageCircle,
  Utensils,
  Droplets,
  Moon,
  Trophy,
  ExternalLink,
  CheckCircle2,
  BookOpen,
  Copy,
  Check,
  Loader2,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';

const STORAGE_KEY = 'lifesync_user_guide_seen_v1';

export default function UserGuideModal() {
  const { locale } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [linkCode, setLinkCode] = useState<string | null>(null);
  const [generatingCode, setGeneratingCode] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    try {
      const seen = localStorage.getItem(STORAGE_KEY);
      if (!seen) {
        const timer = setTimeout(() => setIsOpen(true), 600);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener('open-lifesync-guide', handleOpen);
    return () => window.removeEventListener('open-lifesync-guide', handleOpen);
  }, []);

  const handleClose = (markSeen: boolean = true) => {
    if (markSeen) {
      try {
        localStorage.setItem(STORAGE_KEY, 'true');
      } catch {
        // Ignore storage errors
      }
    }
    setIsOpen(false);
  };

  const handleConnectAndOpenBot = async () => {
    setGeneratingCode(true);
    let targetUrl = 'https://line.me/R/ti/p/@766iowmg';
    try {
      const res = await fetch('/api/line/link-token', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        if (data.token) {
          setLinkCode(data.token);
        }
        if (data.line_oa_url) {
          targetUrl = data.line_oa_url;
        }
      }
    } catch {
      // Fallback to direct LINE OA URL
    } finally {
      setGeneratingCode(false);
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleCopyCode = async () => {
    if (!linkCode) return;
    try {
      await navigator.clipboard.writeText(linkCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  if (!isOpen) return null;

  const isTh = locale === 'th';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/45 backdrop-blur-md animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-guide-title"
    >
      {/* Glassmorphism Card (No visible scrollbar) */}
      <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden rounded-[28px] sm:rounded-[32px] bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/60 dark:border-slate-700/60 shadow-[0_24px_64px_rgba(0,0,0,0.22)] p-5 sm:p-6 text-slate-800 dark:text-slate-100">
        {/* Ambient Glass Glows */}
        <div className="absolute -top-16 -right-16 w-44 h-44 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-44 h-44 bg-teal-400/20 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          type="button"
          onClick={() => handleClose(true)}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-100/80 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors cursor-pointer"
          aria-label={isTh ? 'ปิดคู่มือ' : 'Close guide'}
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="relative flex items-center gap-3 mb-4 pr-8">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md shrink-0">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold mb-0.5">
              <Sparkles className="h-3 w-3" />
              <span>{isTh ? 'คู่มือเริ่มต้นใช้งาน (3 นาที)' : 'Quick Start Guide (3 Min)'}</span>
            </div>
            <h2 id="user-guide-title" className="text-lg font-extrabold tracking-tight">
              {isTh ? 'ยินดีต้อนรับสู่ LifeSync! 🌱' : 'Welcome to LifeSync! 🌱'}
            </h2>
          </div>
        </div>

        {/* Steps */}
        <div className="relative space-y-2.5">
          {/* Step 1: 1-Click Generate Code & Open Bot Add Friend */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-50/90 to-teal-50/70 dark:from-emerald-950/50 dark:to-teal-950/40 border border-emerald-200/70 dark:border-emerald-800/50 backdrop-blur-sm space-y-2.5">
            <div className="flex items-start gap-2.5">
              <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                1
              </span>
              <div className="space-y-1">
                <h3 className="text-sm font-extrabold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                  <MessageCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{isTh ? 'แอดบอท & เชื่อมต่อ LINE OA (+20 แต้ม)' : 'Add Bot & Connect LINE OA (+20 pts)'}</span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isTh
                    ? 'กดปุ่มด้านล่างเพื่อรับรหัสเชื่อมต่อ 6 หลัก และเด้งไปหน้าแอดเพื่อนบอท (@766iowmg) ทันที จากนั้นส่งรหัสหรืออีเมลในแชต LINE ได้เลย'
                    : 'Tap below to generate your 6-digit link code and open the LINE bot (@766iowmg) Add Friend page, then send the code in chat.'}
                </p>
              </div>
            </div>

            <div className="pl-8 space-y-2">
              <button
                type="button"
                onClick={handleConnectAndOpenBot}
                disabled={generatingCode}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-[#06C755] hover:bg-[#05b34c] disabled:opacity-70 text-white text-xs font-extrabold shadow-xs transition-all active:scale-95 cursor-pointer"
              >
                {generatingCode ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ExternalLink className="h-3.5 w-3.5" />
                )}
                <span>
                  {isTh ? 'สร้างโค้ดเชื่อมต่อ & แอดบอททันที' : 'Generate Code & Add LINE Bot'}
                </span>
              </button>

              {linkCode && (
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/85 dark:bg-slate-800/85 border border-emerald-300 dark:border-emerald-700">
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                      {isTh ? 'รหัสเชื่อมต่อของคุณ (ส่งในแชต LINE):' : 'Your Link Code (send in LINE chat):'}
                    </span>
                    <span className="text-base font-black tracking-widest text-emerald-700 dark:text-emerald-300">
                      {linkCode}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 text-xs font-bold cursor-pointer hover:bg-emerald-200 dark:hover:bg-emerald-800 transition-colors"
                  >
                    {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedCode ? (isTh ? 'คัดลอกแล้ว' : 'Copied') : (isTh ? 'คัดลอก' : 'Copy')}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Step 2: Try 3-Pillar Tracking */}
          <div className="p-3.5 rounded-2xl bg-white/60 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 backdrop-blur-sm space-y-2">
            <div className="flex items-start gap-2.5">
              <span className="w-6 h-6 rounded-full bg-amber-500 text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                2
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {isTh ? 'ลองบันทึกสุขภาพ 3 มิติใน 5 วินาที' : 'Try 3-Pillar Tracking in 5 Seconds'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isTh ? 'แตะเลือกเมนูด้านล่างเพื่อทดลองบันทึกอย่างละ 1 ครั้ง:' : 'Tap any pillar below to try logging once:'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pl-8">
              <Link
                href="/nutrition"
                onClick={() => handleClose(true)}
                className="p-2 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50 border border-emerald-200/50 dark:border-emerald-800/40 text-center transition-all"
              >
                <Utensils className="h-4 w-4 text-emerald-600 dark:text-emerald-400 mx-auto mb-0.5" />
                <span className="text-[11px] font-bold block">{isTh ? 'สแกนอาหาร' : 'AI Meals'}</span>
              </Link>

              <Link
                href="/hydration"
                onClick={() => handleClose(true)}
                className="p-2 rounded-xl bg-cyan-50/80 dark:bg-cyan-950/40 hover:bg-cyan-100/80 dark:hover:bg-cyan-900/50 border border-cyan-200/50 dark:border-cyan-800/40 text-center transition-all"
              >
                <Droplets className="h-4 w-4 text-cyan-600 dark:text-cyan-400 mx-auto mb-0.5" />
                <span className="text-[11px] font-bold block">{isTh ? 'ดื่มน้ำ 1-Tap' : '1-Tap Water'}</span>
              </Link>

              <Link
                href="/sleep"
                onClick={() => handleClose(true)}
                className="p-2 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 hover:bg-indigo-100/80 dark:hover:bg-indigo-900/50 border border-indigo-200/50 dark:border-indigo-800/40 text-center transition-all"
              >
                <Moon className="h-4 w-4 text-indigo-600 dark:text-indigo-400 mx-auto mb-0.5" />
                <span className="text-[11px] font-bold block">{isTh ? 'การนอนหลับ' : 'Sleep Log'}</span>
              </Link>
            </div>
          </div>

          {/* Step 3: Coach Sunny, Quests & Elder Mode */}
          <div className="p-3.5 rounded-2xl bg-white/60 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 backdrop-blur-sm">
            <div className="flex items-start gap-2.5">
              <span className="w-6 h-6 rounded-full bg-indigo-500 text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                3
              </span>
              <div className="space-y-0.5">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Trophy className="h-4 w-4 text-amber-500" />
                  <span>{isTh ? 'คุยกับโค้ชซันนี่ & เก็บแต้มภารกิจ' : 'Chat with Sunny & Earn Quests'}</span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isTh
                    ? 'กดปุ่ม "ซันนี่ AI" มุมขวาล่างเพื่อปรึกษาสุขภาพ ดูอันดับในหน้า Quests หรือกดปุ่ม A+ เพื่อลองโหมดตัวหนังสือใหญ่ (+30%) ได้เลยครับ'
                    : 'Tap "Sunny AI" at bottom-right to chat, check Quests leaderboard, or tap A+ to test the +30% Elder Font mode.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Action */}
        <div className="relative mt-4">
          <button
            type="button"
            onClick={() => handleClose(true)}
            className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-extrabold shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{isTh ? 'เข้าใจแล้ว เริ่มใช้งานเลย!' : 'Got it, Let’s Start!'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
