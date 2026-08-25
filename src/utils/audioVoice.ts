import { AudioLanguage } from '../types/helmet';

export interface LanguageInfo {
  id: AudioLanguage;
  name: string;
  nativeName: string;
  code: string;
  bcp47: string;
  flag: string;
  dfPlayerFolder: string;
  region: string;
  samplePhrase: string;
}

export const SUPPORTED_LANGUAGES: LanguageInfo[] = [
  {
    id: 'te',
    name: 'Telugu (Andhra Pradesh)',
    nativeName: 'తెలుగు (ఆంధ్రప్రదేశ్ - AP Local Voice)',
    code: 'TE-AP',
    bcp47: 'te-IN',
    flag: '🇮🇳',
    dfPlayerFolder: '03_TELUGU_AP',
    region: 'Andhra Pradesh Thermal Power Stations (APGENCO / Dr. NTTPS / Simhadri / RTPP)',
    samplePhrase: 'హెచ్చరిక! స్మార్ట్‌షీల్డ్ భద్రతా వ్యవస్థ చురుగ్గా పనిచేస్తోంది. (ఆంధ్రప్రదేశ్)'
  },
  {
    id: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी (Hindi Voice Warning)',
    code: 'HI',
    bcp47: 'hi-IN',
    flag: '🇮🇳',
    dfPlayerFolder: '02_HINDI',
    region: 'NTPC North / Western Thermal Grid Stations',
    samplePhrase: 'स्मार्टशील्ड वॉयस सिस्टम सक्रिय है'
  },
  {
    id: 'en',
    name: 'English',
    nativeName: 'English (Indian / International Standard)',
    code: 'EN',
    bcp47: 'en-IN',
    flag: '🌐',
    dfPlayerFolder: '01_ENGLISH',
    region: 'Global / Central SCADA Intercom & Commissioning Standard',
    samplePhrase: 'SmartShield Voice System Active'
  }
];

export interface ScenarioVoicePrompt {
  en: string;
  hi: string;
  te: string;
  tePhonetic: string; // Phonetic English transliteration for reliable multilingual fallback
  hiPhonetic: string;
  dfPlayerTrack: string; // e.g. "001.mp3"
  buzzerToneFreq: number; // Hz for hardware buzzer simulation
  apLocationNote?: string;
}

