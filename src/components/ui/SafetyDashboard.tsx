import React, { useState, useEffect } from 'react';
import { 
  X, 
  Thermometer, 
  Droplets, 
  Wind, 
  Skull, 
  Heart, 
  Activity, 
  Radio, 
  BatteryCharging, 
  ShieldAlert, 
  Volume2, 
  VolumeX, 
  AlertTriangle, 
  Play, 
  RefreshCw,
  Zap,
  MapPin,
  Speaker,
  SlidersHorizontal,
  Sparkles
} from 'lucide-react';
import { HazardLevel, HazardScenario, SafetyTelemetry, AudioLanguage, HelmetSafetyThresholds, DEFAULT_SAFETY_THRESHOLDS } from '../../types/helmet';
import { HAZARD_SCENARIOS } from '../../data/componentsData';
import { 
  SUPPORTED_LANGUAGES, 
  SCENARIO_VOICE_PROMPTS, 
  speakSafetyAlert 
} from '../../utils/audioVoice';
import { SAFETY_PRESETS } from '../../utils/safetyThresholdEngine';

interface SafetyDashboardProps {
  telemetry: SafetyTelemetry;
  onUpdateTelemetry: (newTelemetry: SafetyTelemetry) => void;
  onClose: () => void;
  audioLanguage?: AudioLanguage;
  onLanguageChange?: (lang: AudioLanguage) => void;
  thresholds?: HelmetSafetyThresholds;
  onUpdateThresholds?: (updated: Partial<HelmetSafetyThresholds>) => void;
}

