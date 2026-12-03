import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Crown,
  Heart,
  Lock,
  Play,
  RotateCcw,
  Star,
  X,
  Zap,
} from 'lucide-react';
import { getCourseById, getUnitsForCourse } from '../data/coursesData';
import { LearnerProfile, LessonNodeData, UnitData } from '../types/language';
import { sounds } from '../utils/sounds';

interface LessonPathProps {
  profile: LearnerProfile;
  onStartLesson: (node: LessonNodeData) => void;
  onStartMistakePractice: () => void;
}

const WINDING_OFFSETS = [
  'translate-x-0',
  '-translate-x-12',
  'translate-x-0',
  'translate-x-12',
  'translate-x-0',
];

export function LessonPath({
  profile,
  onStartLesson,
  onStartMistakePractice,
}: LessonPathProps) {
  const [selectedNode, setSelectedNode] = useState<LessonNodeData | null>(null);
  const [guideUnit, setGuideUnit] = useState<UnitData | null>(null);

  const isBn = profile.nativeLang === 'bn';
  const course = getCourseById(profile.targetCourseId);
  const units = getUnitsForCourse(profile.targetCourseId);
  const allNodes = units.flatMap((u) => u.nodes);

  // Determine completion and active node index for current course
  const isCompleted = (nodeId: string) =>
    profile.completedLessons.includes(`${profile.targetCourseId}:${nodeId}`);

  const firstIncompleteIdx = allNodes.findIndex((n) => !isCompleted(n.id));
  const activeGlobalIdx =
    firstIncompleteIdx === -1 ? allNodes.length - 1 : firstIncompleteIdx;

  const courseMistakes = profile.savedMistakes.filter(
    (m) => m.courseId === profile.targetCourseId
  );

  return (
    <div className="flex-1 overflow-y-auto pb-28 px-4 pt-4">
      {/* Saved Mistakes Review Banner */}
      {courseMistakes.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 bg-white border-2 border-b-4 border-amber-300 rounded-2xl p-4 flex items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <div className={`text-sm font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
              {isBn
                ? `ভুল সংশোধন অনুশীলন (${courseMistakes.length})`
                : `Mistake Practice (${courseMistakes.length})`}
            </div>
            <p className={`text-xs font-bold text-slate-500 mt-0.5 ${isBn ? 'font-bengali' : ''}`}>
              {isBn
                ? 'পূর্বের ভুল বাক্যগুলো ঝালাই করে +১ হার্ট ও XP অর্জন করুন'
                : 'Review saved phrases to lock in memory & earn +1 Heart'}
            </p>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              sounds.pop();
              onStartMistakePractice();
            }}
            className="px-3.5 py-2.5 rounded-xl border-b-4 bg-[#FFC800] hover:bg-[#F5BC00] border-[#E5A400] text-slate-900 font-extrabold text-xs flex items-center gap-1.5 active:border-b-0 active:translate-y-[3px] transition-all shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="whitespace-nowrap">
              {isBn ? 'অনুশীলন' : 'Review'}
            </span>
          </motion.button>
        </motion.div>
      )}

      {/* Units & Winding Nodes */}
      <div className="space-y-8">
        {units.map((unit) => {
          const isEmerald = unit.themeColor === 'emerald';
          const bannerClasses = isEmerald
            ? 'bg-[#58CC02] border-[#46A302] text-white'
            : 'bg-[#1CB0F6] border-[#1899D6] text-white';

          return (
            <section key={unit.id} aria-label={unit.title}>
              {/* Unit Header Banner */}
              <div
                className={`rounded-2xl border-2 border-b-4 p-4 flex items-center justify-between gap-3 mb-7 ${bannerClasses}`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-extrabold opacity-90 tracking-wide">
                    Unit {unit.id} · {unit.cefr} · {course.nativeScript}
                  </div>
                  <h2 className={`text-lg font-black leading-snug mt-0.5 ${isBn ? 'font-bengali' : ''}`}>
                    {isBn ? unit.titleBn : unit.title}
                  </h2>
                  <p className={`text-xs font-bold opacity-90 mt-0.5 ${isBn ? 'font-bengali' : ''}`}>
                    {isBn ? unit.subtitleBn : unit.subtitle}
                  </p>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    sounds.click();
                    setGuideUnit(unit);
                  }}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-black/15 hover:bg-black/20 border-2 border-white/30 text-white font-extrabold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
                  aria-label={`Open Unit ${unit.id} guidebook`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span className="whitespace-nowrap">
                    {isBn ? 'গাইড' : 'Guidebook'}
                  </span>
                </motion.button>
              </div>

              {/* 5 Progressive Winding Nodes */}
              <div className="flex flex-col items-center space-y-6">
                {unit.nodes.map((node, localIdx) => {
                  const globalIdx = allNodes.findIndex((n) => n.id === node.id);
                  const completed = isCompleted(node.id);
                  const isActive = !completed && globalIdx === activeGlobalIdx;
                  const isLocked = !completed && globalIdx > activeGlobalIdx;
                  const offsetClass = WINDING_OFFSETS[localIdx % WINDING_OFFSETS.length];

                  const ringRadius = 35;
                  const circumference = 2 * Math.PI * ringRadius;
                  const ringOffset = completed
                    ? 0
                    : isActive
                    ? circumference * 0.45
                    : circumference;

                  return (
                    <div
                      key={node.id}
                      className={`relative flex flex-col items-center ${offsetClass}`}
                    >
                      {/* Floating bouncing START speech bubble above active node */}
                      {isActive && (
                        <motion.div
                          animate={{ y: [0, -5, 0] }}
                          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                          className="mb-2 px-3.5 py-1.5 rounded-xl bg-white border-2 border-slate-200 shadow-sm text-[#58CC02] font-black text-xs tracking-wider relative"
                        >
                          {isBn ? 'শুরু করুন' : 'START'}
                          <div className="w-2.5 h-2.5 bg-white border-r-2 border-b-2 border-slate-200 rotate-45 absolute left-1/2 -translate-x-1/2 -bottom-1.5" />
                        </motion.div>
                      )}

                      <div className="relative w-[84px] h-[84px] flex items-center justify-center">
                        {/* SVG Circular Progress Ring */}
                        <svg
                          className="w-[84px] h-[84px] -rotate-90 pointer-events-none"
                          viewBox="0 0 84 84"
                        >
                          <circle
                            cx="42"
                            cy="42"
                            r={ringRadius}
                            fill="none"
                            stroke="#E2E8F0"
                            strokeWidth="5"
                          />
                          {(completed || isActive) && (
                            <circle
                              cx="42"
                              cy="42"
                              r={ringRadius}
                              fill="none"
                              stroke={completed ? '#FFC800' : '#58CC02'}
                              strokeWidth="5"
                              strokeDasharray={circumference}
                              strokeDashoffset={ringOffset}
                              strokeLinecap="round"
                            />
                          )}
                        </svg>

                        {/* 76x76 Tactile 3D Node Button */}
                        <motion.button
                          type="button"
                          whileTap={isLocked ? undefined : { scale: 0.94 }}
                          onClick={() => {
                            if (isLocked) {
                              sounds.incorrect();
                              return;
                            }
                            sounds.pop();
                            setSelectedNode(node);
                          }}
                          disabled={isLocked}
                          aria-label={`${node.title} (${completed ? 'Completed' : isActive ? 'Active' : 'Locked'})`}
                          className={`absolute w-[68px] h-[68px] rounded-full border-b-[6px] flex items-center justify-center transition-all duration-100 select-none ${
                            completed
                              ? 'bg-[#FFC800] border-[#E5A400] text-slate-900 cursor-pointer active:border-b-0 active:translate-y-[4px]'
                              : isActive
                              ? 'bg-[#58CC02] border-[#46A302] text-white cursor-pointer active:border-b-0 active:translate-y-[4px] shadow-lg shadow-[#58CC02]/25'
                              : 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          {completed ? (
                            node.order === 5 ? (
                              <Crown className="w-7 h-7 fill-amber-100 text-slate-900" />
                            ) : (
                              <Star className="w-7 h-7 fill-white text-slate-900" />
                            )
                          ) : isActive ? (
                            <Play className="w-7 h-7 fill-white text-white ml-0.5" />
                          ) : (
                            <Lock className="w-6 h-6" />
                          )}
                        </motion.button>
                      </div>

                      <span
                        className={`mt-1.5 text-xs font-extrabold text-center max-w-[140px] ${
                          isLocked ? 'text-slate-400' : 'text-slate-700'
                        } ${isBn ? 'font-bengali' : ''}`}
                      >
                        {isBn ? node.titleBn : node.title}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Interactive Bottom Challenge Drawer */}
      <AnimatePresence>
        {selectedNode && (
          <div className="fixed inset-0 z-50 flex items-end justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedNode(null)}
              className="absolute inset-0 bg-slate-900/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 330, damping: 32 }}
              className="relative w-full max-w-md bg-white rounded-t-3xl border-t-2 border-slate-200 p-5 shadow-2xl"
            >
              <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto mb-4" />

              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <div className="text-xs font-extrabold text-[#58CC02] mb-0.5">
                    Unit {selectedNode.unitId} · Lesson {selectedNode.order} · CEFR{' '}
                    {selectedNode.cefr}
                  </div>
                  <h3 className={`text-xl font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
                    {isBn ? selectedNode.titleBn : selectedNode.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedNode(null)}
                  className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
                  aria-label="Close lesson drawer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Clean unboxed vocab preview */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 mb-4">
                <div className={`text-[11px] font-extrabold text-slate-400 mb-1.5 ${isBn ? 'font-bengali' : ''}`}>
                  {isBn ? 'মূল শব্দভাণ্ডার:' : 'Key phrases in this lesson:'}
                </div>
                <p className="text-sm font-extrabold text-slate-800 leading-relaxed">
                  {selectedNode.vocabPreview.join(' · ')}
                </p>
              </div>

              {/* Lesson Metrics */}
              <div className="grid grid-cols-3 gap-2 mb-5">
                <div className="bg-white border-2 border-slate-200 rounded-xl p-2.5 text-center">
                  <div className="text-[11px] font-bold text-slate-500">CEFR</div>
                  <div className="text-sm font-black text-slate-900 mt-0.5">
                    {selectedNode.cefr}
                  </div>
                </div>
                <div className="bg-white border-2 border-slate-200 rounded-xl p-2.5 text-center">
                  <div className="text-[11px] font-bold text-slate-500 flex items-center justify-center gap-1">
                    <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
                    Reward
                  </div>
                  <div className="text-sm font-black text-amber-600 mt-0.5 tabular-nums">
                    +{selectedNode.xpReward} XP
                  </div>
                </div>
                <div className="bg-white border-2 border-slate-200 rounded-xl p-2.5 text-center">
                  <div className="text-[11px] font-bold text-slate-500 flex items-center justify-center gap-1">
                    <Heart className="w-3 h-3 text-[#FF4B4B] fill-[#FF4B4B]" />
                    Shield
                  </div>
                  <div className="text-sm font-black text-[#FF4B4B] mt-0.5 tabular-nums">
                    5 Hearts
                  </div>
                </div>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  const target = selectedNode;
                  setSelectedNode(null);
                  sounds.pop();
                  onStartLesson(target);
                }}
                className="w-full py-3.5 px-6 rounded-2xl border-b-4 bg-[#58CC02] hover:bg-[#46A302] border-[#46A302] text-white font-extrabold text-base tracking-wide active:border-b-0 active:translate-y-[3px] transition-all duration-100 select-none cursor-pointer"
              >
                {isBn ? 'পাঠ শুরু করুন' : 'START LESSON'}
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Unit Guidebook Modal */}
      <AnimatePresence>
        {guideUnit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setGuideUnit(null)}
              className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="relative w-full max-w-md bg-white rounded-3xl border-2 border-b-4 border-slate-200 p-5 shadow-2xl max-h-[80vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-xs font-extrabold text-[#1CB0F6]">
                    Unit {guideUnit.id} Guidebook · {guideUnit.cefr}
                  </span>
                  <h3 className={`text-lg font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
                    {isBn ? guideUnit.titleBn : guideUnit.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setGuideUnit(null)}
                  className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                {guideUnit.nodes.map((n) => (
                  <div
                    key={n.id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200"
                  >
                    <div className={`text-sm font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
                      {n.order}. {isBn ? n.titleBn : n.title}
                    </div>
                    <p className={`text-xs font-semibold text-slate-600 mt-1 ${isBn ? 'font-bengali' : ''}`}>
                      {isBn ? n.guideTipBn : n.guideTip}
                    </p>
                    <p className="text-xs font-extrabold text-[#46A302] mt-1.5">
                      {n.vocabPreview.join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
