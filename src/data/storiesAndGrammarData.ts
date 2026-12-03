import { CourseId } from '../types/language';

export type GrammarRole =
  | 'subject'
  | 'verb'
  | 'object'
  | 'particle'
  | 'modifier'
  | 'polite';

export interface GrammarToken {
  text: string;
  romanized?: string;
  gloss: string;
  glossBn?: string;
  role: GrammarRole;
  rule: string;
  ruleBn?: string;
}

export interface GrammarXRayDeckItem {
  id: string;
  title: string;
  titleBn: string;
  cefr: string;
  phrase: string;
  transliteration?: string;
  literalMeaning: string;
  literalMeaningBn: string;
  naturalMeaning: string;
  naturalMeaningBn: string;
  usageTip: string;
  usageTipBn: string;
  tokens: GrammarToken[];
}

export interface StoryDialogueLine {
  id: string;
  speaker: string;
  speakerAvatar: string;
  isUserSide?: boolean;
  targetText: string;
  transliteration?: string;
  translationEn: string;
  translationBn: string;
  keyWords: { word: string; meaningEn: string; meaningBn: string }[];
  questionAfter?: {
    promptEn: string;
    promptBn: string;
    optionsEn: string[];
    optionsBn: string[];
    correctIndex: number;
    explanationEn: string;
    explanationBn: string;
  };
}

export interface InteractiveStory {
  id: string;
  courseId: CourseId;
  title: string;
  titleBn: string;
  subtitle: string;
  subtitleBn: string;
  cefr: string;
  xpReward: number;
  icon: string;
  lines: StoryDialogueLine[];
}

export interface RoleplayScenario {
  id: string;
  icon: string;
  cefr: string;
  titleEn: string;
  titleBn: string;
  contextEn: string;
  contextBn: string;
  partnerName: string;
  openingByCourse: Record<
    CourseId,
    {
      target: string;
      transliteration?: string;
      translationEn: string;
      translationBn: string;
      suggestions: string[];
    }
  >;
}