export const SafetyDashboard: React.FC<SafetyDashboardProps> = ({
  telemetry,
  onUpdateTelemetry,
  onClose,
  audioLanguage = 'en',
  onLanguageChange,
  thresholds = DEFAULT_SAFETY_THRESHOLDS,
  onUpdateThresholds
}) => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('normal');
  const [currentLanguage, setCurrentLanguage] = useState<AudioLanguage>(audioLanguage);
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(false);
  const [audioPromptPlaying, setAudioPromptPlaying] = useState<{ text: string; langName: string } | null>(null);

  // Sync prop changes
  useEffect(() => {
    if (audioLanguage) {
      setCurrentLanguage(audioLanguage);
    }
  }, [audioLanguage]);

  const handleLanguageChange = (lang: AudioLanguage) => {
    setCurrentLanguage(lang);
    if (onLanguageChange) {
      onLanguageChange(lang);
    }
    // Test voice announcement in new language
    if (!isAudioMuted) {
      speakSafetyAlert({
        scenarioId: selectedScenarioId,
        language: lang,
        onStart: (text, langName) => setAudioPromptPlaying({ text, langName }),
        onEnd: () => setAudioPromptPlaying(null)
      });
    }
  };

  const playVoiceAlert = (scenarioId: string, langToUse: AudioLanguage = currentLanguage) => {
    if (isAudioMuted) return;

    speakSafetyAlert({
      scenarioId,
      language: langToUse,
      onStart: (text, langName) => {
        setAudioPromptPlaying({ text, langName });
      },
      onEnd: () => {
        setAudioPromptPlaying(null);
      }
    });
  };

  const applyScenario = (scenario: HazardScenario) => {
    setSelectedScenarioId(scenario.id);
    const updated: SafetyTelemetry = {
      ...telemetry,
      ...scenario.telemetry,
      timestamp: new Date().toLocaleTimeString()
    };
    onUpdateTelemetry(updated);
    playVoiceAlert(scenario.id, currentLanguage);
  };

  // Status banner styling based on hazard level
  const getBannerStyle = (level: HazardLevel) => {
    switch (level) {
      case 'emergency':
        return {
          bg: 'bg-red-950/90 border-red-600 text-red-100',
          dot: 'bg-red-500 animate-ping',
          tag: 'DARK RED • CRITICAL EMERGENCY',
          badge: 'bg-red-600 text-white'
        };
      case 'danger':
        return {
          bg: 'bg-rose-950/90 border-rose-500 text-rose-100',
          dot: 'bg-rose-500 animate-pulse',
          tag: 'RED • DANGER ACTIVE',
          badge: 'bg-rose-600 text-white'
        };
      case 'caution':
        return {
          bg: 'bg-amber-950/90 border-amber-500 text-amber-100',
          dot: 'bg-amber-400',
          tag: 'YELLOW • CAUTION ELEVATED',
          badge: 'bg-amber-500 text-slate-950'
        };
      case 'safe':
      default:
        return {
          bg: 'bg-emerald-950/90 border-emerald-600 text-emerald-100',
          dot: 'bg-emerald-400',
          tag: 'GREEN • SAFE / NOMINAL',
          badge: 'bg-emerald-600 text-white'
        };
    }
  };

  const banner = getBannerStyle(telemetry.overallHazardLevel);
  const activePrompt = SCENARIO_VOICE_PROMPTS[selectedScenarioId] || SCENARIO_VOICE_PROMPTS.normal;

  return (
    <div 
      id="safety-dashboard-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-5xl bg-[#151619] border border-[#2a2d32] rounded shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="p-4 sm:p-5 bg-[#1a1c1e] border-b border-[#2a2d32] flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-sm bg-[#f27d26] text-black font-bold flex items-center justify-center font-mono">
              SC
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-white tracking-widest uppercase font-mono">
                  Real-Time Safety SCADA Telemetry
                </h2>
                <span className="px-2 py-0.5 rounded-sm text-[9px] font-mono bg-[#2a2d32] text-[#f27d26] border border-[#3f434a]">
                  NODE #HELMET-04
                </span>
              </div>
              <p className="text-[10px] font-mono text-gray-400">
                Live Sensor Fusion & Multilingual Audio Broadcast • Thermal Power Plant SCADA Bus
              </p>
            </div>
          </div>

          {/* Language Selector & Speaker Toggle */}
          <div className="flex items-center gap-2">
            {/* Language Switcher Buttons */}
            <div className="flex items-center bg-[#0c0d0f] p-1 rounded border border-[#2a2d32]">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <button
                  key={lang.id}
                  id={`btn-lang-${lang.id}`}
                  onClick={() => handleLanguageChange(lang.id)}
                  className={`px-2.5 py-1 rounded text-xs font-mono font-medium transition-all flex items-center gap-1.5 ${
                    currentLanguage === lang.id
                      ? 'bg-[#f27d26] text-black font-bold shadow-sm'
                      : 'text-gray-400 hover:text-white hover:bg-[#1c1e22]'
                  }`}
                  title={`Select ${lang.nativeName}`}
                >
                  <span>{lang.flag}</span>
                  <span className="font-bold">{lang.code}</span>
                </button>
              ))}
            </div>

            {/* Audio Voice Prompts Mute Toggle */}
            <button
              id="btn-toggle-dashboard-audio"
              onClick={() => setIsAudioMuted(!isAudioMuted)}
              className={`p-2 rounded border text-xs font-mono font-medium transition-colors flex items-center gap-1.5 ${
                isAudioMuted
                  ? 'bg-[#2a2d32] text-gray-500 border-[#3f434a]'
                  : 'bg-[#2a2d32] text-[#f27d26] border-[#f27d26]'
              }`}
              title={isAudioMuted ? 'Voice Warnings Muted' : 'Voice Warnings Active (DFPlayer 8Ω/1W Speaker)'}
            >
              {isAudioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span className="hidden sm:inline text-[10px]">{isAudioMuted ? 'MUTED' : 'SPEAKER ON'}</span>
            </button>

            <button
              id="btn-close-dashboard"
              onClick={onClose}
              className="w-8 h-8 rounded bg-[#2a2d32] hover:bg-[#3f434a] text-gray-400 hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Dashboard Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 custom-scrollbar">
          {/* 1. Overall Safety Status Banner */}
          <div className={`p-4 rounded border ${banner.bg} shadow-lg transition-all`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className={`w-3 h-3 rounded-full ${banner.dot} shrink-0`} />
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-sm text-[10px] font-mono font-bold uppercase ${banner.badge}`}>
                      {banner.tag}
                    </span>
                    <span className="text-[10px] font-mono text-gray-400">
                      Telemetry Sync: {telemetry.timestamp || 'Real-Time'}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-white mt-1 font-mono">
                    {telemetry.safetyStatusTitle}
                  </h3>
                </div>
              </div>

              {audioPromptPlaying && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-[#151619] border border-[#f27d26] text-[#f27d26] text-xs font-mono animate-pulse">
                  <Volume2 className="w-4 h-4 shrink-0" />
                  <span className="truncate max-w-xs">
                    [{audioPromptPlaying.langName}]: "{audioPromptPlaying.text}"
                  </span>
                </div>
              )}
            </div>
            <p className="text-xs text-gray-300 mt-2 font-sans leading-relaxed">
              {telemetry.safetyStatusMessage}
            </p>

            {telemetry.activeAlerts.length > 0 && (
              <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap gap-2">
                {telemetry.activeAlerts.map((alt, i) => (
                  <span key={i} className="px-2.5 py-1 rounded text-[10px] font-mono font-bold bg-black/50 text-red-300 border border-red-500/50 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                    {alt}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 2. Multilingual Voice Warning Broadcast Station (Telugu / Hindi / English) */}
          <div className="p-4 rounded bg-[#1c1e22] border border-[#2a2d32]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#2a2d32]">
              <div className="flex items-center gap-2">
                <Speaker className="w-4 h-4 text-[#f27d26]" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  DFPlayer Mini Voice Warning Broadcast • Multilingual System
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-gray-400">
                  SD CARD TRACK: <span className="text-[#00ff00] font-bold">{activePrompt.dfPlayerTrack}</span>
                </span>
              </div>
            </div>

            {/* Language Voice Broadcast Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
              {/* Telugu Audio Card - Andhra Pradesh Local Dialect */}
              <div className={`p-3 rounded border transition-all ${
                currentLanguage === 'te' 
                  ? 'bg-[#151619] border-[#f27d26] shadow-sm' 
                  : 'bg-[#151619]/60 border-[#2a2d32]'
              }`}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm">🇮🇳</span>
                    <span className="text-xs font-bold text-white font-mono">తెలుగు (Andhra Pradesh Local)</span>
                  </div>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#2a2d32] text-[#f27d26]">
                    FOLDER: 03_TELUGU_AP
                  </span>
                </div>
                <p className="text-xs text-gray-200 min-h-[44px] leading-relaxed font-sans">
                  "{activePrompt.te}"
                </p>
                <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-[#2a2d32]">
                  <span className="text-[9px] font-mono text-[#f27d26]">
                    {activePrompt.apLocationNote || 'APGENCO Dr. NTTPS / RTPP'}
                  </span>
                  <button
                    id="btn-play-telugu-voice"
                    onClick={() => playVoiceAlert(selectedScenarioId, 'te')}
                    className="px-2.5 py-1 rounded bg-[#2a2d32] hover:bg-[#f27d26] hover:text-black text-[#f27d26] text-xs font-mono font-bold transition-all flex items-center gap-1"
                    title="Play Telugu voice alert formatted for Andhra Pradesh thermal plants"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>ఆంధ్రప్రదేశ్ తెలుగు</span>
                  </button>
                </div>
              </div>

              {/* Hindi Audio Card */}
              <div className={`p-3 rounded border transition-all ${
                currentLanguage === 'hi' 
                  ? 'bg-[#151619] border-[#f27d26] shadow-sm' 
                  : 'bg-[#151619]/60 border-[#2a2d32]'
              }`}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm">🇮🇳</span>
                    <span className="text-xs font-bold text-white font-mono">हिन्दी (Hindi)</span>
                  </div>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#2a2d32] text-[#f27d26]">
                    FOLDER: 02_HI
                  </span>
                </div>
                <p className="text-xs text-gray-300 min-h-[44px] leading-relaxed">
                  "{activePrompt.hi}"
                </p>
                <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-[#2a2d32]">
                  <span className="text-[9px] font-mono text-gray-500">NTPC / National Power Grid</span>
                  <button
                    id="btn-play-hindi-voice"
                    onClick={() => playVoiceAlert(selectedScenarioId, 'hi')}
                    className="px-2.5 py-1 rounded bg-[#2a2d32] hover:bg-[#f27d26] hover:text-black text-[#f27d26] text-xs font-mono font-bold transition-all flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>हिन्दी में सुनें</span>
                  </button>
                </div>
              </div>

              {/* English Audio Card */}
              <div className={`p-3 rounded border transition-all ${
                currentLanguage === 'en' 
                  ? 'bg-[#151619] border-[#f27d26] shadow-sm' 
                  : 'bg-[#151619]/60 border-[#2a2d32]'
              }`}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm">🌐</span>
                    <span className="text-xs font-bold text-white font-mono">English</span>
                  </div>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#2a2d32] text-[#f27d26]">
                    FOLDER: 01_EN
                  </span>
                </div>
                <p className="text-xs text-gray-300 min-h-[44px] leading-relaxed">
                  "{activePrompt.en}"
                </p>
                <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-[#2a2d32]">
                  <span className="text-[9px] font-mono text-gray-500">Global Industrial Standard</span>
                  <button
                    id="btn-play-english-voice"
                    onClick={() => playVoiceAlert(selectedScenarioId, 'en')}
                    className="px-2.5 py-1 rounded bg-[#2a2d32] hover:bg-[#f27d26] hover:text-black text-[#f27d26] text-xs font-mono font-bold transition-all flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Play English</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Interactive EPICS Scenario Injector */}
          <div className="p-4 rounded bg-[#1c1e22] border border-[#2a2d32]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Play className="w-3.5 h-3.5 text-[#f27d26]" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Test Scenarios (EPICS Judging & Demonstration)
                </h3>
              </div>
              <span className="text-[10px] text-gray-400 font-mono">
                Click any scenario to inject live hazard data & broadcast voice alert
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
              {HAZARD_SCENARIOS.map((scen) => (
                <button
                  key={scen.id}
                  id={`btn-scenario-${scen.id}`}
                  onClick={() => applyScenario(scen as any)}
                  className={`p-2.5 rounded border text-left transition-all ${
                    selectedScenarioId === scen.id
                      ? 'bg-[#2a2d32] border-[#f27d26] text-white shadow-sm'
                      : 'bg-[#151619] hover:bg-[#2a2d32] border-[#2a2d32] text-gray-300'
                  }`}
                >
                  <div className="text-[11px] font-bold truncate">
                    {scen.name}
                  </div>
                  <div className="text-[9px] font-mono text-gray-400 truncate mt-0.5">
                    📍 {scen.location}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 4. Live 8-Metric Sensor Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Metric 1: Temperature */}
            <div className="p-3.5 rounded bg-[#1c1e22] border border-[#2a2d32] relative overflow-hidden">
              <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                <span className="flex items-center gap-1.5 font-medium">
                  <Thermometer className="w-3.5 h-3.5 text-[#f27d26]" />
                  DHT22 Ambient Temp
                </span>
                <span className="font-mono text-[10px] text-gray-400">{telemetry.temperature > 50 ? 'DANGER' : 'OK'}</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className={`text-2xl font-bold font-mono ${telemetry.temperature > 50 ? 'text-red-400' : 'text-white'}`}>
                  {telemetry.temperature.toFixed(1)}
                </span>
                <span className="text-xs font-mono text-gray-400">°C</span>
              </div>
              <div className="text-[9px] font-mono text-gray-400 mt-2">
                Threshold: Max 45.0°C (Turbine Limit)
              </div>
            </div>

            {/* Metric 2: Humidity */}
            <div className="p-3.5 rounded bg-[#1c1e22] border border-[#2a2d32] relative overflow-hidden">
              <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                <span className="flex items-center gap-1.5 font-medium">
                  <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                  DHT22 Humidity
                </span>
                <span className="font-mono text-[10px] text-gray-400">{telemetry.humidity > 80 ? 'HIGH' : 'OK'}</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold font-mono text-white">
                  {telemetry.humidity.toFixed(1)}
                </span>
                <span className="text-xs font-mono text-gray-400">% RH</span>
              </div>
              <div className="text-[9px] font-mono text-gray-400 mt-2">
                Dew point correlation: Nominal
              </div>
            </div>

            {/* Metric 3: PM2.5 & PM10 Dust */}
            <div className="p-3.5 rounded bg-[#1c1e22] border border-[#2a2d32] relative overflow-hidden">
              <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                <span className="flex items-center gap-1.5 font-medium">
                  <Wind className="w-3.5 h-3.5 text-amber-400" />
                  PMS5003 Laser Dust
                </span>
                <span className="font-mono text-[10px] text-gray-400">{telemetry.pm25 > 150 ? 'HAZARD' : 'OK'}</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className={`text-2xl font-bold font-mono ${telemetry.pm25 > 150 ? 'text-red-400' : 'text-white'}`}>
                  {telemetry.pm25.toFixed(0)}
                </span>
                <span className="text-xs font-mono text-gray-400">µg/m³</span>
              </div>
              <div className="text-[9px] font-mono text-gray-400 mt-2">
                PM10: {telemetry.pm10.toFixed(0)} µg/m³ (Coal Silo)
              </div>
            </div>

            {/* Metric 4: Toxic Gas (CO & CH4) */}
            <div className="p-3.5 rounded bg-[#1c1e22] border border-[#2a2d32] relative overflow-hidden">
              <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                <span className="flex items-center gap-1.5 font-medium">
                  <Skull className="w-3.5 h-3.5 text-rose-400" />
                  MQ-7 Carbon Monoxide
                </span>
                <span className="font-mono text-[10px] text-gray-400">{telemetry.gasCoPpm > 50 ? 'TOXIC' : 'SAFE'}</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className={`text-2xl font-bold font-mono ${telemetry.gasCoPpm > 50 ? 'text-red-400' : 'text-white'}`}>
                  {telemetry.gasCoPpm.toFixed(1)}
                </span>
                <span className="text-xs font-mono text-gray-400">PPM CO</span>
              </div>
              <div className="text-[9px] font-mono text-gray-400 mt-2">
                CH4: {telemetry.gasMethanePpm.toFixed(1)} PPM • H2S: {telemetry.gasH2sPpm.toFixed(1)} PPM
              </div>
            </div>

            {/* Metric 5: Heart Rate & SpO2 */}
            <div className="p-3.5 rounded bg-[#1c1e22] border border-[#2a2d32] relative overflow-hidden">
              <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                <span className="flex items-center gap-1.5 font-medium">
                  <Heart className="w-3.5 h-3.5 text-rose-500" />
                  MAX30102 PPG Pulse
                </span>
                <span className="font-mono text-[10px] text-[#00ff00]">SpO2 {telemetry.spo2}%</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold font-mono text-white">
                  {telemetry.heartRate}
                </span>
                <span className="text-xs font-mono text-gray-400">BPM</span>
              </div>
              <div className="text-[9px] font-mono text-gray-400 mt-2">
                Forehead Optical PPG Transmittance
              </div>
            </div>

            {/* Metric 6: MPU6050 Motion & Fall */}
            <div className="p-3.5 rounded bg-[#1c1e22] border border-[#2a2d32] relative overflow-hidden">
              <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                <span className="flex items-center gap-1.5 font-medium">
                  <Activity className="w-3.5 h-3.5 text-purple-400" />
                  MPU6050 6-Axis IMU
                </span>
                <span className="font-mono text-[10px] text-gray-400">{telemetry.isFallAlert ? 'FALL!' : 'STABLE'}</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className={`text-lg font-bold font-mono truncate ${telemetry.isFallAlert ? 'text-red-400' : 'text-white'}`}>
                  {telemetry.motionState}
                </span>
              </div>
              <div className="text-[9px] font-mono text-gray-400 mt-2">
                Peak Impact: <span className="font-mono text-gray-300">{telemetry.impactG.toFixed(2)} G</span>
              </div>
            </div>

            {/* Metric 7: LoRa Wireless */}
            <div className="p-3.5 rounded bg-[#1c1e22] border border-[#2a2d32] relative overflow-hidden">
              <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                <span className="flex items-center gap-1.5 font-medium">
                  <Radio className="w-3.5 h-3.5 text-[#00ff00]" />
                  LoRa / GSM Radio
                </span>
                <span className="font-mono text-[10px] text-[#00ff00]">{telemetry.transmissionStatus}</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold font-mono text-white">
                  {telemetry.loraRssi}
                </span>
                <span className="text-xs font-mono text-gray-400">dBm (LoRa)</span>
              </div>
              <div className="text-[9px] font-mono text-gray-400 mt-2">
                SNR: {telemetry.loraSnr} dB • GSM 4G: {telemetry.gsmSignalPercent}%
              </div>
            </div>

            {/* Metric 8: Battery */}
            <div className="p-3.5 rounded bg-[#1c1e22] border border-[#2a2d32] relative overflow-hidden">
              <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                <span className="flex items-center gap-1.5 font-medium">
                  <BatteryCharging className="w-3.5 h-3.5 text-[#00ff00]" />
                  18650 Battery
                </span>
                <span className="font-mono text-[10px] text-[#00ff00]">{telemetry.batteryVoltage.toFixed(2)}V</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold font-mono text-white">
                  {telemetry.batteryPercent}
                </span>
                <span className="text-xs font-mono text-gray-400">%</span>
              </div>
              <div className="text-[9px] font-mono text-gray-400 mt-2">
                Draw: ~{telemetry.batteryCurrentMa} mA • Runtime: 14.5 hrs
              </div>
            </div>
          </div>

          {/* 5. Active Safety Threshold Limits & Presets */}
          {onUpdateThresholds && (
            <div className="p-4 rounded bg-[#1c1e22] border border-[#2a2d32]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#f27d26]" />
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                    Active Safety Threshold Standard & Limits
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-gray-400">
                  Select an industry preset or calibrate directly per component in 3D inspection mode
                </span>
              </div>

              {/* Preset Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-3">
                {SAFETY_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => {
                      onUpdateThresholds(preset.thresholds);
                      speakSafetyAlert({
                        scenarioId: 'normal',
                        language: currentLanguage,
                        onStart: () => {},
                        onEnd: () => {}
                      });
                    }}
                    className="p-2.5 rounded bg-[#151619] hover:bg-[#2a2d32] border border-[#3f434a] hover:border-[#f27d26] text-left transition-all group"
                  >
                    <div className="text-xs font-bold text-white group-hover:text-[#f27d26] flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-[#f27d26]" />
                      <span>{preset.name}</span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1 line-clamp-2">
                      {preset.description}
                    </p>
                  </button>
                ))}
              </div>

              {/* Key Active Limits Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 text-xs font-mono">
                <div className="p-2 rounded bg-[#0c0d0f] border border-[#2a2d32]">
                  <div className="text-[9px] text-gray-400">PM2.5 DANGER</div>
                  <div className="text-[#f27d26] font-bold mt-0.5">{thresholds.pm25DangerMax} µg/m³</div>
                </div>
                <div className="p-2 rounded bg-[#0c0d0f] border border-[#2a2d32]">
                  <div className="text-[9px] text-gray-400">CO GAS PEL</div>
                  <div className="text-[#f27d26] font-bold mt-0.5">{thresholds.gasCoDangerMax} PPM</div>
                </div>
                <div className="p-2 rounded bg-[#0c0d0f] border border-[#2a2d32]">
                  <div className="text-[9px] text-gray-400">TEMP DANGER</div>
                  <div className="text-[#f27d26] font-bold mt-0.5">{thresholds.tempDangerMax}°C</div>
                </div>
                <div className="p-2 rounded bg-[#0c0d0f] border border-[#2a2d32]">
                  <div className="text-[9px] text-gray-400">MAX PULSE</div>
                  <div className="text-[#f27d26] font-bold mt-0.5">{thresholds.heartRateDangerMax} BPM</div>
                </div>
                <div className="p-2 rounded bg-[#0c0d0f] border border-[#2a2d32]">
                  <div className="text-[9px] text-gray-400">IMPACT ALARM</div>
                  <div className="text-[#f27d26] font-bold mt-0.5">{thresholds.impactGDangerMax} G</div>
                </div>
                <div className="p-2 rounded bg-[#0c0d0f] border border-[#2a2d32]">
                  <div className="text-[9px] text-gray-400">MIN SpO2</div>
                  <div className="text-[#f27d26] font-bold mt-0.5">{thresholds.spo2DangerMin}%</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#1a1c1e] border-t border-[#2a2d32] flex items-center justify-between text-xs text-gray-400 font-mono">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00ff00]" />
            <span>FIRMWARE: SMARTSHIELD-ESP32-V2.4-EPICS • DFPLAYER MULTILINGUAL [EN/HI/TE]</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-[#f27d26] hover:bg-[#ffa057] text-black font-bold transition-colors uppercase text-xs"
          >
            Return to 3D View
          </button>
        </div>
      </div>
    </div>
  );
};
