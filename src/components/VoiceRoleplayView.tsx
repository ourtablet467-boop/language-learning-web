import { FormEvent, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { getCourseById } from '../data/coursesData';
import {
  ROLEPLAY_SCENARIOS,
  RoleplayScenario,
} from '../data/storiesAndGrammarData';
import { LearnerProfile } from '../types/language';
import { sounds } from '../utils/sounds';
import { speak } from '../utils/speech';
import { StudyMascot } from './StudyMascot';

interface VoiceRoleplayViewProps {
  profile: LearnerProfile;
  onAwardRoleplayXP: (xp: number) => void;
}

interface RoleplayTurn {
  id: string;
  role: 'partner' | 'user';
  target: string;
  transliteration?: string;
  translation?: string;
  grammarFeedback?: string;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function VoiceRoleplayView({
  profile,
  onAwardRoleplayXP,
}: VoiceRoleplayViewProps) {
  const isBn = profile.nativeLang === 'bn';
  const course = getCourseById(profile.targetCourseId);

  const [scenario, setScenario] = useState<RoleplayScenario>(ROLEPLAY_SCENARIOS[0]);
  const [turns, setTurns] = useState<RoleplayTurn[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const speechWin = typeof window !== 'undefined' ? (window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  }) : {};
  const SpeechCtor = speechWin.SpeechRecognition || speechWin.webkitSpeechRecognition;
  const micSupported = Boolean(SpeechCtor);

  const resetScenario = (targetScenario: RoleplayScenario) => {
    const opening = targetScenario.openingByCourse[profile.targetCourseId];
    setScenario(targetScenario);
    setTurns([
      {
        id: `open-${targetScenario.id}`,
        role: 'partner',
        target: opening.target,
        transliteration: opening.transliteration,
        translation: isBn ? opening.translationBn : opening.translationEn,
      },
    ]);
    setSuggestions(opening.suggestions);
    setErrorMsg(null);
    setInputText('');
  };

  useEffect(() => {
    resetScenario(scenario);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.targetCourseId, profile.nativeLang]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    sounds.pop();
    setErrorMsg(null);
    setInputText('');

    const userTurn: RoleplayTurn = {
      id: `user-${Date.now()}`,
      role: 'user',
      target: trimmed,
    };

    const nextTurns = [...turns, userTurn];
    setTurns(nextTurns);
    setSending(true);

    try {
      const resp = await fetch('/api/roleplay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: profile.targetCourseId,
          scenarioTitle: scenario.titleEn,
          scenarioContext: scenario.contextEn,
          nativeLang: profile.nativeLang,
          userMessage: trimmed,
          history: nextTurns.map((t) => ({
            role: t.role === 'user' ? 'user' : 'partner',
            text: t.target,
          })),
        }),
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Roleplay response unavailable.');
      }

      const partnerTurn: RoleplayTurn = {
        id: `partner-${Date.now()}`,
        role: 'partner',
        target: data.replyTarget,
        transliteration: data.replyTransliteration || undefined,
        translation: data.replyTranslation,
        grammarFeedback: data.grammarFeedback,
      };

      setTurns((prev) => [...prev, partnerTurn]);
      if (Array.isArray(data.nextPromptSuggestions)) {
        setSuggestions(data.nextPromptSuggestions.slice(0, 3));
      }

      onAwardRoleplayXP(5);
      speak(data.replyTarget, course.speechLocale, 'normal');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not reach AI Voice Roleplay right now.'
      );
    } finally {
      setSending(false);
    }
  };

  const handleToggleMic = () => {
    if (!SpeechCtor) return;
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    try {
      sounds.click();
      const rec = new SpeechCtor();
      rec.lang = course.speechLocale;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(inputText);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden pb-24 lg:pb-6 px-4 pt-4">
      {/* Scenario Switcher */}
      <div className="bg-white border-2 border-b-4 border-slate-200 rounded-3xl p-4 mb-4 shrink-0">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <StudyMascot mood={sending ? 'thinking' : 'happy'} size={44} />
            <div>
              <div className="text-xs font-extrabold text-[#58CC02]">
                {course.flag} {course.nativeScript} · AI Voice Roleplay
              </div>
              <h1 className={`text-base font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
                {isBn ? scenario.titleBn : scenario.titleEn}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sounds.click();
              resetScenario(scenario);
            }}
            className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
            aria-label="Restart roleplay conversation"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {ROLEPLAY_SCENARIOS.map((item) => {
            const active = item.id === scenario.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  sounds.click();
                  resetScenario(item);
                }}
                className={`px-3 py-1.5 rounded-xl border-2 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#E9FCD9] border-[#58CC02] text-[#46A302]'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                } ${isBn ? 'font-bengali' : ''}`}
              >
                <span>{item.icon}</span>
                <span>{isBn ? item.titleBn : item.titleEn}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Conversation History */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {turns.map((turn) => {
          const isUser = turn.role === 'user';
          return (
            <motion.div
              key={turn.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl border-2 border-b-4 p-3.5 ${
                  isUser
                    ? 'bg-[#1CB0F6] border-[#1899D6] text-white'
                    : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-black leading-relaxed">
                    {turn.target}
                  </p>
                  {!isUser && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          speak(turn.target, course.speechLocale, 'normal')
                        }
                        className="w-7 h-7 rounded-lg bg-[#DDF4FF] text-[#1899D6] flex items-center justify-center cursor-pointer"
                        aria-label="Play reply"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          speak(turn.target, course.speechLocale, 'slow')
                        }
                        className="w-7 h-7 rounded-lg bg-slate-100 text-xs flex items-center justify-center cursor-pointer"
                        aria-label="Play reply slowly"
                      >
                        🐢
                      </button>
                    </div>
                  )}
                </div>

                {turn.transliteration && (
                  <p className="text-xs font-bold text-[#1CB0F6] mt-1">
                    {turn.transliteration}
                  </p>
                )}

                {turn.translation && (
                  <p
                    className={`text-xs font-bold mt-1.5 pt-1.5 border-t border-slate-100 text-slate-500 ${
                      isBn ? 'font-bengali' : ''
                    }`}
                  >
                    {turn.translation}
                  </p>
                )}

                {turn.grammarFeedback && (
                  <div className="mt-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-900 flex items-start gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span className={isBn ? 'font-bengali' : ''}>
                      {turn.grammarFeedback}
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}

        {sending && (
          <div className="flex items-center gap-2 text-xs font-extrabold text-slate-500 px-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#58CC02]" />
            <span>{scenario.partnerName} is replying...</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-2 text-xs font-bold text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Quick Reply Suggestions + Composer */}
      <div className="pt-3 mt-2 border-t border-slate-200 shrink-0 space-y-2.5">
        {suggestions.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((sug) => (
              <button
                key={sug}
                type="button"
                disabled={sending}
                onClick={() => sendMessage(sug)}
                className="px-3 py-1.5 rounded-xl bg-white border-2 border-slate-200 hover:border-[#58CC02] text-xs font-extrabold text-slate-700 transition-colors cursor-pointer disabled:opacity-50"
              >
                {sug}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          {micSupported && (
            <button
              type="button"
              onClick={handleToggleMic}
              className={`w-11 h-11 rounded-2xl border-2 border-b-4 flex items-center justify-center shrink-0 active:border-b-0 active:translate-y-[2px] transition-all cursor-pointer ${
                listening
                  ? 'bg-[#FF4B4B] border-[#D33131] text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
              aria-label={listening ? 'Stop voice input' : 'Start voice input'}
            >
              {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
          )}

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            maxLength={400}
            placeholder={
              isBn
                ? `${course.nativeScript}-এ উত্তর লিখুন বা বলুন...`
                : `Reply in ${course.nativeScript} or tap a suggestion...`
            }
            className="flex-1 min-h-[44px] px-4 rounded-2xl border-2 border-slate-200 bg-white focus:border-[#1CB0F6] focus:outline-none text-sm font-bold text-slate-900"
          />

          <motion.button
            type="submit"
            disabled={sending || !inputText.trim()}
            whileTap={{ scale: 0.96 }}
            className="w-11 h-11 rounded-2xl border-b-4 bg-[#58CC02] hover:bg-[#46A302] border-[#46A302] disabled:opacity-45 text-white flex items-center justify-center shrink-0 active:border-b-0 active:translate-y-[2px] transition-all cursor-pointer"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </motion.button>
        </form>
      </div>
    </div>
  );
}