export const GRAMMAR_XRAY_DATA: Record<CourseId, GrammarXRayDeckItem[]> = {
  'en-mastery': [
    {
      id: 'enm-gx-1',
      title: 'Polite Request Structure',
      titleBn: 'ভদ্র অনুরোধের গঠন',
      cefr: 'A1',
      phrase: 'Could you please pass me the water?',
      literalMeaning: 'Could + you + politely + pass + to me + the water?',
      literalMeaningBn: 'পারবেন + আপনি + অনুগ্রহ করে + দিতে + আমাকে + পানিটা?',
      naturalMeaning: 'Could you please pass me the water?',
      naturalMeaningBn: 'দয়া করে আমাকে একটু পানি দেবেন কি?',
      usageTip:
        'Using "Could you" + "please" softens imperatives into polite social requests.',
      usageTipBn:
        '"Could you" এবং "please" একসাথে ব্যবহার করলে অনুরোধ অনেক ভদ্র ও স্বাভাবিক শোনায়।',
      tokens: [
        {
          text: 'Could',
          gloss: 'polite modal',
          glossBn: 'ভদ্র সাহায্যকারী ক্রিয়া',
          role: 'polite',
          rule: 'Modal verb placed first to form a gentle question.',
          ruleBn: 'ভদ্র প্রশ্ন তৈরি করতে বাক্যের শুরুতে বসে।',
        },
        {
          text: 'you',
          gloss: 'listener',
          glossBn: 'আপনি / তুমি',
          role: 'subject',
          rule: 'Subject pronoun receiving the polite modal.',
          ruleBn: 'কর্তা (Subject) হিসেবে ব্যবহৃত সর্বনাম।',
        },
        {
          text: 'please',
          gloss: 'courtesy marker',
          glossBn: 'দয়া করে',
          role: 'particle',
          rule: 'Politeness adverb placed right before the main verb.',
          ruleBn: 'মূল ক্রিয়ার আগে বসে ভদ্রতা প্রকাশ করে।',
        },
        {
          text: 'pass',
          gloss: 'hand over',
          glossBn: 'এগিয়ে দেওয়া',
          role: 'verb',
          rule: 'Base verb form required after modal "Could".',
          ruleBn: '"Could" এর পরে ক্রিয়ার মূল রূপ (Base form) বসে।',
        },
        {
          text: 'me',
          gloss: 'recipient',
          glossBn: 'আমাকে',
          role: 'modifier',
          rule: 'Indirect object pronoun showing who receives the item.',
          ruleBn: 'গৌণ কর্ম (Indirect object) হিসেবে বসেছে।',
        },
        {
          text: 'the water',
          gloss: 'specific item',
          glossBn: 'পানি',
          role: 'object',
          rule: 'Definite noun phrase acting as the direct object.',
          ruleBn: 'মূল কর্ম (Direct object) হিসেবে নির্দিষ্ট বস্তু।',
        },
      ],
    },
    {
      id: 'enm-gx-2',
      title: 'Present Continuous Plan',
      titleBn: 'চলমান ও আসন্ন পরিকল্পনা',
      cefr: 'A2',
      phrase: 'I am meeting my mentor tomorrow morning.',
      literalMeaning: 'I + am + meeting + my mentor + tomorrow morning.',
      literalMeaningBn: 'আমি + হচ্ছি + সাক্ষাৎ করছি + আমার মেন্টরের সাথে + আগামীকাল সকালে।',
      naturalMeaning: 'I am meeting my mentor tomorrow morning.',
      naturalMeaningBn: 'আগামীকাল সকালে আমি আমার মেন্টরের সাথে দেখা করছি।',
      usageTip:
        'Present continuous ("am meeting") expresses confirmed near-future schedules.',
      usageTipBn:
        'নিকট ভবিষ্যতের নিশ্চিত পরিকল্পনার জন্য Present Continuous ব্যবহৃত হয়।',
      tokens: [
        {
          text: 'I',
          gloss: 'speaker',
          glossBn: 'আমি',
          role: 'subject',
          rule: 'First-person singular subject.',
          ruleBn: 'প্রথম পুরুষ একবচন কর্তা।',
        },
        {
          text: 'am',
          gloss: 'auxiliary be',
          glossBn: 'হই (সাহায্যকারী)',
          role: 'particle',
          rule: 'Required auxiliary paired with "I" before -ing verbs.',
          ruleBn: '"I" এর পর -ing যুক্ত ক্রিয়ার আগে বসে।',
        },
        {
          text: 'meeting',
          gloss: 'seeing / gathering',
          glossBn: 'দেখা করছি',
          role: 'verb',
          rule: 'Present participle indicating an arranged appointment.',
          ruleBn: 'নির্ধারিত সাক্ষাৎ বোঝাতে -ing যুক্ত ক্রিয়া।',
        },
        {
          text: 'my mentor',
          gloss: 'guide / teacher',
          glossBn: 'আমার পরামর্শদাতা',
          role: 'object',
          rule: 'Possessive determiner + noun acting as direct object.',
          ruleBn: 'সম্বন্ধ পদ + বিশেষ্য কর্ম হিসেবে।',
        },
        {
          text: 'tomorrow morning',
          gloss: 'time frame',
          glossBn: 'আগামীকাল সকালে',
          role: 'modifier',
          rule: 'Future time adverbial placing the action in time.',
          ruleBn: 'সময় নির্দেশক পদ যা ভবিষ্যৎ সময় বোঝায়।',
        },
      ],
    },
  ],
  'en-spoken': [
    {
      id: 'ens-gx-1',
      title: 'Natural Coffee Ordering',
      titleBn: 'স্বাভাবিক ইংরেজিতে অর্ডার',
      cefr: 'A1',
      phrase: "I'd like a cup of hot tea, please.",
      literalMeaning: 'I would like + one cup + of hot tea + please.',
      literalMeaningBn: 'আমি চাইব + এক কাপ + গরম চা + দয়া করে।',
      naturalMeaning: "I'd like a cup of hot tea, please.",
      naturalMeaningBn: 'দয়া করে আমাকে এক কাপ গরম চা দিন।',
      usageTip:
        '"I\'d like..." sounds much warmer and more natural than "I want..." in cafés.',
      usageTipBn:
        'ক্যাফে বা রেস্তোরাঁয় "I want" এর বদলে "I\'d like" অনেক বেশি শালীন ও স্বাভাবিক।',
      tokens: [
        {
          text: "I'd",
          gloss: 'I would',
          glossBn: 'আমি (ইচ্ছা)',
          role: 'subject',
          rule: 'Natural spoken contraction of "I would".',
          ruleBn: '"I would" এর সংক্ষিপ্ত কথ্য রূপ।',
        },
        {
          text: 'like',
          gloss: 'politely want',
          glossBn: 'চাই / পছন্দ করি',
          role: 'verb',
          rule: 'Paired with "would" to make polite requests.',
          ruleBn: '"would" এর সাথে যুক্ত হয়ে ভদ্র চাওয়া বোঝায়।',
        },
        {
          text: 'a cup of',
          gloss: 'measure',
          glossBn: 'এক কাপ',
          role: 'modifier',
          rule: 'Quantifier phrase for uncountable drinks like tea.',
          ruleBn: 'অগণনীয় পানীয় পরিমাপ করতে ব্যবহৃত হয়।',
        },
        {
          text: 'hot tea',
          gloss: 'drink item',
          glossBn: 'গরম চা',
          role: 'object',
          rule: 'Adjective + noun placed as the requested item.',
          ruleBn: 'বিশেষণ + বিশেষ্য মিলিয়ে মূল বস্তু।',
        },
        {
          text: 'please',
          gloss: 'polite ending',
          glossBn: 'দয়া করে',
          role: 'polite',
          rule: 'Final courtesy tag to complete a friendly order.',
          ruleBn: 'বাক্যের শেষে ভদ্রতা প্রকাশ করে।',
        },
      ],
    },
    {
      id: 'ens-gx-2',
      title: 'Asking for Repetition',
      titleBn: 'কথা পুনরায় বলতে অনুরোধ',
      cefr: 'A1',
      phrase: 'Could you speak a little more slowly?',
      literalMeaning: 'Could + you + speak + a little + more slowly?',
      literalMeaningBn: 'পারবেন + আপনি + বলতে + একটু + আরও ধীরে?',
      naturalMeaning: 'Could you speak a little more slowly?',
      naturalMeaningBn: 'আপনি কি দয়া করে একটু ধীরে কথা বলবেন?',
      usageTip:
        'Adding "a little" keeps requests friendly and conversational.',
      usageTipBn:
        '"a little" যোগ করলে অনুরোধটি অনেক নরম ও বন্ধুত্বপূর্ণ হয়।',
      tokens: [
        {
          text: 'Could',
          gloss: 'polite opener',
          glossBn: 'পারবেন কি',
          role: 'polite',
          rule: 'Soft modal opener for polite questions.',
          ruleBn: 'ভদ্র প্রশ্নের সূচনায় বসে।',
        },
        {
          text: 'you',
          gloss: 'speaker',
          glossBn: 'আপনি',
          role: 'subject',
          rule: 'Second-person subject.',
          ruleBn: 'দ্বিতীয় পুরুষ কর্তা।',
        },
        {
          text: 'speak',
          gloss: 'talk',
          glossBn: 'কথা বলা',
          role: 'verb',
          rule: 'Base verb expressing the action.',
          ruleBn: 'মূল ক্রিয়া।',
        },
        {
          text: 'a little',
          gloss: 'slightly',
          glossBn: 'একটু',
          role: 'modifier',
          rule: 'Softening degree adverb.',
          ruleBn: 'মাত্রা কমানোর বিশেষণ।',
        },
        {
          text: 'more slowly',
          gloss: 'at lower speed',
          glossBn: 'আরও ধীরে',
          role: 'modifier',
          rule: 'Comparative adverb modifying how the action is done.',
          ruleBn: 'তুলনামূলক ক্রিয়া-বিশেষণ।',
        },
      ],
    },
  ],
  es: [
    {
      id: 'es-gx-1',
      title: 'Polite Café Order',
      titleBn: 'স্প্যানিশে ক্যাফে অর্ডার',
      cefr: 'A1',
      phrase: 'Quisiera un café con leche, por favor.',
      literalMeaning: 'I would like + a coffee + with milk + please.',
      literalMeaningBn: 'আমি চাইব + একটি কফি + দুধ সহ + দয়া করে।',
      naturalMeaning: 'I would like a coffee with milk, please.',
      naturalMeaningBn: 'দয়া করে আমাকে দুধ-কফি দিন।',
      usageTip:
        'Spanish drops "yo" (I) because the verb ending "-iera" already shows the speaker.',
      usageTipBn:
        'স্প্যানিশে ক্রিয়ার শেষ অংশ "-iera" দেখেই বোঝা যায় কর্তা "আমি", তাই "yo" প্রায়ই উহ্য থাকে।',
      tokens: [
        {
          text: 'Quisiera',
          gloss: 'I would like',
          glossBn: 'আমি চাইব',
          role: 'verb',
          rule: 'Polite imperfect subjunctive of "querer" (to want); implies "yo".',
          ruleBn: '"querer" ক্রিয়ার ভদ্র রূপ; এখানেই "আমি" লুকানো আছে।',
        },
        {
          text: 'un café',
          gloss: 'a coffee',
          glossBn: 'একটি কফি',
          role: 'object',
          rule: 'Masculine indefinite article "un" + masculine noun "café".',
          ruleBn: 'পুংলিঙ্গ অনির্দিষ্ট পদাশ্রিত নির্দেশক + বিশেষ্য।',
        },
        {
          text: 'con',
          gloss: 'with',
          glossBn: 'সাথে / দিয়ে',
          role: 'particle',
          rule: 'Preposition linking coffee and its accompaniment.',
          ruleBn: 'দুটি শব্দকে যুক্ত করার অব্যয়।',
        },
        {
          text: 'leche',
          gloss: 'milk',
          glossBn: 'দুধ',
          role: 'modifier',
          rule: 'Noun modifying the type of coffee.',
          ruleBn: 'কফির ধরন নির্দেশক বিশেষ্য।',
        },
        {
          text: 'por favor',
          gloss: 'please',
          glossBn: 'দয়া করে',
          role: 'polite',
          rule: 'Essential polite phrase placed at the end.',
          ruleBn: 'বাক্যের শেষে ভদ্রতা প্রকাশক পদ।',
        },
      ],
    },
    {
      id: 'es-gx-2',
      title: 'Location with Estar',
      titleBn: 'অবস্থান জিজ্ঞাসা (Estar)',
      cefr: 'A1',
      phrase: '¿Dónde está la estación de tren?',
      literalMeaning: 'Where + is (located) + the station + of train?',
      literalMeaningBn: 'কোথায় + অবস্থিত + স্টেশনটি + ট্রেনের?',
      naturalMeaning: 'Where is the train station?',
      naturalMeaningBn: 'ট্রেন স্টেশনটি কোথায়?',
      usageTip:
        'Always use "está" (from estar) — never "es" — when asking where a place is located.',
      usageTipBn:
        'কোনো স্থান কোথায় অবস্থিত তা জানতে সর্বদা "está" ব্যবহৃত হয়, "es" নয়।',
      tokens: [
        {
          text: '¿Dónde',
          gloss: 'Where',
          glossBn: 'কোথায়',
          role: 'modifier',
          rule: 'Interrogative adverb with accent mark asking location.',
          ruleBn: 'স্থান জানতে ব্যবহৃত প্রশ্নবাচক শব্দ।',
        },
        {
          text: 'está',
          gloss: 'is located',
          glossBn: 'অবস্থিত',
          role: 'verb',
          rule: '3rd-person singular of "estar" for physical location.',
          ruleBn: 'অবস্থান বোঝাতে "estar" ক্রিয়ার রূপ।',
        },
        {
          text: 'la estación',
          gloss: 'the station',
          glossBn: 'স্টেশনটি',
          role: 'subject',
          rule: 'Feminine noun ("la" + "-ción" ending is always feminine).',
          ruleBn: 'স্ত্রীলিঙ্গ বিশেষ্য ("-ción" যুক্ত শব্দ স্ত্রীলিঙ্গ হয়)।',
        },
        {
          text: 'de tren',
          gloss: 'of train',
          glossBn: 'ট্রেনের',
          role: 'particle',
          rule: 'Prepositional phrase specifying the type of station.',
          ruleBn: 'স্টেশনের ধরন নির্দিষ্ট করে।',
        },
      ],
    },
  ],
  ar: [
    {
      id: 'ar-gx-1',
      title: 'Polite Arabic Request',
      titleBn: 'আরবিতে ভদ্র অনুরোধ',
      cefr: 'A1',
      phrase: 'أُرِيدُ قَهْوَةً سَاخِنَةً مِنْ فَضْلِكَ',
      transliteration: 'Urīdu qahwatan sākhinatan min faḍlika',
      literalMeaning: 'I-want + coffee + hot + from your-grace.',
      literalMeaningBn: 'আমি চাই + কফি + গরম + আপনার অনুগ্রহে।',
      naturalMeaning: 'I would like a hot coffee, please.',
      naturalMeaningBn: 'দয়া করে আমাকে এক কাপ গরম কফি দিন।',
      usageTip:
        'In Arabic, adjectives like "سَاخِنَةً" (hot) always follow the noun and match its feminine gender.',
      usageTipBn:
        'আরবিতে বিশেষণ সর্বদা বিশেষ্যের পরে বসে এবং লিঙ্গ ও বচনে বিশেষ্যকে অনুসরণ করে।',
      tokens: [
        {
          text: 'أُرِيدُ',
          romanized: 'urīdu',
          gloss: 'I want',
          glossBn: 'আমি চাই',
          role: 'verb',
          rule: '1st-person present verb; the prefix "أُ" encodes "I".',
          ruleBn: 'প্রথম পুরুষ বর্তমান ক্রিয়া; শুরুতে "أُ" মানে "আমি"।',
        },
        {
          text: 'قَهْوَةً',
          romanized: 'qahwatan',
          gloss: 'a coffee',
          glossBn: 'কফি',
          role: 'object',
          rule: 'Feminine indefinite noun in accusative case (-an ending).',
          ruleBn: 'স্ত্রীলিঙ্গ কর্মকারক বিশেষ্য।',
        },
        {
          text: 'سَاخِنَةً',
          romanized: 'sākhinatan',
          gloss: 'hot',
          glossBn: 'গরম',
          role: 'modifier',
          rule: 'Adjective following the noun and agreeing in feminine ending.',
          ruleBn: 'বিশেষ্যের পরে বসা স্ত্রীলিঙ্গ বিশেষণ।',
        },
        {
          text: 'مِنْ فَضْلِكَ',
          romanized: 'min faḍlika',
          gloss: 'please',
          glossBn: 'দয়া করে',
          role: 'polite',
          rule: 'Literally "from your grace"; standard polite request phrase.',
          ruleBn: 'ভদ্রভাবে অনুরোধ করার আদর্শ আরবি প্রকাশ।',
        },
      ],
    },
    {
      id: 'ar-gx-2',
      title: 'Greeting & Name Intro',
      titleBn: 'অভিবাদন ও পরিচয়',
      cefr: 'A1',
      phrase: 'مَرْحَبًا، اِسْمِي طَارِق وَأَنَا مِنْ مِصْر',
      transliteration: 'Marḥaban, ismī Ṭāriq wa-anā min Miṣr',
      literalMeaning: 'Hello, + name-my + Tariq + and-I + from + Egypt.',
      literalMeaningBn: 'হ্যালো, + নাম-আমার + তারিক + এবং-আমি + থেকে + মিশর।',
      naturalMeaning: 'Hello, my name is Tariq and I am from Egypt.',
      naturalMeaningBn: 'হ্যালো, আমার নাম তারিক এবং আমি মিশর থেকে এসেছি।',
      usageTip:
        'Arabic omits "am/is" in present-tense nominal sentences like "I [am] from Egypt".',
      usageTipBn:
        'আরবি বর্তমান কালে "হওয়া" (am/is) ক্রিয়া ছাড়াই পরিচয়মূলক বাক্য গঠিত হয়।',
      tokens: [
        {
          text: 'مَرْحَبًا',
          romanized: 'marḥaban',
          gloss: 'Hello',
          glossBn: 'স্বাগতম / হ্যালো',
          role: 'polite',
          rule: 'Universal friendly greeting across Arabic dialects.',
          ruleBn: 'সব আরবি অঞ্চলে প্রচলিত আন্তরিক অভিবাদন।',
        },
        {
          text: 'اِسْمِي',
          romanized: 'ismī',
          gloss: 'my name',
          glossBn: 'আমার নাম',
          role: 'subject',
          rule: 'Noun "ism" (name) + suffix "-ī" (my).',
          ruleBn: '"ism" শব্দের সাথে "-ī" প্রত্যয় যুক্ত হয়ে "আমার নাম" বোঝায়।',
        },
        {
          text: 'طَارِق',
          romanized: 'Ṭāriq',
          gloss: 'Tariq',
          glossBn: 'তারিক',
          role: 'object',
          rule: 'Proper noun predicate (no "is" needed).',
          ruleBn: 'নামবাচক বিশেষ্য।',
        },
        {
          text: 'وَأَنَا',
          romanized: 'wa-anā',
          gloss: 'and I',
          glossBn: 'এবং আমি',
          role: 'particle',
          rule: 'Conjunction "wa" attaches directly to the pronoun "anā".',
          ruleBn: '"wa" (এবং) সর্বনামের সাথে যুক্ত হয়ে বসে।',
        },
        {
          text: 'مِنْ مِصْر',
          romanized: 'min Miṣr',
          gloss: 'from Egypt',
          glossBn: 'মিশর থেকে',
          role: 'modifier',
          rule: 'Preposition "min" (from) + country name.',
          ruleBn: '"min" অব্যয় + দেশের নাম।',
        },
      ],
    },
  ],
  ja: [
    {
      id: 'ja-gx-1',
      title: 'SOV & Particle は / を',
      titleBn: 'জাপানি বাক্যের ক্রম ও পার্টিকেল',
      cefr: 'A1',
      phrase: 'わたしは みずを のみます。',
      transliteration: 'Watashi wa mizu o nomimasu.',
      literalMeaning: 'I [topic] + water [object] + drink.',
      literalMeaningBn: 'আমি [বিষয়] + পানি [কর্ম] + পান করি।',
      naturalMeaning: 'I drink water.',
      naturalMeaningBn: 'আমি পানি পান করি।',
      usageTip:
        'Japanese follows Subject-Object-Verb order. Particles follow the word they mark!',
      usageTipBn:
        'জাপানি বাক্য বাংলা মতোই কর্তা-কর্ম-ক্রিয়া ক্রমে চলে, আর পার্টিকেল শব্দের পরে বসে।',
      tokens: [
        {
          text: 'わたし',
          romanized: 'watashi',
          gloss: 'I',
          glossBn: 'আমি',
          role: 'subject',
          rule: 'Polite neutral pronoun for "I".',
          ruleBn: 'ভদ্র প্রথম পুরুষ সর্বনাম।',
        },
        {
          text: 'は',
          romanized: 'wa',
          gloss: 'topic marker',
          glossBn: 'বিষয় চিহ্ন',
          role: 'particle',
          rule: 'Written "ha", pronounced "wa" when marking the sentence topic.',
          ruleBn: 'লেখা হয় "ha" কিন্তু বাক্যের বিষয় হিসেবে উচ্চারিত হয় "wa"।',
        },
        {
          text: 'みず',
          romanized: 'mizu',
          gloss: 'water',
          glossBn: 'পানি',
          role: 'object',
          rule: 'Direct noun object receiving the action.',
          ruleBn: 'মূল কর্ম বিশেষ্য।',
        },
        {
          text: 'を',
          romanized: 'o',
          gloss: 'object marker',
          glossBn: 'কর্ম চিহ্ন',
          role: 'particle',
          rule: 'Marks the direct object of a transitive verb.',
          ruleBn: 'কোন বস্তুর ওপর কাজ হচ্ছে তা চিহ্নিত করে।',
        },
        {
          text: 'のみます',
          romanized: 'nomimasu',
          gloss: 'drink (polite)',
          glossBn: 'পান করি',
          role: 'verb',
          rule: 'Polite -masu verb form always placed at the end of the clause.',
          ruleBn: 'বাক্যের শেষে বসা ভদ্র ক্রিয়ার রূপ (-masu)।',
        },
      ],
    },
    {
      id: 'ja-gx-2',
      title: 'Polite Restaurant Order',
      titleBn: 'জাপানি ভাষায় খাবারের অর্ডার',
      cefr: 'A1',
      phrase: 'すみません、おちゃを ください。',
      transliteration: 'Sumimasen, ocha o kudasai.',
      literalMeaning: 'Excuse me, + green tea [object] + please give.',
      literalMeaningBn: 'মাফ করবেন, + চা [কর্ম] + দয়া করে দিন।',
      naturalMeaning: 'Excuse me, green tea please.',
      naturalMeaningBn: 'শুনছেন, দয়া করে এক কাপ চা দিন।',
      usageTip:
        'The prefix "お" (o-) adds elegance to everyday words like ocha (tea) and omizu (water).',
      usageTipBn:
        '"お" (o-) উপসর্গ শব্দের আগে বসে ভদ্রতা ও মাধুর্য যোগ করে।',
      tokens: [
        {
          text: 'すみません',
          romanized: 'sumimasen',
          gloss: 'Excuse me',
          glossBn: 'মাফ করবেন / শুনছেন',
          role: 'polite',
          rule: 'Polite attention-getter in shops and restaurants.',
          ruleBn: 'দোকান বা রেস্তোরাঁয় ভদ্রভাবে দৃষ্টি আকর্ষণের শব্দ।',
        },
        {
          text: 'おちゃ',
          romanized: 'ocha',
          gloss: 'green tea',
          glossBn: 'চা',
          role: 'object',
          rule: 'Honorific prefix お + cha (tea).',
          ruleBn: 'সম্মানসূচক উপসর্গ お + চা।',
        },
        {
          text: 'を',
          romanized: 'o',
          gloss: 'object marker',
          glossBn: 'কর্ম চিহ্ন',
          role: 'particle',
          rule: 'Direct object marker connecting tea to kudasai.',
          ruleBn: 'কর্মকে অনুরোধের ক্রিয়ার সাথে যুক্ত করে।',
        },
        {
          text: 'ください',
          romanized: 'kudasai',
          gloss: 'please give me',
          glossBn: 'দয়া করে দিন',
          role: 'verb',
          rule: 'Standard polite request verb.',
          ruleBn: 'ভদ্র অনুরোধের ক্রিয়া।',
        },
      ],
    },
  ],
  ko: [
    {
      id: 'ko-gx-1',
      title: 'Korean Topic & Object Particles',
      titleBn: 'কোরিয়ান পার্টিকেল ও বাক্য গঠন',
      cefr: 'A1',
      phrase: '저는 커피를 마셔요.',
      transliteration: 'Jeo-neun keopi-reul masyeoyo.',
      literalMeaning: 'I [topic] + coffee [object] + drink.',
      literalMeaningBn: 'আমি [বিষয়] + কফি [কর্ম] + পান করি।',
      naturalMeaning: 'I drink coffee.',
      naturalMeaningBn: 'আমি কফি পান করি।',
      usageTip:
        'Use 는/은 for topic and 를/을 for direct object depending on whether the noun ends in a vowel.',
      usageTipBn:
        'স্বরবর্ণ দিয়ে শেষ হলে 는 / 를 এবং ব্যঞ্জনবর্ণ হলে 은 / 을 বসে।',
      tokens: [
        {
          text: '저',
          romanized: 'jeo',
          gloss: 'I (humble)',
          glossBn: 'আমি (ভদ্র)',
          role: 'subject',
          rule: 'Polite/humble first-person pronoun.',
          ruleBn: 'বিনয়ী প্রথম পুরুষ সর্বনাম।',
        },
        {
          text: '는',
          romanized: 'neun',
          gloss: 'topic marker',
          glossBn: 'বিষয় চিহ্ন',
          role: 'particle',
          rule: 'Attached after vowel-ending topic nouns.',
          ruleBn: 'স্বরবর্ণান্ত কর্তার পরে বসে।',
        },
        {
          text: '커피',
          romanized: 'keopi',
          gloss: 'coffee',
          glossBn: 'কফি',
          role: 'object',
          rule: 'Noun loanword ending in a vowel.',
          ruleBn: 'স্বরবর্ণ দিয়ে শেষ হওয়া কর্ম।',
        },
        {
          text: '를',
          romanized: 'reul',
          gloss: 'object marker',
          glossBn: 'কর্ম চিহ্ন',
          role: 'particle',
          rule: 'Object particle used after vowel-ending nouns.',
          ruleBn: 'কর্ম নির্দেশক পার্টিকেল।',
        },
        {
          text: '마셔요',
          romanized: 'masyeoyo',
          gloss: 'drink (polite)',
          glossBn: 'পান করি',
          role: 'verb',
          rule: 'Polite -요 (haeyo) ending verb at the sentence end.',
          ruleBn: 'ভদ্র -요 সমাপ্তিযুক্ত ক্রিয়া।',
        },
      ],
    },
    {
      id: 'ko-gx-2',
      title: 'Polite Request 주세요',
      titleBn: 'ভদ্র অনুরোধ (주세요)',
      cefr: 'A1',
      phrase: '물 좀 주세요.',
      transliteration: 'Mul jom juseyo.',
      literalMeaning: 'Water + a little + please give.',
      literalMeaningBn: 'পানি + একটু + দয়া করে দিন।',
      naturalMeaning: 'Please give me some water.',
      naturalMeaningBn: 'দয়া করে আমাকে একটু পানি দিন।',
      usageTip:
        'Adding "좀" (a little) before "주세요" makes Korean requests sound warm and natural.',
      usageTipBn:
        '"주세요" এর আগে "좀" (একটু) বসালে অনুরোধ অনেক মিষ্টি ও স্বাভাবিক শোনায়।',
      tokens: [
        {
          text: '물',
          romanized: 'mul',
          gloss: 'water',
          glossBn: 'পানি',
          role: 'object',
          rule: 'Requested noun placed first in casual-polite requests.',
          ruleBn: 'কাঙ্ক্ষিত বস্তুর নাম।',
        },
        {
          text: '좀',
          romanized: 'jom',
          gloss: 'a little / please',
          glossBn: 'একটু',
          role: 'modifier',
          rule: 'Short for 조금; softens a request.',
          ruleBn: 'অনুরোধ নরম করার শব্দ।',
        },
        {
          text: '주세요',
          romanized: 'juseyo',
          gloss: 'please give',
          glossBn: 'দয়া করে দিন',
          role: 'polite',
          rule: 'Honorific request form of 주다 (to give).',
          ruleBn: 'ভদ্র অনুরোধমূলক ক্রিয়া।',
        },
      ],
    },
  ],
  de: [
    {
      id: 'de-gx-1',
      title: 'German V2 Verb Rule',
      titleBn: 'জার্মান দ্বিতীয়-অবস্থান ক্রিয়া নিয়ম',
      cefr: 'A1',
      phrase: 'Heute trinke ich einen Kaffee.',
      literalMeaning: 'Today + drink + I + a coffee.',
      literalMeaningBn: 'আজ + পান করি + আমি + একটি কফি।',
      naturalMeaning: 'Today I am drinking a coffee.',
      naturalMeaningBn: 'আজ আমি একটি কফি পান করছি।',
      usageTip:
        'In German statements, the conjugated verb ALWAYS sits in position 2—so when "Heute" moves first, "ich" moves after "trinke".',
      usageTipBn:
        'জার্মান বাক্যে মূল ক্রিয়া সর্বদা ২য় অবস্থানে থাকে; শুরুতে সময় বসলে কর্তা ক্রিয়ার পরে যায়।',
      tokens: [
        {
          text: 'Heute',
          gloss: 'Today',
          glossBn: 'আজ',
          role: 'modifier',
          rule: 'Time adverb in Position 1 for emphasis.',
          ruleBn: 'গুরুত্ব দিতে ১ম অবস্থানে বসা সময় পদ।',
        },
        {
          text: 'trinke',
          gloss: 'drink',
          glossBn: 'পান করি',
          role: 'verb',
          rule: 'Conjugated verb locked in Position 2 (V2 rule).',
          ruleBn: 'V2 নিয়ম অনুযায়ী ২য় অবস্থানে বসা ক্রিয়া।',
        },
        {
          text: 'ich',
          gloss: 'I',
          glossBn: 'আমি',
          role: 'subject',
          rule: 'Subject moves to Position 3 whenever Position 1 is occupied.',
          ruleBn: '১ম অবস্থান দখল থাকায় কর্তা ৩য় স্থানে এসেছে।',
        },
        {
          text: 'einen Kaffee',
          gloss: 'a coffee (acc.)',
          glossBn: 'একটি কফি',
          role: 'object',
          rule: 'Masculine noun in accusative case uses "einen".',
          ruleBn: 'কর্মকারকে পুংলিঙ্গের জন্য "einen" ব্যবহৃত হয়েছে।',
        },
      ],
    },
  ],
  fr: [
    {
      id: 'fr-gx-1',
      title: 'Polite French Conditional',
      titleBn: 'ফরাসিতে ভদ্র অনুরোধ',
      cefr: 'A1',
      phrase: "Je voudrais un croissant, s'il vous plaît.",
      literalMeaning: 'I + would like + a croissant + if it pleases you.',
      literalMeaningBn: 'আমি + চাইব + একটি ক্রোয়াসাঁ + আপনার খুশি হলে।',
      naturalMeaning: 'I would like a croissant, please.',
      naturalMeaningBn: 'দয়া করে আমাকে একটি ক্রোয়াসাঁ দিন।',
      usageTip:
        'Always use "Je voudrais" (I would like) instead of "Je veux" (I want) in French bakeries and cafés.',
      usageTipBn:
        'ফরাসি বেকারি বা ক্যাফেতে "Je veux" এর বদলে সবসময় "Je voudrais" বলবেন।',
      tokens: [
        {
          text: 'Je',
          gloss: 'I',
          glossBn: 'আমি',
          role: 'subject',
          rule: 'First-person singular subject pronoun.',
          ruleBn: 'প্রথম পুরুষ একবচন কর্তা।',
        },
        {
          text: 'voudrais',
          gloss: 'would like',
          glossBn: 'চাইব',
          role: 'verb',
          rule: 'Conditional polite form of "vouloir" (to want).',
          ruleBn: '"vouloir" ক্রিয়ার ভদ্র রূপ।',
        },
        {
          text: 'un croissant',
          gloss: 'a croissant',
          glossBn: 'একটি ক্রোয়াসাঁ',
          role: 'object',
          rule: 'Masculine indefinite article "un" + noun.',
          ruleBn: 'পুংলিঙ্গ নির্দেশক + বস্তু।',
        },
        {
          text: "s'il vous plaît",
          gloss: 'please',
          glossBn: 'দয়া করে',
          role: 'polite',
          rule: 'Formal polite closing ("if it pleases you").',
          ruleBn: 'আনুষ্ঠানিক ও ভদ্র অনুরোধের প্রকাশ।',
        },
      ],
    },
  ],
};