export const SCENARIO_VOICE_PROMPTS: Record<string, ScenarioVoicePrompt> = {
  normal: {
    en: 'All safety parameters nominal. SmartShield protection active.',
    hi: 'सभी सुरक्षा पैरामीटर सामान्य हैं। स्मार्टशील्ड सुरक्षा सक्रिय है।',
    te: 'అన్ని భద్రతా పారామీటర్లు సాధారణంగా ఉన్నాయి. స్మార్ట్‌షీల్డ్ రక్షణ వ్యవస్థ చురుగ్గా పనిచేస్తోంది.',
    tePhonetic: 'Anni safety parameterlu saadhaaranangaa unnaayi. SmartShield rakshana vyavastha panichesthondi.',
    hiPhonetic: 'Sabhee surakshaa parameter saamaanya hain. SmartShield surakshaa sakriya hai.',
    dfPlayerTrack: '001_NOMINAL.mp3',
    buzzerToneFreq: 880,
    apLocationNote: 'APGENCO Routine Safety Patrol'
  },
  dust_hazard: {
    en: 'Warning! High coal dust concentration detected! Put on respirator mask immediately!',
    hi: 'चेतावनी! अत्यधिक कोयले की धूल का स्तर पहचाना गया है! तुरंत रेस्पिरेटर मास्क पहनें!',
    te: 'హెచ్చరిక! బొగ్గు డస్ట్ మరియు దుమ్ము ప్రమాదకర స్థాయికి చేరింది! వెంటనే రెస్పిరేటర్ మాస్క్ ధరించండి!',
    tePhonetic: 'Heccharika! Boggu dust mariyu dummu pramaadakara sthaayiki cherindi! Ventane respirator mask dharinchandi!',
    hiPhonetic: 'Chetaavanee! Athyadhik koyle kee dhool kaa star pehchaanaa gayaa hai! Turant respirator mask pehnen!',
    dfPlayerTrack: '002_COAL_DUST_MASK.mp3',
    buzzerToneFreq: 1400,
    apLocationNote: 'Dr. NTTPS Coal Handling Plant & Conveyor Gallery'
  },
  heat_stress: {
    en: 'Alert! Critical thermal stress in turbine hall! Evacuate high temperature zone immediately!',
    hi: 'सतर्कता! टरबाइन हॉल में अत्यधिक तापमान! तुरंत उच्च तापमान वाले क्षेत्र से बाहर निकलें!',
    te: 'అలర్ట్! టర్బైన్ హాల్ మరియు బాయిలర్ వద్ద అధిక ఉష్ణోగ్రత! వెంటనే చల్లని ప్రాంతానికి వెళ్లి నీరు తాగండి!',
    tePhonetic: 'Alert! Turbine hall mariyu boiler daggara adhika ushnogratha! Ventane challani praanthaaniki velli neeru thaagandi!',
    hiPhonetic: 'Satarkataa! Turbine hall mein athyadhik taapmaan! Turant ucch taapmaan vaale kshetr se baahar niklein!',
    dfPlayerTrack: '003_TURBINE_HEAT.mp3',
    buzzerToneFreq: 1200,
    apLocationNote: 'Rayalaseema RTPP 210MW/600MW Turbine Deck'
  },
  gas_leak: {
    en: 'Danger! Toxic carbon monoxide gas leak detected! Evacuate boiler duct immediately!',
    hi: 'खतरा! जहरीली कार्बन मोनोऑक्साइड गैस का रिसाव! बॉयलर डक्ट को तुरंत खाली करें!',
    te: 'ప్రమాదం! విషపూరిత కార్బన్ మోనాక్సైడ్ గ్యాస్ లీకేజీ! వెంటనే బాయిలర్ డక్ట్ ప్రదేశాన్ని ఖాళీ చేయండి!',
    tePhonetic: 'Pramaadam! Vishapooritha carbon monoxide gas leakage! Ventane boiler duct pradeshaanni khaalee cheyandi!',
    hiPhonetic: 'Khatra! Zehreeli carbon monoxide gas ka risaav! Boiler duct ko turant khaalee karein!',
    dfPlayerTrack: '004_TOXIC_CO_GAS.mp3',
    buzzerToneFreq: 1800,
    apLocationNote: 'Krishnapatnam SDSTPS Flue Gas & Boiler Duct'
  },
  fall_emergency: {
    en: 'Emergency! Worker fall detected! Transmitting SOS coordinates via LoRa network!',
    hi: 'आपातकाल! कामगार के गिरने का पता चला! लोरा नेटवर्क के माध्यम से एसओएस अलर्ट भेजा जा रहा है!',
    te: 'అత్యవసర పరిస్థితి! వ్యక్తి కింద పడిపోయినట్లు గుర్తించబడింది! లోరా ద్వారా ఎస్ఓఎస్ అలర్ట్ కంట్రోల్ రూమ్‌కు పంపబడింది!',
    tePhonetic: 'Athyavasara paristhithi! Vyakthi kinda padipoyinattu gurtinchabadindi! LoRa dwaaraa SOS alert control room ku pampabadindi!',
    hiPhonetic: 'Aapaatkaal! Kaamgaar ke girne kaa pataa chalaa! LoRa network ke maadhyam se SOS alert bhejaa jaa rahaa hai!',
    dfPlayerTrack: '005_MAN_DOWN_SOS.mp3',
    buzzerToneFreq: 2200,
    apLocationNote: 'Simhadri NTPC High-Rise Scaffolding & ESP Towers'
  },
  low_battery: {
    en: 'Battery level below fifteen percent. Please recharge helmet at plant locker dock.',
    hi: 'बैटरी पंद्रह प्रतिशत से कम है। कृपया हेलमेट को चार्जिंग डॉक पर चार्ज करें।',
    te: 'హెల్మెట్ బ్యాటరీ పదిహేను శాతం కంటే తగ్గింది. దయచేసి హెల్మెట్‌ను ఛార్జింగ్ డాక్‌లో ఛార్జ్ చేయండి.',
    tePhonetic: 'Helmet battery padhihenu shaatham kante thaggindi. Dayachesi helmet nu charging dock lo charge cheyandi.',
    hiPhonetic: 'Battery pandrah pratishat se kam hai. Kripaya helmet ko charging dock par charge karein.',
    dfPlayerTrack: '006_BATTERY_LOW.mp3',
    buzzerToneFreq: 600,
    apLocationNote: 'Shift Turnover / Charging Station'
  },
  heart_rate_fatigue: {
    en: 'Physiological warning! Elevated heart rate detected. Please take a mandatory hydration rest.',
    hi: 'शारीरिक चेतावनी! दिल की धड़कन असामान्य रूप से तेज है। कृपया तुरंत पानी पीकर विश्राम करें।',
    te: 'శారీరక హెచ్చరిక! గుండె కొట్టుకునే వేగం అధికంగా ఉంది. దయచేసి వెంటనే మంచినీరు తాగి కాసేపు విశ్రాంతి తీసుకోండి.',
    tePhonetic: 'Shaareeraka heccharika! Gunde kottukune vegam adhikamgaa undi. Dayachesi ventane manchineeru thaagi kaasepu vishraanthi theesukondi.',
    hiPhonetic: 'Shaareerik chetaavanee! Dil kee dhadkan asaamaanya roop se tez hai. Kripaya turant paanee peekar vishraam karein.',
    dfPlayerTrack: '007_CARDIAC_HYDRATE.mp3',
    buzzerToneFreq: 1050,
    apLocationNote: 'Boiler Top +42m Heat Recovery Zone'
  }
};

