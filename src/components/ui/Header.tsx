import React from 'react';
import { 
  ShieldAlert, 
  Presentation, 
  Activity, 
  Cpu, 
  FileSpreadsheet, 
  Radio, 
  Layers,
  Volume2,
  Globe
} from 'lucide-react';
import { HazardLevel, AudioLanguage } from '../../types/helmet';
import { SUPPORTED_LANGUAGES } from '../../utils/audioVoice';

interface HeaderProps {
  overallHazardLevel: HazardLevel;
  onOpenDashboard: () => void;
  onStartPresentation: () => void;
  onOpenWiring: () => void;
  onOpenBOM: () => void;
  activeViewTitle?: string;
  audioLanguage?: AudioLanguage;
  onLanguageChange?: (lang: AudioLanguage) => void;
  onQuickVoiceTest?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  overallHazardLevel,
  onOpenDashboard,
  onStartPresentation,
  onOpenWiring,
  onOpenBOM,
  audioLanguage = 'en',
  onLanguageChange,
  onQuickVoiceTest
}) => {
  const getHazardBadge = () => {
    switch (overallHazardLevel) {
      case 'emergency':
        return {
          bg: 'bg-red-950/80 border-red-600 text-red-300',
          dot: 'bg-red-500 animate-ping',
          text: 'SYSTEM CRITICAL • EMERGENCY'
        };
      case 'danger':
        return {
          bg: 'bg-rose-950/80 border-rose-500 text-rose-300',
          dot: 'bg-rose-500 animate-pulse',
          text: 'HAZARD ACTIVE • DANGER'
        };
      case 'caution':
        return {
          bg: 'bg-amber-950/80 border-amber-500 text-amber-300',
          dot: 'bg-amber-400',
          text: 'ELEVATED THRESHOLD • CAUTION'
        };
      case 'safe':
      default:
        return {
          bg: 'bg-[#1c1e22] border-[#2a2d32] text-[#00ff00]',
          dot: 'bg-[#00ff00]',
          text: 'SYSTEM STATUS: OPERATIONAL'
        };
    }
  };

  const badge = getHazardBadge();

  return (
    <header 
      id="main-app-header" 
      className="h-16 bg-[#151619] border-b border-[#2a2d32] px-3 sm:px-4 lg:px-6 flex items-center justify-between z-30 shrink-0 select-none"
    >
      {/* Project Brand & Title with Hardware Block Icon */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 bg-[#f27d26] rounded-sm flex items-center justify-center font-bold text-black font-mono shadow-sm shrink-0">
          S
        </div>
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold tracking-widest text-white uppercase truncate">
              SmartShield Helmet v1.0
            </span>
            <span className="hidden sm:inline-block px-1.5 py-0.5 rounded-xs text-[9px] font-mono font-bold bg-[#2a2d32] text-[#f27d26] border border-[#3f434a]">
              EPICS
            </span>
          </div>
          <span className={`text-[10px] font-mono tracking-tight uppercase truncate ${overallHazardLevel === 'safe' ? 'text-[#00ff00]' : 'text-[#f27d26]'}`}>
            {badge.text}
          </span>
        </div>
      </div>

      {/* Center Audio Language Switcher Pill */}
      <div className="hidden lg:flex items-center gap-2">
        <div className="flex items-center bg-[#0c0d0f] p-0.5 rounded border border-[#2a2d32]">
          {SUPPORTED_LANGUAGES.map((lang) => (
            <button
              key={lang.id}
              id={`header-lang-btn-${lang.id}`}
              onClick={() => onLanguageChange?.(lang.id)}
              className={`px-2.5 py-1 rounded text-xs font-mono font-semibold transition-all flex items-center gap-1.5 ${
                audioLanguage === lang.id
                  ? 'bg-[#f27d26] text-black shadow-sm'
                  : 'text-gray-400 hover:text-white hover:bg-[#1c1e22]'
              }`}
              title={`Voice Language: ${lang.nativeName}`}
            >
              <span>{lang.flag}</span>
              <span>{lang.name}</span>
            </button>
          ))}
        </div>

        {onQuickVoiceTest && (
          <button
            id="btn-header-voice-broadcast"
            onClick={onQuickVoiceTest}
            className="px-2.5 py-1 rounded border border-[#3f434a] bg-[#1c1e22] hover:border-[#f27d26] text-gray-300 hover:text-[#f27d26] text-xs font-mono flex items-center gap-1.5 transition-colors"
            title="Broadcast Live Safety Audio Warning"
          >
            <Volume2 className="w-3.5 h-3.5 text-[#f27d26]" />
            <span className="text-[11px] font-semibold">VOICE BROADCAST</span>
          </button>
        )}
      </div>

      {/* Right Action Tools */}
      <nav className="flex items-center gap-1.5 sm:gap-2">
        {/* Mobile Language Switcher */}
        <div className="flex lg:hidden items-center bg-[#0c0d0f] p-0.5 rounded border border-[#2a2d32]">
          {SUPPORTED_LANGUAGES.map((lang) => (
            <button
              key={lang.id}
              onClick={() => onLanguageChange?.(lang.id)}
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                audioLanguage === lang.id
                  ? 'bg-[#f27d26] text-black'
                  : 'text-gray-400'
              }`}
            >
              {lang.code}
            </button>
          ))}
        </div>

        {/* Wiring Matrix Button */}
        <button
          id="btn-open-schematics"
          onClick={onOpenWiring}
          className="px-2.5 sm:px-3 py-1.5 bg-[#2a2d32] border border-[#3f434a] text-xs font-semibold rounded text-[#e0e0e0] hover:bg-[#3f434a] hover:text-white flex items-center gap-1.5 transition-colors"
          title="Electrical Pinout & Wiring Bus"
        >
          <Cpu className="w-3.5 h-3.5 text-[#f27d26]" />
          <span className="hidden md:inline">WIRING BUS</span>
        </button>

        {/* BOM Button */}
        <button
          id="btn-open-bom"
          onClick={onOpenBOM}
          className="px-2.5 sm:px-3 py-1.5 bg-[#2a2d32] border border-[#3f434a] text-xs font-semibold rounded text-[#e0e0e0] hover:bg-[#3f434a] hover:text-white flex items-center gap-1.5 transition-colors"
          title="Bill of Materials & Specs"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-gray-300" />
          <span className="hidden xl:inline">BOM SPEC</span>
        </button>

        {/* Safety Dashboard Button */}
        <button
          id="btn-open-safety-dashboard"
          onClick={onOpenDashboard}
          className="px-2.5 sm:px-3 py-1.5 bg-[#2a2d32] border border-[#3f434a] text-xs font-semibold rounded text-[#e0e0e0] hover:bg-[#3f434a] hover:text-white flex items-center gap-1.5 transition-colors"
        >
          <Activity className="w-3.5 h-3.5 text-[#00ff00]" />
          <span className="hidden sm:inline">TELEMETRY</span>
        </button>

        {/* Presentation Mode Primary Action Button */}
        <button
          id="btn-start-presentation"
          onClick={onStartPresentation}
          className="px-2.5 sm:px-3.5 py-1.5 bg-[#f27d26] text-black text-xs font-bold rounded hover:bg-[#ffa057] shadow-sm flex items-center gap-1.5 transition-all"
        >
          <Presentation className="w-3.5 h-3.5" />
          <span className="tracking-wider hidden sm:inline">PRESENTATION</span>
        </button>
      </nav>
    </header>
  );
};
