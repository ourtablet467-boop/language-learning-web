import { FormEvent, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Loader2,
  ScanSearch,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { getCourseById } from '../data/coursesData';
import {
  getGrammarDecksForCourse,
  GrammarRole,
  GrammarToken,
} from '../data/storiesAndGrammarData';
import { LearnerProfile } from '../types/language';
import { sounds } from '../utils/sounds';
import { speak } from '../utils/speech';

interface GrammarXRayViewProps {
  profile: LearnerProfile;
}

const ROLE_STYLES: Record<
  GrammarRole,
  { label: string; labelBn: string; bg: string; border: string; text: string }
> = {
  subject: {
    label: 'Subject',
    labelBn: 'কর্তা',
    bg: 'bg-sky-50',
    border: 'border-sky-300',
    text: 'text-sky-800',
  },
  verb: {
    label: 'Verb',
    labelBn: 'ক্রিয়া',
    bg: 'bg-emerald-50',
    border: 'border-emerald-300',
    text: 'text-emerald-800',
  },
  object: {
    label: 'Object',
    labelBn: 'কর্ম',
    bg: 'bg-amber-50',
    border: 'border-amber-300',
    text: 'text-amber-800',
  },
  particle: {
    label: 'Particle',
    labelBn: 'অব্যয় / চিহ্ন',
    bg: 'bg-violet-50',
    border: 'border-violet-300',
    text: 'text-violet-800',
  },
  modifier: {
    label: 'Modifier',
    labelBn: 'বিশেষণ',
    bg: 'bg-orange-50',
    border: 'border-orange-300',
    text: 'text-orange-800',
  },
  polite: {
    label: 'Polite Marker',
    labelBn: 'ভদ্রতা',
    bg: 'bg-rose-50',
    border: 'border-rose-300',
    text: 'text-rose-800',
  },
};

interface CustomXRayResult {
  phrase: string;
  transliteration?: string;
  literalMeaning: string;
  naturalMeaning: string;
  usageTip: string;
  tokens: GrammarToken[];
}

export function GrammarXRayView({ profile }: GrammarXRayViewProps) {
  const isBn = profile.nativeLang === 'bn';
  const course = getCourseById(profile.targetCourseId);
  const decks = getGrammarDecksForCourse(profile.targetCourseId);

  const [selectedDeckIdx, setSelectedDeckIdx] = useState(0);
  const [selectedTokenIdx, setSelectedTokenIdx] = useState(0);
  const [customPhrase, setCustomPhrase] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [customResult, setCustomResult] = useState<CustomXRayResult | null>(null);

  const activeDeck = decks[selectedDeckIdx] || decks[0];
  const displayItem = customResult
    ? {
        title: isBn ? 'কাস্টম AI বিশ্লেষণ' : 'Live AI Grammar X-Ray',
        phrase: customResult.phrase,
        transliteration: customResult.transliteration,
        literalMeaning: customResult.literalMeaning,
        naturalMeaning: customResult.naturalMeaning,
        usageTip: customResult.usageTip,
        tokens: customResult.tokens,
      }
    : {
        title: isBn ? activeDeck.titleBn : activeDeck.title,
        phrase: activeDeck.phrase,
        transliteration: activeDeck.transliteration,
        literalMeaning: isBn
          ? activeDeck.literalMeaningBn
          : activeDeck.literalMeaning,
        naturalMeaning: isBn
          ? activeDeck.naturalMeaningBn
          : activeDeck.naturalMeaning,
        usageTip: isBn ? activeDeck.usageTipBn : activeDeck.usageTip,
        tokens: activeDeck.tokens,
      };

  const inspectedToken =
    displayItem.tokens[selectedTokenIdx] || displayItem.tokens[0];

  const handleAnalyzeCustom = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = customPhrase.trim();
    if (!trimmed || loadingAi) return;

    sounds.pop();
    setLoadingAi(true);
    setAiError(null);

    try {
      const resp = await fetch('/api/grammar-xray', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: profile.targetCourseId,
          phrase: trimmed,
          nativeLang: profile.nativeLang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Could not analyze phrase right now.');
      }
      setCustomResult({
        phrase: trimmed,
        transliteration: data.transliteration || undefined,
        literalMeaning: data.literalMeaning,
        naturalMeaning: data.naturalMeaning,
        usageTip: data.usageTip,
        tokens: Array.isArray(data.tokens) ? data.tokens : [],
      });
      setSelectedTokenIdx(0);
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : 'Unable to analyze phrase.'
      );
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto pb-28 lg:pb-10 px-4 pt-5 space-y-5">
      {/* Header Banner */}
      <div className="bg-white border-2 border-b-4 border-slate-200 rounded-3xl p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-extrabold text-[#1CB0F6] flex items-center gap-1.5">
              <ScanSearch className="w-4 h-4" />
              <span>
                {course.flag} {course.nativeScript} · Grammar X-Ray
              </span>
            </div>
            <h1 className={`text-xl font-black text-slate-900 mt-0.5 ${isBn ? 'font-bengali' : ''}`}>
              {isBn
                ? 'বাক্যের প্রতিটি শব্দের ব্যাকরণ দেখুন'
                : 'See Inside Every Sentence'}
            </h1>
          </div>
        </div>

        {/* Curated Deck Selector */}
        <div className="flex flex-wrap gap-2 mt-4">
          {decks.map((deck, idx) => {
            const active = !customResult && selectedDeckIdx === idx;
            return (
              <button
                key={deck.id}
                type="button"
                onClick={() => {
                  sounds.click();
                  setCustomResult(null);
                  setAiError(null);
                  setSelectedDeckIdx(idx);
                  setSelectedTokenIdx(0);
                }}
                className={`px-3.5 py-2 rounded-xl border-2 text-xs font-extrabold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#DDF4FF] border-[#1CB0F6] text-[#1899D6]'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                } ${isBn ? 'font-bengali' : ''}`}
              >
                {isBn ? deck.titleBn : deck.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive X-Ray Lens Card */}
      <div className="bg-white border-2 border-b-4 border-slate-200 rounded-3xl p-5">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className={`text-sm font-black text-slate-800 ${isBn ? 'font-bengali' : ''}`}>
            {displayItem.title}
          </h2>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => speak(displayItem.phrase, course.speechLocale, 'normal')}
              className="w-9 h-9 rounded-xl bg-[#DDF4FF] hover:bg-sky-200 text-[#1899D6] flex items-center justify-center cursor-pointer"
              aria-label="Listen to full sentence"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => speak(displayItem.phrase, course.speechLocale, 'slow')}
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-sm flex items-center justify-center cursor-pointer"
              aria-label="Listen slowly"
            >
              🐢
            </button>
          </div>
        </div>

        <p className="text-xl font-black text-slate-900 leading-snug">
          {displayItem.phrase}
        </p>
        {displayItem.transliteration && (
          <p className="text-xs font-bold text-[#1CB0F6] mt-1">
            {displayItem.transliteration}
          </p>
        )}

        {/* Color-Coded + Role-Labeled Interactive Tokens */}
        <div className="mt-4 flex flex-wrap gap-2.5">
          {displayItem.tokens.map((tok, idx) => {
            const roleKey: GrammarRole =
              tok.role in ROLE_STYLES ? tok.role : 'modifier';
            const style = ROLE_STYLES[roleKey];
            const isSelected = idx === selectedTokenIdx;

            return (
              <motion.button
                key={`${tok.text}-${idx}`}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  sounds.click();
                  setSelectedTokenIdx(idx);
                  speak(tok.text, course.speechLocale, 'normal');
                }}
                className={`px-3.5 py-2.5 rounded-2xl border-2 border-b-4 text-left transition-all cursor-pointer ${
                  style.bg
                } ${style.border} ${
                  isSelected ? 'ring-2 ring-slate-900 ring-offset-1 -translate-y-0.5' : ''
                }`}
              >
                <div className={`text-sm font-black ${style.text}`}>
                  {tok.text}
                </div>
                <div className="text-[10px] font-extrabold text-slate-600 mt-0.5">
                  {isBn ? style.labelBn : style.label}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Selected Token Inspector */}
        {inspectedToken && (
          <div className="mt-4 bg-slate-50 border-2 border-slate-200 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-base font-black text-slate-900">
                {inspectedToken.text}
                {inspectedToken.romanized ? ` (${inspectedToken.romanized})` : ''}
              </span>
              <span className="text-xs font-extrabold text-[#46A302]">
                {isBn && inspectedToken.glossBn
                  ? inspectedToken.glossBn
                  : inspectedToken.gloss}
              </span>
            </div>
            <p className={`text-xs font-bold text-slate-600 leading-relaxed ${isBn ? 'font-bengali' : ''}`}>
              {isBn && inspectedToken.ruleBn
                ? inspectedToken.ruleBn
                : inspectedToken.rule}
            </p>
          </div>
        )}

        {/* Literal vs Natural Meaning + Usage Tip */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="bg-white border border-slate-200 rounded-2xl p-3">
            <div className="text-[11px] font-extrabold text-slate-400">
              {isBn ? 'আক্ষরিক কাঠামো' : 'Literal Structure'}
            </div>
            <p className={`text-xs font-bold text-slate-700 mt-1 ${isBn ? 'font-bengali' : ''}`}>
              {displayItem.literalMeaning}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-3">
            <div className="text-[11px] font-extrabold text-slate-400">
              {isBn ? 'স্বাভাবিক অর্থ' : 'Natural Meaning'}
            </div>
            <p className={`text-xs font-bold text-slate-900 mt-1 ${isBn ? 'font-bengali' : ''}`}>
              {displayItem.naturalMeaning}
            </p>
          </div>
        </div>

        <div className="mt-3 p-3.5 rounded-2xl bg-[#E9FCD9] border border-[#58CC02]/40">
          <div className="text-xs font-black text-[#46A302] mb-0.5">
            {isBn ? 'মূল ব্যাকরণ সূত্র' : 'Grammar Rule Takeaway'}
          </div>
          <p className={`text-xs font-bold text-slate-800 ${isBn ? 'font-bengali' : ''}`}>
            {displayItem.usageTip}
          </p>
        </div>
      </div>

      {/* Live AI Grammar X-Ray Input */}
      <form
        onSubmit={handleAnalyzeCustom}
        className="bg-white border-2 border-b-4 border-slate-200 rounded-3xl p-5"
      >
        <div className="flex items-center gap-1.5 text-xs font-black text-[#1CB0F6] mb-1">
          <Sparkles className="w-4 h-4" />
          <span>{isBn ? 'AI দিয়ে যেকোনো বাক্য বিশ্লেষণ' : 'Analyze Any Custom Phrase'}</span>
        </div>
        <p className={`text-xs font-bold text-slate-500 mb-3 ${isBn ? 'font-bengali' : ''}`}>
          {isBn
            ? `${course.nativeScript} ভাষার যেকোনো বাক্য লিখুন এবং প্রতিটি শব্দের ব্যাকরণ দেখুন।`
            : `Enter any ${course.nativeScript} sentence to break down its grammar roles live.`}
        </p>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={customPhrase}
            onChange={(e) => setCustomPhrase(e.target.value)}
            maxLength={200}
            placeholder={
              isBn
                ? `${course.nativeScript} বাক্য লিখুন...`
                : `Type a ${course.nativeScript} phrase...`
            }
            className="flex-1 min-h-[44px] px-4 rounded-2xl border-2 border-slate-200 bg-slate-50 focus:bg-white focus:border-[#1CB0F6] focus:outline-none text-sm font-bold text-slate-900"
          />
          <motion.button
            type="submit"
            disabled={loadingAi || !customPhrase.trim()}
            whileTap={{ scale: 0.97 }}
            className="min-h-[44px] px-5 py-2.5 rounded-2xl border-b-4 bg-[#1CB0F6] hover:bg-[#1899D6] border-[#1899D6] disabled:opacity-50 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 active:border-b-0 active:translate-y-[3px] transition-all cursor-pointer shrink-0"
          >
            {loadingAi ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ScanSearch className="w-4 h-4" />
            )}
            <span>{isBn ? 'বিশ্লেষণ করুন' : 'X-Ray Phrase'}</span>
          </motion.button>
        </div>

        {aiError && (
          <div className="mt-3 p-3 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-2 text-xs font-bold text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{aiError}</span>
          </div>
        )}
      </form>
    </div>
  );
}