// Global Web Audio Context for piezo buzzer chimes and hardware audio simulation
let globalAudioCtx: AudioContext | null = null;
function getAudioContext(): AudioContext | null {
  try {
    const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtxClass) return null;
    if (!globalAudioCtx || globalAudioCtx.state === 'closed') {
      globalAudioCtx = new AudioCtxClass();
    }
    if (globalAudioCtx.state === 'suspended') {
      globalAudioCtx.resume();
    }
    return globalAudioCtx;
  } catch {
    return null;
  }
}

/**
 * Play industrial dual-frequency piezo alert tone through Web Audio API
 */
export function playBuzzerChime(frequency: number = 1000, urgency: 'low' | 'med' | 'high' = 'med') {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const count = urgency === 'high' ? 3 : urgency === 'med' ? 2 : 1;
    const now = ctx.currentTime;

    for (let i = 0; i < count; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      const startTime = now + i * 0.15;
      const endTime = startTime + 0.11;

      osc.type = urgency === 'high' ? 'sawtooth' : urgency === 'med' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(frequency, startTime);
      osc.frequency.setValueAtTime(frequency * 1.3, startTime + 0.05);

      gain.gain.setValueAtTime(0.22, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, endTime);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(endTime);
    }
  } catch {
    // AudioContext blocked
  }
}

/**
 * Find the best available voice in browser for language code
 */
function findBestVoice(lang: AudioLanguage, voices: SpeechSynthesisVoice[]): { voice: SpeechSynthesisVoice | null; usePhonetic: boolean } {
  if (!voices || voices.length === 0) return { voice: null, usePhonetic: false };

  const langConfig = SUPPORTED_LANGUAGES.find(l => l.id === lang);
  const targetCode = langConfig ? langConfig.bcp47.toLowerCase() : `${lang}-in`;

  // 1. Direct language code match (e.g., 'te-IN', 'te_IN', 'hi-IN')
  const directMatch = voices.find(v => {
    const vLang = v.lang.toLowerCase().replace('_', '-');
    return vLang === targetCode || vLang.startsWith(`${lang}-`) || vLang === lang;
  });
  if (directMatch) {
    return { voice: directMatch, usePhonetic: false };
  }

  // 2. Search name for language keywords
  if (lang === 'te') {
    const teluguVoice = voices.find(v => 
      v.name.toLowerCase().includes('telugu') || 
      v.name.toLowerCase().includes('andhra') ||
      v.name.toLowerCase().includes('తెలుగు') ||
      v.lang.toLowerCase().includes('te-') ||
      v.lang.toLowerCase().includes('te_') ||
      v.lang.toLowerCase() === 'te'
    );
    if (teluguVoice) return { voice: teluguVoice, usePhonetic: false };
  }

  if (lang === 'hi') {
    const hindiVoice = voices.find(v => 
      v.name.toLowerCase().includes('hindi') || 
      v.lang.toLowerCase().includes('hi')
    );
    if (hindiVoice) return { voice: hindiVoice, usePhonetic: false };
  }

  // 3. Indian English / Indian Accent Voice (can speak Telugu/Hindi phonetics clearly)
  const indianVoice = voices.find(v => 
    v.lang.toLowerCase().includes('en-in') || 
    v.name.toLowerCase().includes('india') ||
    v.name.toLowerCase().includes('veena') ||
    v.name.toLowerCase().includes('rishi') ||
    v.name.toLowerCase().includes('neerja') ||
    v.name.toLowerCase().includes('swara')
  );
  if (indianVoice) {
    return { voice: indianVoice, usePhonetic: lang !== 'en' };
  }

  // 4. Default system voice
  const defaultVoice = voices.find(v => v.default) || voices[0] || null;
  return { voice: defaultVoice, usePhonetic: lang !== 'en' };
}

