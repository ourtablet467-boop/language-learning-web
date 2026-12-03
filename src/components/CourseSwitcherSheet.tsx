import { motion, AnimatePresence } from 'motion/react';
import { Check, X, Globe } from 'lucide-react';
import { COURSES, getUnitsForCourse } from '../data/coursesData';
import { CourseId, NativeLang } from '../types/language';
import { sounds } from '../utils/sounds';

interface CourseSwitcherSheetProps {
  open: boolean;
  currentCourseId: CourseId;
  nativeLang: NativeLang;
  completedLessons: string[];
  onSelectCourse: (courseId: CourseId) => void;
  onToggleNativeLang: (lang: NativeLang) => void;
  onClose: () => void;
}

export function CourseSwitcherSheet({
  open,
  currentCourseId,
  nativeLang,
  completedLessons,
  onSelectCourse,
  onToggleNativeLang,
  onClose,
}: CourseSwitcherSheetProps) {
  const isBn = nativeLang === 'bn';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative w-full max-w-md bg-[#F7F9FA] rounded-t-3xl border-t-2 border-slate-200 shadow-2xl max-h-[85vh] flex flex-col overflow-hidden"
          >
            {/* Drag Handle */}
            <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto mt-3 mb-2" />

            <div className="px-4 pb-3 flex items-center justify-between border-b border-slate-200">
              <div>
                <h2 className={`text-lg font-black text-slate-900 ${isBn ? 'font-bengali' : ''}`}>
                  {isBn ? 'কোর্স পরিবর্তন করুন' : 'Switch Language Track'}
                </h2>
                <p className={`text-xs font-bold text-slate-500 ${isBn ? 'font-bengali' : ''}`}>
                  {isBn ? '৮টি কাঠামোবদ্ধ CEFR কোর্স' : '8 structured CEFR mastery courses'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  sounds.click();
                  onClose();
                }}
                className="w-10 h-10 rounded-xl bg-white border-2 border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                aria-label="Close course switcher"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Instruction Language Toggle */}
            <div className="px-4 py-3 bg-white border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-extrabold text-slate-700">
                <Globe className="w-4 h-4 text-[#1CB0F6]" />
                <span className={isBn ? 'font-bengali' : ''}>
                  {isBn ? 'নির্দেশনার ভাষা:' : 'Instruction language:'}
                </span>
              </div>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    sounds.click();
                    onToggleNativeLang('en');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                    nativeLang === 'en'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sounds.click();
                    onToggleNativeLang('bn');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold font-bengali transition-colors cursor-pointer ${
                    nativeLang === 'bn'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  বাংলা
                </button>
              </div>
            </div>

            {/* Uniform Course Grid */}
            <div className="p-4 overflow-y-auto grid grid-cols-2 gap-2.5">
              {COURSES.map((course) => {
                const isSelected = course.id === currentCourseId;
                const totalNodes = getUnitsForCourse(course.id).reduce(
                  (acc, u) => acc + u.nodes.length,
                  0
                );
                const doneCount = completedLessons.filter((k) =>
                  k.startsWith(`${course.id}:`)
                ).length;
                const pct = Math.round((doneCount / totalNodes) * 100);

                return (
                  <motion.button
                    key={course.id}
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      sounds.pop();
                      onSelectCourse(course.id);
                      onClose();
                    }}
                    className={`h-[118px] p-3 rounded-2xl border-2 border-b-4 flex flex-col justify-between text-left transition-all duration-100 active:border-b-0 active:translate-y-[3px] cursor-pointer ${
                      isSelected
                        ? 'bg-[#E9FCD9] border-[#58CC02]'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between w-full">
                      <span className="text-2xl leading-none">{course.flag}</span>
                      {isSelected ? (
                        <span className="w-5 h-5 rounded-full bg-[#58CC02] text-white flex items-center justify-center">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      ) : (
                        <span className="text-[10px] font-extrabold text-slate-400">
                          A1–A2
                        </span>
                      )}
                    </div>

                    <div>
                      <div className={`text-xs font-black text-slate-900 truncate ${isBn ? 'font-bengali' : ''}`}>
                        {isBn ? course.titleBn : course.title}
                      </div>
                      <div className="text-[10px] font-bold text-slate-500 truncate">
                        {course.nativeScript}
                      </div>
                    </div>

                    <div className="w-full">
                      <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#58CC02] rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