function makeStoryForCourse(courseId: CourseId): InteractiveStory[] {
  const templates: Record<CourseId, InteractiveStory[]> = {
    'en-mastery': [
      {
        id: 'enm-story-1',
        courseId: 'en-mastery',
        title: 'The Rainy Train Station',
        titleBn: 'বৃষ্টির দিনে ট্রেন স্টেশন',
        subtitle: 'Asking polite directions in London',
        subtitleBn: 'লন্ডন স্টেশনে ভদ্রভাবে পথ জিজ্ঞাসা',
        cefr: 'A1',
        xpReward: 25,
        icon: '🚆',
        lines: [
          {
            id: 'l1',
            speaker: 'Amina',
            speakerAvatar: '🎒',
            targetText: 'Excuse me, could you tell me which platform goes to Oxford?',
            translationEn: 'Excuse me, could you tell me which platform goes to Oxford?',
            translationBn: 'মাফ করবেন, অক্সফোর্ডগামী ট্রেন কোন প্ল্যাটফর্মে ছাড়বে বলতে পারবেন?',
            keyWords: [
              { word: 'Excuse me', meaningEn: 'polite opener', meaningBn: 'মাফ করবেন' },
              { word: 'platform', meaningEn: 'train boarding area', meaningBn: 'প্ল্যাটফর্ম' },
            ],
          },
          {
            id: 'l2',
            speaker: 'Station Officer',
            speakerAvatar: '🧑‍✈️',
            isUserSide: true,
            targetText: 'Certainly! Platform four is just past the coffee shop on your left.',
            translationEn: 'Certainly! Platform four is just past the coffee shop on your left.',
            translationBn: 'অবশ্যই! আপনার বাম দিকে কফি শপ পার হয়েই চার নম্বর প্ল্যাটফর্ম।',
            keyWords: [
              { word: 'Certainly', meaningEn: 'sure / of course', meaningBn: 'অবশ্যই' },
              { word: 'just past', meaningEn: 'right beyond', meaningBn: 'ঠিক পার হয়েই' },
            ],
            questionAfter: {
              promptEn: 'Where is Platform 4 located?',
              promptBn: 'চার নম্বর প্ল্যাটফর্মটি কোথায়?',
              optionsEn: [
                'Past the coffee shop on the left',
                'Outside the main exit on the right',
                'Upstairs next to the ticket desk',
              ],
              optionsBn: [
                'বাম দিকে কফি শপের ঠিক পরেই',
                'ডান দিকের মূল গেটের বাইরে',
                'উপরতলায় টিকিট কাউন্টারের পাশে',
              ],
              correctIndex: 0,
              explanationEn: 'The officer said Platform 4 is just past the coffee shop on the left.',
              explanationBn: 'অফিসার বলেছেন এটি বাম দিকে কফি শপ পার হয়েই।',
            },
          },
          {
            id: 'l3',
            speaker: 'Amina',
            speakerAvatar: '🎒',
            targetText: 'Thank you so much! Have a wonderful afternoon.',
            translationEn: 'Thank you so much! Have a wonderful afternoon.',
            translationBn: 'অনেক ধন্যবাদ! আপনার বিকেলটি সুন্দর কাটুক।',
            keyWords: [
              { word: 'wonderful', meaningEn: 'very pleasant', meaningBn: 'চমৎকার / সুন্দর' },
            ],
          },
        ],
      },
      {
        id: 'enm-story-2',
        courseId: 'en-mastery',
        title: 'Coffee Before Class',
        titleBn: 'ক্লাসের আগে কফি বিরতি',
        subtitle: 'Ordering naturally with Filo',
        subtitleBn: 'স্বাভাবিক কথোপকথনে অর্ডার করা',
        cefr: 'A1',
        xpReward: 25,
        icon: '☕',
        lines: [
          {
            id: 'c1',
            speaker: 'Barista',
            speakerAvatar: '🧑‍🍳',
            isUserSide: true,
            targetText: 'Good morning! What can I get started for you today?',
            translationEn: 'Good morning! What can I get started for you today?',
            translationBn: 'সুপ্রভাত! আজ আপনার জন্য কী তৈরি করতে পারি?',
            keyWords: [
              { word: 'get started', meaningEn: 'prepare for you', meaningBn: 'তৈরি শুরু করা' },
            ],
          },
          {
            id: 'c2',
            speaker: 'Filo',
            speakerAvatar: '🦉',
            targetText: 'I would like an oat milk latte and a warm muffin, please.',
            translationEn: 'I would like an oat milk latte and a warm muffin, please.',
            translationBn: 'দয়া করে আমাকে একটি ওট মিল্ক লাতে ও একটি গরম মাফিন দিন।',
            keyWords: [
              { word: 'I would like', meaningEn: 'polite request', meaningBn: 'আমি নিতে চাই' },
            ],
            questionAfter: {
              promptEn: 'Which phrase makes the order polite?',
              promptBn: 'কোন শব্দগুচ্ছ অর্ডারটিকে ভদ্র করেছে?',
              optionsEn: ['I would like ... please', 'Give me right now', 'I take this'],
              optionsBn: ['I would like ... please', 'এখনই দাও', 'আমি নিই'],
              correctIndex: 0,
              explanationEn: '"I would like ... please" is the gold standard for polite café orders.',
              explanationBn: '"I would like ... please" হলো সবচেয়ে ভদ্র ও স্বাভাবিক রূপ।',
            },
          },
        ],
      },
    ],
    'en-spoken': [
      {
        id: 'ens-story-1',
        courseId: 'en-spoken',
        title: 'First Day at University',
        titleBn: 'বিশ্ববিদ্যালয়ে প্রথম দিন',
        subtitle: 'Introducing yourself confidently',
        subtitleBn: 'আত্মবিশ্বাসের সাথে নিজের পরিচয় দেওয়া',
        cefr: 'A1',
        xpReward: 25,
        icon: '🎓',
        lines: [
          {
            id: 'u1',
            speaker: 'Tariq',
            speakerAvatar: '🧑‍🎓',
            targetText: 'Hi there! Is this seat taken?',
            translationEn: 'Hi there! Is this seat taken?',
            translationBn: 'হ্যালো! এই আসনটি কি খালি আছে?',
            keyWords: [
              { word: 'seat taken', meaningEn: 'occupied by someone', meaningBn: 'কেউ বসে আছে কি' },
            ],
          },
          {
            id: 'u2',
            speaker: 'Maya',
            speakerAvatar: '👩‍💻',
            isUserSide: true,
            targetText: 'Not at all! Please go ahead. Are you new in this department?',
            translationEn: 'Not at all! Please go ahead. Are you new in this department?',
            translationBn: 'একদমই না! বসুন। আপনি কি এই বিভাগে নতুন?',
            keyWords: [
              { word: 'Not at all', meaningEn: 'no problem', meaningBn: 'একদমই না' },
              { word: 'go ahead', meaningEn: 'feel free to proceed', meaningBn: 'বসুন / এগিয়ে যান' },
            ],
            questionAfter: {
              promptEn: 'What does "Not at all!" mean here?',
              promptBn: 'এখানে "Not at all!" বলতে কী বোঝানো হয়েছে?',
              optionsEn: [
                'No, the seat is completely free',
                'Yes, someone is sitting here',
                'I am leaving soon',
              ],
              optionsBn: [
                'না, আসনটি একদম খালি আছে',
                'হ্যাঁ, এখানে একজন বসেছেন',
                'আমি এখনই চলে যাচ্ছি',
              ],
              correctIndex: 0,
              explanationEn: 'Maya warmly welcomes Tariq to take the free seat.',
              explanationBn: 'মায়া হাসিমুখে তারিককে খালি আসনে বসতে বললেন।',
            },
          },
          {
            id: 'u3',
            speaker: 'Tariq',
            speakerAvatar: '🧑‍🎓',
            targetText: 'Yes, I am from Dhaka and I am excited to practice speaking!',
            translationEn: 'Yes, I am from Dhaka and I am excited to practice speaking!',
            translationBn: 'হ্যাঁ, আমি ঢাকা থেকে এসেছি এবং ইংরেজিতে কথা বলার অনুশীলন করতে আগ্রহী!',
            keyWords: [{ word: 'excited', meaningEn: 'enthusiastic', meaningBn: 'উৎসাহী' }],
          },
        ],
      },
    ],
    es: [
      {
        id: 'es-story-1',
        courseId: 'es',
        title: 'Un Café en Madrid',
        titleBn: 'মাদ্রিদের একটি ক্যাফেতে',
        subtitle: 'Ordering breakfast like a local',
        subtitleBn: 'স্থানীয়দের মতো সকালের নাস্তা অর্ডার',
        cefr: 'A1',
        xpReward: 25,
        icon: '🥐',
        lines: [
          {
            id: 'es1',
            speaker: 'Mateo',
            speakerAvatar: '🧑',
            targetText: '¡Buenos días! Quisiera un café con leche, por favor.',
            translationEn: 'Good morning! I would like a coffee with milk, please.',
            translationBn: 'সুপ্রভাত! দয়া করে আমাকে একটি দুধ-কফি দিন।',
            keyWords: [
              { word: 'Buenos días', meaningEn: 'Good morning', meaningBn: 'সুপ্রভাত' },
              { word: 'con leche', meaningEn: 'with milk', meaningBn: 'দুধসহ' },
            ],
          },
          {
            id: 'es2',
            speaker: 'Camarera',
            speakerAvatar: '👩‍🍳',
            isUserSide: true,
            targetText: '¡Claro! ¿Para tomar aquí o para llevar?',
            translationEn: 'Of course! To drink here or to go?',
            translationBn: 'অবশ্যই! এখানে বসে খাবেন নাকি সাথে নিয়ে যাবেন?',
            keyWords: [
              { word: 'para llevar', meaningEn: 'to go / takeaway', meaningBn: 'সাথে নেওয়া' },
            ],
            questionAfter: {
              promptEn: 'What does "¿para llevar?" ask?',
              promptBn: '"¿para llevar?" দিয়ে কী জিজ্ঞাসা করা হয়েছে?',
              optionsEn: ['If you want it takeaway', 'If you want sugar', 'If you have cash'],
              optionsBn: ['সাথে নিয়ে যাবেন কি না', 'চিনি চান কি না', 'খুচরা আছে কি না'],
              correctIndex: 0,
              explanationEn: '"Para llevar" literally means "for carrying / to go".',
              explanationBn: '"Para llevar" মানে সাথে নিয়ে যাওয়া (Takeaway)।',
            },
          },
          {
            id: 'es3',
            speaker: 'Mateo',
            speakerAvatar: '🧑',
            targetText: 'Para tomar aquí, gracias. ¡La cuenta cuando pueda!',
            translationEn: 'To have here, thank you. The bill when you can!',
            translationBn: 'এখানেই খাব, ধন্যবাদ। সময় হলে বিলটা দেবেন!',
            keyWords: [{ word: 'la cuenta', meaningEn: 'the bill', meaningBn: 'বিল' }],
          },
        ],
      },
    ],
    ar: [
      {
        id: 'ar-story-1',
        courseId: 'ar',
        title: 'في السوق القديم',
        titleBn: 'পুরোনো বাজারে',
        subtitle: 'Greeting & buying fresh fruit',
        subtitleBn: 'আরবিতে শুভেচ্ছা ও ফল কেনা',
        cefr: 'A1',
        xpReward: 25,
        icon: '🌴',
        lines: [
          {
            id: 'ar1',
            speaker: 'Zayd',
            speakerAvatar: '🧔',
            targetText: 'السَّلَامُ عَلَيْكُمْ، بِكَمْ هٰذَا التُّفَّاحُ؟',
            transliteration: 'As-salāmu ʿalaykum, bikam hādhā at-tuffāḥ?',
            translationEn: 'Peace be upon you, how much are these apples?',
            translationBn: 'আসসালামু আলাইকুম, এই আপেলগুলোর দাম কত?',
            keyWords: [
              { word: 'بِكَمْ', meaningEn: 'how much?', meaningBn: 'কত দাম?' },
              { word: 'التُّفَّاحُ', meaningEn: 'apples', meaningBn: 'আপেল' },
            ],
          },
          {
            id: 'ar2',
            speaker: 'Merchant',
            speakerAvatar: '🧺',
            isUserSide: true,
            targetText: 'وَعَلَيْكُمُ السَّلَامُ! عَشَرَةُ رِيَالَاتٍ لِلْكِيلُو.',
            transliteration: 'Wa-ʿalaykumu s-salām! ʿAsharatu riyālātin lil-kīlū.',
            translationEn: 'And peace be upon you! Ten riyals per kilo.',
            translationBn: 'ওয়া আলাইকুমুস সালাম! প্রতি কেজি দশ রিয়াল।',
            keyWords: [{ word: 'عَشَرَةُ', meaningEn: 'ten', meaningBn: 'দশ' }],
            questionAfter: {
              promptEn: 'Which Arabic phrase asks for the price?',
              promptBn: 'কোন আরবি শব্দ দিয়ে দাম জিজ্ঞাসা করা হয়?',
              optionsEn: ['بِكَمْ (bikam)', 'أَيْنَ (ayna)', 'شُكْرًا (shukran)'],
              optionsBn: ['بِكَمْ (বিকাম)', 'أَيْنَ (আইনা)', 'شُكْرًا (শুকরান)'],
              correctIndex: 0,
              explanationEn: 'بِكَمْ (bikam) means "how much does it cost?".',
              explanationBn: 'بِكَمْ (বিকাম) মানে "দাম কত?"।',
            },
          },
        ],
      },
    ],
    ja: [
      {
        id: 'ja-story-1',
        courseId: 'ja',
        title: '東京のカフェで',
        titleBn: 'টোকিওর একটি ক্যাফেতে',
        subtitle: 'Ordering green tea politely',
        subtitleBn: 'জাপানিতে ভদ্রভাবে চা অর্ডার',
        cefr: 'A1',
        xpReward: 25,
        icon: '🍵',
        lines: [
          {
            id: 'ja1',
            speaker: 'Kenji',
            speakerAvatar: '🧑‍🎨',
            targetText: 'すみません、あたたかい おちゃを ください。',
            transliteration: 'Sumimasen, atatakai ocha o kudasai.',
            translationEn: 'Excuse me, please give me hot green tea.',
            translationBn: 'মাফ করবেন, দয়া করে এক কাপ গরম চা দিন।',
            keyWords: [
              { word: 'あたたかい', meaningEn: 'warm / hot', meaningBn: 'গরম' },
              { word: 'おちゃ', meaningEn: 'green tea', meaningBn: 'চা' },
            ],
          },
          {
            id: 'ja2',
            speaker: 'Staff',
            speakerAvatar: '👘',
            isUserSide: true,
            targetText: 'はい、かしこまりました。おまちください。',
            transliteration: 'Hai, kashikomarimashita. Omachi kudasai.',
            translationEn: 'Yes, certainly. Please wait a moment.',
            translationBn: 'জ্বী, অবশ্যই। অনুগ্রহ করে একটু অপেক্ষা করুন।',
            keyWords: [
              { word: 'かしこまりました', meaningEn: 'certainly (very polite)', meaningBn: 'অবশ্যই' },
            ],
            questionAfter: {
              promptEn: 'What does "おちゃを ください" mean?',
              promptBn: '"おちゃを ください" এর অর্থ কী?',
              optionsEn: [
                'Green tea, please',
                'Where is the station?',
                'Nice to meet you',
              ],
              optionsBn: ['দয়া করে চা দিন', 'স্টেশন কোথায়?', 'পরিচিত হয়ে ভালো লাগল'],
              correctIndex: 0,
              explanationEn: 'Noun + を ください is the essential ordering pattern in Japanese.',
              explanationBn: 'বস্তুর নাম + を ください দিয়ে জাপানিতে যেকোনো জিনিস চাওয়া হয়।',
            },
          },
        ],
      },
    ],
    ko: [
      {
        id: 'ko-story-1',
        courseId: 'ko',
        title: '서울의 서점',
        titleBn: 'সিউলের বইয়ের দোকানে',
        subtitle: 'Asking politely in Hangul',
        subtitleBn: 'কোরিয়ান ভাষায় ভদ্রভাবে কথা বলা',
        cefr: 'A1',
        xpReward: 25,
        icon: '📚',
        lines: [
          {
            id: 'ko1',
            speaker: 'Minji',
            speakerAvatar: '👩',
            targetText: '안녕하세요! 한국어 책 있어요?',
            transliteration: 'Annyeonghaseyo! Hangugeo chaek isseoyo?',
            translationEn: 'Hello! Do you have Korean language books?',
            translationBn: 'হ্যালো! আপনাদের কাছে কোরিয়ান ভাষার বই আছে কি?',
            keyWords: [
              { word: '책', meaningEn: 'book', meaningBn: 'বই' },
              { word: '있어요?', meaningEn: 'do you have?', meaningBn: 'আছে কি?' },
            ],
          },
          {
            id: 'ko2',
            speaker: 'Clerk',
            speakerAvatar: '🧑‍💼',
            isUserSide: true,
            targetText: '네, 여기 있어요! 천천히 보세요.',
            transliteration: 'Ne, yeogi isseoyo! Cheoncheonhi boseyo.',
            translationEn: 'Yes, right here! Please take your time looking.',
            translationBn: 'হ্যাঁ, এই যে এখানে আছে! আরাম করে দেখুন।',
            keyWords: [{ word: '여기', meaningEn: 'here', meaningBn: 'এখানে' }],
            questionAfter: {
              promptEn: 'What does "여기 있어요" mean?',
              promptBn: '"여기 있어요" বলতে কী বোঝায়?',
              optionsEn: ['It is right here', 'It is sold out', 'How much is it?'],
              optionsBn: ['এখানেই আছে', 'বিক্রি হয়ে গেছে', 'দাম কত?'],
              correctIndex: 0,
              explanationEn: '여기 (here) + 있어요 (exists/is) means "Here it is".',
              explanationBn: '여기 মানে এখানে এবং 있어요 মানে আছে।',
            },
          },
        ],
      },
    ],
    de: [
      {
        id: 'de-story-1',
        courseId: 'de',
        title: 'In der Bäckerei',
        titleBn: 'জার্মান বেকারিতে',
        subtitle: 'Fresh bread & polite greetings',
        subtitleBn: 'বেকারিতে ভদ্রভাবে অর্ডার',
        cefr: 'A1',
        xpReward: 25,
        icon: '🥨',
        lines: [
          {
            id: 'de1',
            speaker: 'Lukas',
            speakerAvatar: '🧑',
            targetText: 'Guten Morgen! Ich hätte gern eine Brezel, bitte.',
            translationEn: 'Good morning! I would like a pretzel, please.',
            translationBn: 'সুপ্রভাত! দয়া করে আমাকে একটি ব্রেজেল দিন।',
            keyWords: [
              { word: 'hätte gern', meaningEn: 'would like', meaningBn: 'নিতে চাই' },
            ],
          },
          {
            id: 'de2',
            speaker: 'Bäckerin',
            speakerAvatar: '👩‍🍳',
            isUserSide: true,
            targetText: 'Gern! Sonst noch etwas? Ein Kaffee vielleicht?',
            translationEn: 'Gladly! Anything else? A coffee perhaps?',
            translationBn: 'অবশ্যই! আর কিছু লাগবে? একটি কফি নেবেন কি?',
            keyWords: [
              { word: 'Sonst noch etwas?', meaningEn: 'Anything else?', meaningBn: 'আর কিছু?' },
            ],
            questionAfter: {
              promptEn: 'Which phrase means "Anything else?"',
              promptBn: '"আর কিছু লাগবে কি?" জার্মান ভাষায় কীভাবে বলে?',
              optionsEn: ['Sonst noch etwas?', 'Guten Morgen!', 'Vielen Dank!'],
              optionsBn: ['Sonst noch etwas?', 'Guten Morgen!', 'Vielen Dank!'],
              correctIndex: 0,
              explanationEn: 'Shopkeepers in Germany ask "Sonst noch etwas?" after every item.',
              explanationBn: 'জার্মান দোকানে প্রতিটি অর্ডারের পর "Sonst noch etwas?" জিজ্ঞাসা করা হয়।',
            },
          },
        ],
      },
    ],
    fr: [
      {
        id: 'fr-story-1',
        courseId: 'fr',
        title: 'À la Boulangerie',
        titleBn: 'প্যারিসের বেকারিতে',
        subtitle: 'Polite French bakery etiquette',
        subtitleBn: 'ফরাসি বেকারিতে ভদ্র কথোপকথন',
        cefr: 'A1',
        xpReward: 25,
        icon: '🥖',
        lines: [
          {
            id: 'fr1',
            speaker: 'Camille',
            speakerAvatar: '👧',
            targetText: "Bonjour Madame ! Je voudrais une baguette, s'il vous plaît.",
            translationEn: 'Hello Ma’am! I would like a baguette, please.',
            translationBn: 'নমস্কার ম্যাডাম! দয়া করে আমাকে একটি বাগেট দিন।',
            keyWords: [{ word: 'Bonjour', meaningEn: 'Hello', meaningBn: 'শুভ দিন / হ্যালো' }],
          },
          {
            id: 'fr2',
            speaker: 'Boulangère',
            speakerAvatar: '👩‍🍳',
            isUserSide: true,
            targetText: 'Voici votre baguette toute chaude. Bonne journée !',
            translationEn: 'Here is your warm baguette. Have a lovely day!',
            translationBn: 'এই নিন আপনার গরম বাগেট। আপনার দিনটি শুভ হোক!',
            keyWords: [
              { word: 'Bonne journée', meaningEn: 'Have a good day', meaningBn: 'দিনটি শুভ হোক' },
            ],
            questionAfter: {
              promptEn: 'What should you always say first in a French shop?',
              promptBn: 'ফরাসি দোকানে ঢুকেই প্রথমে কী বলা উচিত?',
              optionsEn: ['Bonjour!', 'Au revoir!', 'Merci beaucoup!'],
              optionsBn: ['Bonjour!', 'Au revoir!', 'Merci beaucoup!'],
              correctIndex: 0,
              explanationEn: 'Starting with "Bonjour" is essential etiquette across France.',
              explanationBn: 'ফ্রান্সে কথা শুরুর আগে অবশ্যই "Bonjour" বলতে হয়।',
            },
          },
        ],
      },
    ],
  };

  return templates[courseId] || templates['en-mastery'];
}