/**
 * Play safety alert voice prompt (supports Telugu, Hindi, English)
 * Features dual-strategy: native Web Speech API + Phonetic Indian vocal engine + Web Audio chime
 */
export function speakSafetyAlert({
  scenarioId,
  language = 'te',
  onStart,
  onEnd
}: {
  scenarioId: string;
  language?: AudioLanguage;
  onStart?: (text: string, langName: string) => void;
  onEnd?: () => void;
}): void {
  const promptData = SCENARIO_VOICE_PROMPTS[scenarioId] || SCENARIO_VOICE_PROMPTS.normal;
  const displayText = promptData[language] || promptData.te || promptData.en;
  const langConfig = SUPPORTED_LANGUAGES.find(l => l.id === language) || SUPPORTED_LANGUAGES[0];

  // 1. Play hardware piezo buzzer tone
  const urgency = scenarioId === 'gas_leak' || scenarioId === 'fall_emergency' 
    ? 'high' 
    : scenarioId === 'dust_hazard' || scenarioId === 'heat_stress' 
    ? 'med' 
    : 'low';
  playBuzzerChime(promptData.buzzerToneFreq, urgency);

  // 2. Trigger UI callback
  if (onStart) {
    onStart(displayText, langConfig.nativeName);
  }

  // 3. Synthesize Speech
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();

      // Ensure voices are retrieved
      const voices = window.speechSynthesis.getVoices();
      const { voice: selectedVoice, usePhonetic } = findBestVoice(language, voices);

      // Determine text to pass to synthesizer (Telugu native script or Telugu phonetic transliteration if using Indian English engine)
      let speechText = displayText;
      if (usePhonetic) {
        if (language === 'te' && promptData.tePhonetic) {
          speechText = promptData.tePhonetic;
        } else if (language === 'hi' && promptData.hiPhonetic) {
          speechText = promptData.hiPhonetic;
        }
      }

      const utterance = new SpeechSynthesisUtterance(speechText);
      utterance.rate = language === 'te' ? 0.90 : language === 'hi' ? 0.92 : 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      if (selectedVoice) {
        utterance.voice = selectedVoice;
        utterance.lang = selectedVoice.lang;
      } else {
        utterance.lang = langConfig.bcp47;
      }

      let ended = false;
      utterance.onend = () => {
        if (!ended) {
          ended = true;
          if (onEnd) onEnd();
        }
      };

      utterance.onerror = () => {
        if (!ended) {
          ended = true;
          if (onEnd) onEnd();
        }
      };

      window.speechSynthesis.speak(utterance);

      // Failsafe auto-dismiss after speech duration
      setTimeout(() => {
        if (!ended) {
          ended = true;
          if (onEnd) onEnd();
        }
      }, 6000);
    } catch {
      if (onEnd) setTimeout(onEnd, 3500);
    }
  } else {
    if (onEnd) setTimeout(onEnd, 3500);
  }
}

/**
 * Speak custom text in target language
 */
export function speakCustomText({
  text,
  language,
  onStart,
  onEnd
}: {
  text: string;
  language: AudioLanguage;
  onStart?: (text: string, langName: string) => void;
  onEnd?: () => void;
}): void {
  const langConfig = SUPPORTED_LANGUAGES.find(l => l.id === language) || SUPPORTED_LANGUAGES[0];
  playBuzzerChime(950, 'med');

  if (onStart) onStart(text, langConfig.nativeName);

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const voices = window.speechSynthesis.getVoices();
      const { voice: selectedVoice } = findBestVoice(language, voices);

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = language === 'te' ? 0.90 : 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      if (selectedVoice) {
        utterance.voice = selectedVoice;
        utterance.lang = selectedVoice.lang;
      } else {
        utterance.lang = langConfig.bcp47;
      }

      utterance.onend = () => onEnd?.();
      utterance.onerror = () => onEnd?.();

      window.speechSynthesis.speak(utterance);
    } catch {
      onEnd?.();
    }
  } else {
    setTimeout(() => onEnd?.(), 3000);
  }
}
