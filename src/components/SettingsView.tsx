import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Globe,
  Languages,
  LogIn,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Target,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getCourseById } from '../data/coursesData';
import { LearnerProfile, NativeLang } from '../types/language';
import { sounds } from '../utils/sounds';

interface SettingsViewProps {
  profile: LearnerProfile;
  isGuest: boolean;
  onToggleMute: () => void;
  onToggleNativeLang: (lang: NativeLang) => void;
  onChangeDailyGoal: (xp: number) => void;
  onOpenCourseSwitcher: () => void;
  onGoogleSignIn: () => void;
  onSignOut: () => void;
  onResetProgress: () => void;
}

export function SettingsView({
  profile,
  isGuest,
  onToggleMute,
  onToggleNativeLang,
  onChangeDailyGoal,
  onOpenCourseSwitcher,
  onGoogleSignIn,
  onSignOut,
  onResetProgress,
}: SettingsViewProps) {
  const isBn = profile.nativeLang === 'bn';
  const course = getCourseById(profile.targetCourseId);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="flex-1 overflow-y-auto pb-28 lg:pb-10 px-4 pt-5 space-y-4">
      <div className="bg-white border-2 border-b-4 border-slate-200 rounded-3xl p-5">
        <h1 className={`text-xl font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
          {isBn ? 'অ্যাপ সেটিংস ও পছন্দ' : 'Learning Preferences'}
        </h1>
        <p className={`text-xs font-bold text-slate-500 mt-1 ${isBn ? 'font-bengali' : ''}`}>
          {isBn
            ? 'আপনার ভাষা, দৈনিক লক্ষ্য এবং অডিও অভিজ্ঞতা নিয়ন্ত্রণ করুন।'
            : 'Customize your instruction language, daily study target, audio feedback, and account sync.'}
        </p>
      </div>

      {/* Instruction Language & Target Track */}
      <div className="bg-white border-2 border-b-4 border-slate-200 rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#DDF4FF] text-[#1899D6] flex items-center justify-center shrink-0">
              <Languages className="w-5 h-5" />
            </div>
            <div>
              <div className={`text-sm font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
                {isBn ? 'শেখার মাধ্যম ভাষা' : 'Instruction Language'}
              </div>
              <div className="text-xs font-semibold text-slate-500">
                {isBn ? 'বাংলা / English' : 'English or বাংলা (Bengali)'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {(['en', 'bn'] as NativeLang[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => {
                  sounds.click();
                  onToggleNativeLang(lang);
                }}
                className={`px-3 py-2 rounded-xl border-2 text-xs font-extrabold cursor-pointer transition-colors ${
                  profile.nativeLang === lang
                    ? 'bg-[#1CB0F6] border-[#1899D6] text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {lang === 'en' ? 'English' : 'বাংলা'}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E9FCD9] text-[#46A302] flex items-center justify-center text-xl shrink-0">
              {course.flag}
            </div>
            <div>
              <div className={`text-sm font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
                {isBn ? 'বর্তমান কোর্স ট্র্যাক' : 'Active Language Track'}
              </div>
              <div className={`text-xs font-bold text-slate-500 ${isBn ? 'font-bengali' : ''}`}>
                {isBn ? course.titleBn : course.title} · {course.nativeScript}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sounds.click();
              onOpenCourseSwitcher();
            }}
            className="px-3.5 py-2 rounded-xl border-2 border-b-4 border-slate-200 bg-white hover:bg-slate-50 text-xs font-extrabold text-slate-800 flex items-center gap-1.5 active:border-b-0 active:translate-y-[2px] transition-all cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#58CC02]" />
            <span>{isBn ? 'পরিবর্তন' : 'Switch'}</span>
          </button>
        </div>
      </div>

      {/* Daily Study Goal & Tactile Audio */}
      <div className="bg-white border-2 border-b-4 border-slate-200 rounded-3xl p-5 space-y-4">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-5 h-5 text-[#FFC800]" />
            <span className={`text-sm font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
              {isBn ? 'দৈনিক Study XP লক্ষ্য' : 'Daily Study XP Target'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { xp: 20, label: isBn ? 'সহজ' : 'Casual' },
              { xp: 50, label: isBn ? 'নিয়মিত' : 'Regular' },
              { xp: 100, label: isBn ? 'গভীর' : 'Serious' },
            ].map((item) => {
              const active = profile.dailyGoal === item.xp;
              return (
                <button
                  key={item.xp}
                  type="button"
                  onClick={() => {
                    sounds.click();
                    onChangeDailyGoal(item.xp);
                  }}
                  className={`py-3 px-2 rounded-2xl border-2 border-b-4 text-center transition-all cursor-pointer active:border-b-0 active:translate-y-[2px] ${
                    active
                      ? 'bg-[#FFF5D6] border-[#FFC800] text-slate-900'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="text-sm font-black tabular-nums">{item.xp} XP</div>
                  <div className={`text-[11px] font-bold text-slate-500 ${isBn ? 'font-bengali' : ''}`}>
                    {item.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center shrink-0">
              {profile.muted ? (
                <VolumeX className="w-5 h-5 text-slate-400" />
              ) : (
                <Volume2 className="w-5 h-5 text-[#1CB0F6]" />
              )}
            </div>
            <div>
              <div className={`text-sm font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
                {isBn ? 'সিন্থেসাইজড সাউন্ড ইফেক্ট' : 'Tactile Audio FX'}
              </div>
              <div className="text-xs font-semibold text-slate-500">
                {profile.muted
                  ? isBn
                    ? 'সাউন্ড বন্ধ আছে'
                    : 'Muted'
                  : isBn
                  ? 'ক্লিক, পপ এবং লেভেল-আপ সাউন্ড চালু'
                  : 'Clicks, pops & level-up chimes enabled'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            className={`px-4 py-2 rounded-xl border-2 border-b-4 text-xs font-extrabold cursor-pointer active:border-b-0 active:translate-y-[2px] transition-all ${
              profile.muted
                ? 'bg-slate-100 border-slate-300 text-slate-600'
                : 'bg-[#58CC02] border-[#46A302] text-white'
            }`}
          >
            {profile.muted ? 'OFF' : 'ON'}
          </button>
        </div>
      </div>

      {/* Cloud Sync & Local Reset */}
      <div className="bg-white border-2 border-b-4 border-slate-200 rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-[#46A302] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className={`text-sm font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
                {isBn ? 'ক্লাউড সিঙ্ক ও অ্যাকাউন্ট' : 'Cloud Account Sync'}
              </div>
              <div className="text-xs font-semibold text-slate-500">
                {isGuest
                  ? isBn
                    ? 'বর্তমানে গেস্ট মোডে আছেন'
                    : 'Guest mode — sign in to sync across devices'
                  : profile.displayName}
              </div>
            </div>
          </div>

          {isGuest ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                sounds.pop();
                onGoogleSignIn();
              }}
              className="px-4 py-2 rounded-xl border-b-4 bg-[#1CB0F6] hover:bg-[#1899D6] border-[#1899D6] text-white text-xs font-extrabold flex items-center gap-1.5 active:border-b-0 active:translate-y-[2px] transition-all cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{isBn ? 'সাইন ইন' : 'Sign In'}</span>
            </motion.button>
          ) : (
            <button
              type="button"
              onClick={() => {
                sounds.click();
                onSignOut();
              }}
              className="px-4 py-2 rounded-xl border-2 border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isBn ? 'সাইন আউট' : 'Sign Out'}</span>
            </button>
          )}
        </div>

        <div className="pt-4 border-t border-slate-100">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => {
                sounds.click();
                setConfirmReset(true);
              }}
              className="w-full py-2.5 px-4 rounded-xl border-2 border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 text-slate-600 hover:text-red-600 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isBn ? 'লোকাল অগ্রগতি রিসেট করুন' : 'Reset Local Study Progress'}</span>
            </button>
          ) : (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-between gap-3">
              <span className="text-xs font-bold text-red-800">
                {isBn ? 'সকল লোকাল XP ও পাঠ মুছবেন?' : 'Clear local XP & lessons?'}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  {isBn ? 'না' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetProgress();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#FF4B4B] text-white text-xs font-extrabold cursor-pointer"
                >
                  {isBn ? 'রিসেট' : 'Confirm'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