export function getStoriesForCourse(courseId: CourseId): InteractiveStory[] {
  return makeStoryForCourse(courseId);
}

export function getGrammarDecksForCourse(courseId: CourseId): GrammarXRayDeckItem[] {
  return GRAMMAR_XRAY_DATA[courseId] || GRAMMAR_XRAY_DATA['en-mastery'];
}

export const ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  {
    id: 'cafe',
    icon: '☕',
    cefr: 'A1',
    titleEn: 'Morning Café Order',
    titleBn: 'সকালের ক্যাফেতে অর্ডার',
    contextEn: 'You are ordering a drink and snack from a friendly neighborhood barista.',
    contextBn: 'আপনি একটি ক্যাফেতে বারিস্তার কাছ থেকে পানীয় ও নাস্তা অর্ডার করছেন।',
    partnerName: 'Barista Leo',
    openingByCourse: {
      'en-mastery': {
        target: 'Good morning! Welcome to VerbaBloom Café. What can I prepare for you today?',
        translationEn: 'Good morning! Welcome to VerbaBloom Café. What can I prepare for you today?',
        translationBn: 'সুপ্রভাত! ভার্বাব্লুম ক্যাফেতে স্বাগতম। আজ আপনার জন্য কী তৈরি করব?',
        suggestions: [
          'Could I have a hot coffee, please?',
          'I would like green tea and a croissant.',
          'What pastry do you recommend?',
        ],
      },
      'en-spoken': {
        target: 'Hey there! Welcome in. Looking for coffee, tea, or something sweet today?',
        translationEn: 'Hey there! Welcome in. Looking for coffee, tea, or something sweet today?',
        translationBn: 'হ্যালো! ভেতরে আসুন। আজ কফি, চা, নাকি মিষ্টি কিছু নিতে চান?',
        suggestions: [
          "I'd like a cup of hot tea, please.",
          'Could I get an iced coffee?',
          'Just a bottle of water, thanks.',
        ],
      },
      es: {
        target: '¡Buenos días! Bienvenido al café. ¿Qué desea tomar hoy?',
        translationEn: 'Good morning! Welcome to the café. What would you like to have today?',
        translationBn: 'সুপ্রভাত! ক্যাফেতে স্বাগতম। আজ কী খেতে বা পান করতে চান?',
        suggestions: [
          'Quisiera un café con leche, por favor.',
          'Un té verde y un croissant, gracias.',
          '¿Tiene agua mineral?',
        ],
      },
      ar: {
        target: 'صَبَاحُ الْخَيْرِ! أَهْلًا بِكَ فِي الْمَقْهَى. مَاذَا تُحِبُّ أَنْ تَطْلُبَ؟',
        transliteration: 'Ṣabāḥu l-khayr! Ahlan bika fī l-maqhā. Mādhā tuḥibbu an taṭlub?',
        translationEn: 'Good morning! Welcome to the café. What would you like to order?',
        translationBn: 'সুপ্রভাত! ক্যাফেতে স্বাগতম। আপনি কী অর্ডার করতে চান?',
        suggestions: [
          'أُرِيدُ قَهْوَةً سَاخِنَةً مِنْ فَضْلِكَ',
          'شَايًا بِالنَّعْنَاعِ مِنْ فَضْلِكَ',
          'بِكَمْ هٰذَا؟',
        ],
      },
      ja: {
        target: 'おはようございます！いらっしゃいませ。ごちゅうもんは おきまりですか？',
        transliteration: 'Ohayō gozaimasu! Irasshaimase. Gochūmon wa okimari desu ka?',
        translationEn: 'Good morning! Welcome. Have you decided on your order?',
        translationBn: 'সুপ্রভাত! স্বাগতম। আপনি কি আপনার অর্ডার ঠিক করেছেন?',
        suggestions: [
          'コーヒーを ひとつ ください。',
          'あたたかい おちゃを おねがいします。',
          'おすすめは なんですか？',
        ],
      },
      ko: {
        target: '안녕하세요! 어서 오세요. 어떤 음료로 드릴까요?',
        transliteration: 'Annyeonghaseyo! Eoseo oseyo. Eotteon eumnyoro deurilkkayo?',
        translationEn: 'Hello! Welcome. Which drink may I make for you?',
        translationBn: 'হ্যালো! স্বাগতম। কোন পানীয়টি তৈরি করে দেব?',
        suggestions: [
          '따뜻한 커피 한 잔 주세요.',
          '물 좀 주세요.',
          '녹차 있어요?',
        ],
      },
      de: {
        target: 'Guten Morgen! Willkommen im Café. Was möchten Sie heute bestellen?',
        translationEn: 'Good morning! Welcome to the café. What would you like to order today?',
        translationBn: 'সুপ্রভাত! ক্যাফেতে স্বাগতম। আজ আপনি কী অর্ডার করতে চান?',
        suggestions: [
          'Ich hätte gern einen Kaffee, bitte.',
          'Eine Brezel und einen Tee, bitte.',
          'Was kostet das?',
        ],
      },
      fr: {
        target: 'Bonjour ! Bienvenue au café. Que puis-je vous servir aujourd’hui ?',
        translationEn: 'Hello! Welcome to the café. What may I serve you today?',
        translationBn: 'নমস্কার! ক্যাফেতে স্বাগতম। আজ আপনাকে কী পরিবেশন করতে পারি?',
        suggestions: [
          "Je voudrais un café, s'il vous plaît.",
          "Un croissant et un thé, s'il vous plaît.",
          "C'est combien ?",
        ],
      },
    },
  },
  {
    id: 'station',
    icon: '🚉',
    cefr: 'A1+',
    titleEn: 'Train Station & Directions',
    titleBn: 'রেলস্টেশন ও পথনির্দেশ',
    contextEn: 'Ask a station guide about departure platforms, tickets, and arrival times.',
    contextBn: 'স্টেশনের গাইডের কাছে প্ল্যাটফর্ম, টিকিট ও সময় সম্পর্কে জিজ্ঞাসা করুন।',
    partnerName: 'Guide Samira',
    openingByCourse: {
      'en-mastery': {
        target: 'Hello! Need help finding a platform or buying a train ticket?',
        translationEn: 'Hello! Need help finding a platform or buying a train ticket?',
        translationBn: 'হ্যালো! প্ল্যাটফর্ম খুঁজে পেতে বা টিকিট কিনতে কোনো সাহায্য লাগবে?',
        suggestions: [
          'Where is the ticket counter, please?',
          'When does the next train leave?',
          'Does this train stop downtown?',
        ],
      },
      'en-spoken': {
        target: 'Hi there! Looking for a platform or checking the departure schedule?',
        translationEn: 'Hi there! Looking for a platform or checking the departure schedule?',
        translationBn: 'হ্যালো! আপনি কি প্ল্যাটফর্ম খুঁজছেন নাকি ট্রেনের সময়সূচি দেখছেন?',
        suggestions: [
          'Which platform goes to the airport?',
          'Could you show me on the map?',
          'How long does the ride take?',
        ],
      },
      es: {
        target: '¡Hola! ¿Necesita ayuda para encontrar su andén o comprar un billete?',
        translationEn: 'Hello! Do you need help finding your platform or buying a ticket?',
        translationBn: 'হ্যালো! প্ল্যাটফর্ম খুঁজতে বা টিকিট কিনতে সাহায্য লাগবে কি?',
        suggestions: [
          '¿Dónde está la estación central?',
          'Un billete para Madrid, por favor.',
          '¿A qué hora sale el tren?',
        ],
      },
      ar: {
        target: 'مَرْحَبًا! هَلْ تَبْحَثُ عَنِ الرَّصِيفِ أَوْ تَذْكِرَةِ الْقِطَارِ؟',
        transliteration: 'Marḥaban! Hal tabḥathu ʿani r-raṣīfi aw tadhkarati l-qiṭār?',
        translationEn: 'Hello! Are you looking for the platform or a train ticket?',
        translationBn: 'হ্যালো! আপনি কি প্ল্যাটফর্ম নাকি ট্রেনের টিকিট খুঁজছেন?',
        suggestions: [
          'أَيْنَ مَحَطَّةُ الْقِطَارِ؟',
          'تَذْكِرَةً وَاحِدَةً مِنْ فَضْلِكَ',
          'شُكْرًا جَزِيلًا',
        ],
      },
      ja: {
        target: 'こんにちは！えきの プラットフォームを おさがしですか？',
        transliteration: 'Konnichiwa! Eki no purattofōmu o osagashi desu ka?',
        translationEn: 'Hello! Are you looking for a station platform?',
        translationBn: 'হ্যালো! আপনি কি স্টেশনের প্ল্যাটফর্ম খুঁজছেন?',
        suggestions: [
          'きっぷうりばは どこですか？',
          'つぎの でんしゃは なんじですか？',
          'ありがとうございます。',
        ],
      },
      ko: {
        target: '안녕하세요! 기차역 승강장이나 표를 찾고 계신가요?',
        transliteration: 'Annyeonghaseyo! Gichayeok seunggangjang-ina pyo-reul chatgo gyesingayo?',
        translationEn: 'Hello! Are you looking for the train platform or a ticket?',
        translationBn: 'হ্যালো! আপনি কি ট্রেনের প্ল্যাটফর্ম বা টিকিট খুঁজছেন?',
        suggestions: [
          '지하철역이 어디예요?',
          '표 한 장 주세요.',
          '감사합니다!',
        ],
      },
      de: {
        target: 'Hallo! Kann ich Ihnen mit dem Gleis oder der Fahrkarte helfen?',
        translationEn: 'Hello! Can I help you with the platform or train ticket?',
        translationBn: 'হ্যালো! প্ল্যাটফর্ম বা ট্রেনের টিকিট নিয়ে সাহায্য করতে পারি?',
        suggestions: [
          'Wo ist der Bahnhof, bitte?',
          'Wann fährt der nächste Zug?',
          'Eine Fahrkarte, bitte.',
        ],
      },
      fr: {
        target: 'Bonjour ! Vous cherchez votre quai ou un billet de train ?',
        translationEn: 'Hello! Are you looking for your platform or a train ticket?',
        translationBn: 'নমস্কার! আপনি কি প্ল্যাটফর্ম নাকি ট্রেনের টিকিট খুঁজছেন?',
        suggestions: [
          'Où est la gare centrale ?',
          "Un billet pour Paris, s'il vous plaît.",
          'Merci beaucoup !',
        ],
      },
    },
  },
  {
    id: 'intro',
    icon: '🤝',
    cefr: 'A2',
    titleEn: 'New Colleague Intro',
    titleBn: 'নতুন সহকর্মীর সাথে পরিচয়',
    contextEn: 'Meet a friendly international teammate and share hobbies & language goals.',
    contextBn: 'একজন নতুন আন্তর্জাতিক সহকর্মীর সাথে পরিচিত হোন এবং শখ ও লক্ষ্য নিয়ে কথা বলুন।',
    partnerName: 'Maya',
    openingByCourse: {
      'en-mastery': {
        target: 'Nice to meet you! How long have you been studying languages?',
        translationEn: 'Nice to meet you! How long have you been studying languages?',
        translationBn: 'আপনার সাথে পরিচিত হয়ে ভালো লাগল! আপনি কত দিন ধরে ভাষা শিখছেন?',
        suggestions: [
          'I practice every day for 10 minutes.',
          'Nice to meet you too! I enjoy reading.',
          'I am preparing for international study.',
        ],
      },
      'en-spoken': {
        target: 'Hey, glad to meet you! Where are you joining us from today?',
        translationEn: 'Hey, glad to meet you! Where are you joining us from today?',
        translationBn: 'হ্যালো, পরিচিত হয়ে দারুণ লাগল! আজ আপনি কোথা থেকে যোগ দিয়েছেন?',
        suggestions: [
          'I am from Dhaka, Bangladesh!',
          'Nice to meet you! I love learning English.',
          'What do you like to do on weekends?',
        ],
      },
      es: {
        target: '¡Mucho gusto! ¿De dónde eres y qué te gusta hacer?',
        translationEn: 'Nice to meet you! Where are you from and what do you like to do?',
        translationBn: 'পরিচিত হয়ে ভালো লাগল! আপনি কোথা থেকে এসেছেন এবং কী করতে ভালোবাসেন?',
        suggestions: [
          'Soy estudiante y me gusta leer.',
          '¡Mucho gusto también!',
          'Practico español todos los días.',
        ],
      },
      ar: {
        target: 'تَشَرَّفْنَا! مِنْ أَيْنَ أَنْتَ وَمَا هِوَايَتُكَ؟',
        transliteration: 'Tasharrafnā! Min ayna anta wa-mā hiwāyatuk?',
        translationEn: 'Honored to meet you! Where are you from and what is your hobby?',
        translationBn: 'পরিচিত হয়ে সম্মানিত হলাম! আপনি কোথা থেকে এসেছেন এবং আপনার শখ কী?',
        suggestions: [
          'أَنَا طَالِبٌ وَأُحِبُّ الْقِرَاءَةَ',
          'مَرْحَبًا، أَنَا بِخَيْرٍ شُكْرًا',
          'تَشَرَّفْنَا كَثِيرًا',
        ],
      },
      ja: {
        target: 'はじめまして！おしゅみは なんですか？',
        transliteration: 'Hajimemashite! Oshumi wa nan desu ka?',
        translationEn: 'Nice to meet you! What are your hobbies?',
        translationBn: 'পরিচিত হয়ে ভালো লাগল! আপনার শখ কী?',
        suggestions: [
          'どくしょと おんがくが すきです。',
          'まいにち にほんごを べんきょうします。',
          'よろしく おねがいします！',
        ],
      },
      ko: {
        target: '반가워요! 취미가 뭐예요?',
        transliteration: 'Bangawoyo! Chwimiga mwoyeyo?',
        translationEn: 'Nice to meet you! What is your hobby?',
        translationBn: 'পরিচিত হয়ে ভালো লাগল! আপনার শখ কী?',
        suggestions: [
          '저는 독서와 음악을 좋아해요.',
          '매일 한국어를 공부해요.',
          '만나서 반가워요!',
        ],
      },
      de: {
        target: 'Freut mich! Woher kommen Sie und was sind Ihre Hobbys?',
        translationEn: 'Nice to meet you! Where are you from and what are your hobbies?',
        translationBn: 'পরিচিত হয়ে ভালো লাগল! আপনি কোথা থেকে এসেছেন এবং আপনার শখ কী?',
        suggestions: [
          'Ich lerne jeden Tag Deutsch.',
          'Ich lese gern Bücher.',
          'Freut mich auch!',
        ],
      },
      fr: {
        target: 'Enchanté ! D’où venez-vous et quels sont vos loisirs ?',
        translationEn: 'Nice to meet you! Where are you from and what are your hobbies?',
        translationBn: 'পরিচিত হয়ে ভালো লাগল! আপনি কোথা থেকে এসেছেন এবং আপনার শখ কী?',
        suggestions: [
          'J’aime lire et voyager.',
          'J’étudie le français chaque jour.',
          'Enchanté aussi !',
        ],
      },
    },
  },
];
