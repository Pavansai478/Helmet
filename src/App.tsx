import React, { useState, useEffect, useCallback } from 'react';
import { 
  ComponentPlacement, 
  ComponentSpec, 
  DisplayMode, 
  HelmetViewMode, 
  PresentationStep, 
  SafetyTelemetry,
  AudioLanguage,
  HelmetSafetyThresholds,
  DEFAULT_SAFETY_THRESHOLDS
} from './types/helmet';
import { COMPONENTS_DATA, DEFAULT_PLACEMENTS, INITIAL_TELEMETRY } from './data/componentsData';
import { HelmetCanvas } from './components/3d/HelmetCanvas';
import { Header } from './components/ui/Header';
import { Toolbar } from './components/ui/Toolbar';
import { ComponentSidebar } from './components/ui/ComponentSidebar';
import { SafetyDashboard } from './components/ui/SafetyDashboard';
import { ComponentModal } from './components/ui/ComponentModal';
import { PresentationMode } from './components/ui/PresentationMode';
import { WiringModal } from './components/ui/WiringModal';
import { BOMModal } from './components/ui/BOMModal';
import { ComponentGizmo } from './components/ui/ComponentGizmo';
import { SUPPORTED_LANGUAGES, SCENARIO_VOICE_PROMPTS, speakSafetyAlert } from './utils/audioVoice';
import { evaluateTelemetryAgainstThresholds } from './utils/safetyThresholdEngine';
import { Volume2, Speaker, Radio, X } from 'lucide-react';

export default function App() {
  // -------------------------------------------------------------
  // APPLICATION STATE
  // -------------------------------------------------------------
  const [placements, setPlacements] = useState<ComponentPlacement[]>(() => {
    return JSON.parse(JSON.stringify(DEFAULT_PLACEMENTS));
  });
  const [specs] = useState<ComponentSpec[]>(COMPONENTS_DATA);
  const [selectedComponentId, setSelectedComponentId] = useState<number | null>(null);

  // 3D View & Display Modes
  const [displayMode, setDisplayMode] = useState<DisplayMode>('standard');
  const [viewMode, setViewMode] = useState<HelmetViewMode>('isometric');
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [isAutoRotating, setIsAutoRotating] = useState<boolean>(false);

  // Modals & Panels
  const [isDashboardOpen, setIsDashboardOpen] = useState<boolean>(false);
  const [isPresentationOpen, setIsPresentationOpen] = useState<boolean>(false);
  const [isWiringOpen, setIsWiringOpen] = useState<boolean>(false);
  const [isBOMOpen, setIsBOMOpen] = useState<boolean>(false);
  const [inspectedSpec, setInspectedSpec] = useState<ComponentSpec | null>(null);
  const [isEditingPosition, setIsEditingPosition] = useState<boolean>(false);

  // Multilingual Audio Voice State (Telugu, Hindi, English)
  const [audioLanguage, setAudioLanguage] = useState<AudioLanguage>('te');
  const [activeVoiceToast, setActiveVoiceToast] = useState<{ text: string; langName: string; scenarioId: string } | null>(null);

  // Real-time Safety Thresholds State
  const [safetyThresholds, setSafetyThresholds] = useState<HelmetSafetyThresholds>(DEFAULT_SAFETY_THRESHOLDS);

  // Real-time Telemetry state
  const [telemetry, setTelemetry] = useState<SafetyTelemetry>(INITIAL_TELEMETRY);

  // -------------------------------------------------------------
  // PERIODIC REALISTIC SENSOR DRIFT SIMULATION & THRESHOLD CHECK
  // -------------------------------------------------------------
  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry((prev) => {
        // Minor realistic sensor fluctuations (unless emergency scenario active)
        if (prev.overallHazardLevel === 'emergency') return prev;

        const tempDrift = (Math.random() - 0.5) * 0.2;
        const humDrift = (Math.random() - 0.5) * 0.4;
        const pmDrift = (Math.random() - 0.5) * 0.8;
        const hrDrift = Math.round((Math.random() - 0.5) * 1);

        const updatedRaw: SafetyTelemetry = {
          ...prev,
          temperature: Math.max(15, Math.min(65, prev.temperature + tempDrift)),
          humidity: Math.max(20, Math.min(99, prev.humidity + humDrift)),
          pm25: Math.max(5, Math.min(300, prev.pm25 + pmDrift)),
          heartRate: Math.max(50, Math.min(180, prev.heartRate + hrDrift)),
          timestamp: new Date().toLocaleTimeString()
        };

        const evaluation = evaluateTelemetryAgainstThresholds(updatedRaw, safetyThresholds);
        return {
          ...updatedRaw,
          overallHazardLevel: evaluation.overallHazardLevel,
          activeAlerts: evaluation.activeAlerts,
          safetyStatusTitle: evaluation.safetyStatusTitle,
          safetyStatusMessage: evaluation.safetyStatusMessage
        };
      });
    }, 2500);

    return () => clearInterval(interval);
  }, [safetyThresholds]);

  // Handle Dynamic Threshold Updates
  const handleUpdateThresholds = useCallback((updated: Partial<HelmetSafetyThresholds>) => {
    setSafetyThresholds(prev => {
      const nextThresholds = { ...prev, ...updated };
      setTelemetry(currentTel => {
        const evalResult = evaluateTelemetryAgainstThresholds(currentTel, nextThresholds);
        return {
          ...currentTel,
          overallHazardLevel: evalResult.overallHazardLevel,
          activeAlerts: evalResult.activeAlerts,
          safetyStatusTitle: evalResult.safetyStatusTitle,
          safetyStatusMessage: evalResult.safetyStatusMessage
        };
      });
      return nextThresholds;
    });
  }, []);

  // Quick Voice Broadcast Trigger in chosen language
  const handleQuickVoiceBroadcast = (langToUse: AudioLanguage = audioLanguage) => {
    let scenarioKey = 'normal';
    if (telemetry.pm25 > safetyThresholds.pm25CautionMax) scenarioKey = 'dust_hazard';
    else if (telemetry.temperature > safetyThresholds.tempCautionMax) scenarioKey = 'heat_stress';
    else if (telemetry.gasCoPpm > safetyThresholds.gasCoCautionMax) scenarioKey = 'gas_leak';
    else if (telemetry.isFallAlert || telemetry.impactG > safetyThresholds.impactGCautionMax) scenarioKey = 'fall_emergency';

    speakSafetyAlert({
      scenarioId: scenarioKey,
      language: langToUse,
      onStart: (text, langName) => {
        setActiveVoiceToast({ text, langName, scenarioId: scenarioKey });
      },
      onEnd: () => {
        setActiveVoiceToast(null);
      }
    });
  };

  // -------------------------------------------------------------
  // COMPONENT ACTION HANDLERS
  // -------------------------------------------------------------
  const handleSelectComponent = (componentId: number | null) => {
    setSelectedComponentId(componentId);
    if (componentId !== null) {
      const found = specs.find(s => s.id === componentId);
      if (found) {
        setInspectedSpec(found);
      }
    }
  };

  const handleAddComponent = (spec: ComponentSpec) => {
    const existing = placements.find(p => p.componentId === spec.id);
    if (existing) {
      // Re-enable visibility
      setPlacements(prev =>
        prev.map(p => (p.componentId === spec.id ? { ...p, visible: true } : p))
      );
    } else {
      const defaultPlace = DEFAULT_PLACEMENTS.find(p => p.componentId === spec.id);
      if (defaultPlace) {
        setPlacements(prev => [...prev, { ...defaultPlace, visible: true }]);
      }
    }
    setSelectedComponentId(spec.id);
  };

  const handleRemoveComponent = (componentId: number) => {
    setPlacements(prev => prev.filter(p => p.componentId !== componentId));
    if (selectedComponentId === componentId) {
      setSelectedComponentId(null);
    }
  };

  const handleToggleVisibility = (componentId: number) => {
    setPlacements(prev =>
      prev.map(p => (p.componentId === componentId ? { ...p, visible: !p.visible } : p))
    );
  };

  const handleResetPosition = (componentId: number) => {
    const defaultPlace = DEFAULT_PLACEMENTS.find(p => p.componentId === componentId);
    if (!defaultPlace) return;

    setPlacements(prev =>
      prev.map(p =>
        p.componentId === componentId
          ? {
              ...p,
              position: [...defaultPlace.position],
              rotation: [...defaultPlace.rotation],
              scale: [...defaultPlace.scale],
              isRecommendedPosition: true
            }
          : p
      )
    );
  };

  const handleRotateComponent = (componentId: number) => {
    setPlacements(prev =>
      prev.map(p => {
        if (p.componentId === componentId) {
          const newRot: [number, number, number] = [
            p.rotation[0],
            p.rotation[1] + Math.PI / 4,
            p.rotation[2]
          ];
          return { ...p, rotation: newRot };
        }
        return p;
      })
    );
  };

  const handleAddAnotherComponent = (spec: ComponentSpec) => {
    const defaultPlace = DEFAULT_PLACEMENTS.find(p => p.componentId === spec.id);
    if (!defaultPlace) return;

    const newId = `inst-${spec.id}-${Date.now()}`;
    const offsetPos: [number, number, number] = [
      defaultPlace.position[0] + 0.1,
      defaultPlace.position[1],
      defaultPlace.position[2] + 0.1
    ];

    setPlacements(prev => [
      ...prev,
      {
        ...defaultPlace,
        id: newId,
        name: `${spec.shortName} (Instance 2)`,
        position: offsetPos,
        visible: true,
        isRecommendedPosition: false
      }
    ]);
    setSelectedComponentId(spec.id);
  };

  const handleUpdatePlacement = (updated: ComponentPlacement) => {
    setPlacements(prev =>
      prev.map(p => (p.componentId === updated.componentId ? updated : p))
    );
  };

  const handleToggleEditPosition = (componentId: number) => {
    setSelectedComponentId(componentId);
    setIsEditingPosition(prev => !prev);
  };

  const handleResetToOptimal = () => {
    setPlacements(JSON.parse(JSON.stringify(DEFAULT_PLACEMENTS)));
    setSelectedComponentId(null);
    setIsEditingPosition(false);
  };

  const handleExplodedOffsetChange = (multiplier: number) => {
    setPlacements(prev =>
      prev.map(p => {
        const defaultP = DEFAULT_PLACEMENTS.find(dp => dp.componentId === p.componentId);
        if (!defaultP) return p;

        const basePos = defaultP.position;
        const offset = defaultP.explodedOffset;
        return {
          ...p,
          position: [
            basePos[0] + offset[0] * multiplier,
            basePos[1] + offset[1] * multiplier,
            basePos[2] + offset[2] * multiplier
          ]
        };
      })
    );
  };

  const handleApplyStepCamera = (step: PresentationStep) => {
    if (step.cameraView) {
      setViewMode(step.cameraView);
    }
    setDisplayMode(step.displayMode);
    setShowLabels(step.showLabels);

    if (step.highlightedComponentId) {
      setSelectedComponentId(step.highlightedComponentId);
    } else {
      setSelectedComponentId(null);
    }
  };

  const currentPlacement = placements.find(p => p.componentId === selectedComponentId);
  const currentSpec = specs.find(s => s.id === selectedComponentId);
  const activeLangConfig = SUPPORTED_LANGUAGES.find(l => l.id === audioLanguage) || SUPPORTED_LANGUAGES[0];

  return (
    <div id="smartshield-root" className="h-screen w-screen flex flex-col bg-[#0c0d0f] text-[#e0e0e0] overflow-hidden select-none font-sans">
      {/* 1. Header Bar with SCADA status & Language Controls */}
      <Header
        overallHazardLevel={telemetry.overallHazardLevel}
        onOpenDashboard={() => setIsDashboardOpen(true)}
        onStartPresentation={() => setIsPresentationOpen(true)}
        onOpenWiring={() => setIsWiringOpen(true)}
        onOpenBOM={() => setIsBOMOpen(true)}
        audioLanguage={audioLanguage}
        onLanguageChange={(newLang) => {
          setAudioLanguage(newLang);
          handleQuickVoiceBroadcast(newLang);
        }}
        onQuickVoiceTest={() => handleQuickVoiceBroadcast(audioLanguage)}
      />

      {/* Floating Real-Time Voice Broadcast Subtitle Toast */}
      {activeVoiceToast && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded bg-black/90 border border-[#00ff00] text-white shadow-2xl flex items-center gap-3 animate-bounce">
          <div className="w-8 h-8 rounded bg-[#00ff00]/20 border border-[#00ff00] flex items-center justify-center text-[#00ff00] shrink-0">
            <Volume2 className="w-4 h-4 animate-pulse" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold text-[#00ff00] uppercase">
                DFPLAYER 8Ω/1W AUDIO BROADCAST [{activeVoiceToast.langName}]
              </span>
              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-[#2a2d32] text-gray-300">
                SD:/{activeLangConfig.dfPlayerFolder}
              </span>
            </div>
            <div className="text-xs sm:text-sm font-medium text-white max-w-md sm:max-w-lg mt-0.5">
              "{activeVoiceToast.text}"
            </div>
          </div>
          <button 
            onClick={() => setActiveVoiceToast(null)}
            className="text-gray-400 hover:text-white p-1 ml-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. Main Middle Workspace */}
      <div className="flex-1 flex min-h-0 relative overflow-hidden">
        {/* Left Professional Viewport Toolbar */}
        <Toolbar
          displayMode={displayMode}
          viewMode={viewMode}
          showLabels={showLabels}
          isAutoRotating={isAutoRotating}
          selectedComponentId={selectedComponentId}
          onSetDisplayMode={setDisplayMode}
          onSetViewMode={setViewMode}
          onToggleLabels={() => setShowLabels(prev => !prev)}
          onToggleAutoRotate={() => setIsAutoRotating(prev => !prev)}
          onResetToOptimal={handleResetToOptimal}
          onExplodedOffsetChange={handleExplodedOffsetChange}
        />

        {/* Central 3D Canvas Viewport */}
        <main className="flex-1 h-full relative bg-[#121316] overflow-hidden">
          <HelmetCanvas
            placements={placements}
            specs={specs}
            selectedComponentId={selectedComponentId}
            displayMode={displayMode}
            viewMode={viewMode}
            showLabels={showLabels}
            isAutoRotating={isAutoRotating}
            telemetry={telemetry}
            thresholds={safetyThresholds}
            onSelectComponent={handleSelectComponent}
            onUpdatePlacement={handleUpdatePlacement}
          />

          {/* Live Voice Broadcast Active Toast in 3D Viewport */}
          {activeVoiceToast && (
            <div 
              id="active-voice-toast"
              className="absolute top-20 left-1/2 -translate-x-1/2 z-30 max-w-lg w-[90%] sm:w-auto px-4 py-2.5 rounded bg-[#151619]/95 backdrop-blur border border-[#f27d26] shadow-2xl flex items-center gap-3 animate-fade-in text-white"
            >
              <div className="w-8 h-8 rounded bg-[#f27d26]/20 border border-[#f27d26] text-[#f27d26] flex items-center justify-center shrink-0">
                <Volume2 className="w-4 h-4 animate-pulse" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold uppercase text-[#f27d26]">
                    🔊 {activeVoiceToast.langName}
                  </span>
                  <span className="text-[9px] font-mono text-gray-400">
                    DFPlayer 8Ω / 1W Speaker
                  </span>
                </div>
                <p className="text-xs text-gray-100 font-sans mt-0.5 truncate sm:whitespace-normal leading-tight">
                  "{activeVoiceToast.text}"
                </p>
              </div>
              <button 
                onClick={() => setActiveVoiceToast(null)}
                className="text-gray-400 hover:text-white p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Floating Transform / Position Gizmo */}
          {isEditingPosition && currentPlacement && currentSpec && (
            <ComponentGizmo
              placement={currentPlacement}
              spec={currentSpec}
              onUpdatePlacement={handleUpdatePlacement}
              onResetPosition={handleResetPosition}
              onClose={() => setIsEditingPosition(false)}
            />
          )}
        </main>

        {/* Right Permanent Component Library Sidebar */}
        <ComponentSidebar
          specs={specs}
          placements={placements}
          selectedComponentId={selectedComponentId}
          telemetry={telemetry}
          thresholds={safetyThresholds}
          onSelectComponent={handleSelectComponent}
          onAddComponent={handleAddComponent}
          onRemoveComponent={handleRemoveComponent}
          onToggleVisibility={handleToggleVisibility}
          onResetPosition={handleResetPosition}
          onRotateComponent={handleRotateComponent}
          onOpenInspectModal={(spec) => setInspectedSpec(spec)}
          onAddAnotherComponent={handleAddAnotherComponent}
          isEditingPosition={isEditingPosition}
          onToggleEditPosition={handleToggleEditPosition}
        />
      </div>

      {/* 3. Bottom Hardware Specialist Telemetry Strip with Multilingual Voice Buttons */}
      <footer 
        id="bottom-telemetry-strip"
        className="h-auto bg-[#151619] border-t border-[#2a2d32] p-3 sm:p-4 flex flex-col md:flex-row gap-3 sm:gap-4 shrink-0 z-20"
      >
        <div className="flex-1 flex flex-col gap-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="text-[10px] font-bold text-[#f27d26] tracking-widest uppercase flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span>Live Safety Telemetry</span>
            </div>

            {/* Multilingual Voice Broadcast Controls in Bottom Strip */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center bg-[#0c0d0f] p-0.5 rounded border border-[#2a2d32]">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.id}
                    id={`footer-lang-${lang.id}`}
                    onClick={() => {
                      setAudioLanguage(lang.id);
                      handleQuickVoiceBroadcast(lang.id);
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all flex items-center gap-1 ${
                      audioLanguage === lang.id
                        ? 'bg-[#f27d26] text-black shadow-sm'
                        : 'text-gray-400 hover:text-white hover:bg-[#1c1e22]'
                    }`}
                    title={`Broadcast in ${lang.nativeName}`}
                  >
                    <span>{lang.flag}</span>
                    <span>{lang.code}</span>
                  </button>
                ))}
              </div>

              <button
                id="btn-footer-quick-voice"
                onClick={() => handleQuickVoiceBroadcast(audioLanguage)}
                className="px-2.5 py-1 rounded bg-[#2a2d32] hover:bg-[#3f434a] border border-[#f27d26]/40 hover:border-[#f27d26] text-xs font-mono font-semibold text-[#f27d26] flex items-center gap-1.5 transition-all"
                title="Play on-board speaker voice announcement"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span className="text-[10px]">
                  {audioLanguage === 'te' ? '🔊 తెలుగు (ఆంధ్రప్రదేశ్ AP)' : audioLanguage === 'hi' ? '🔊 हिन्दी वॉयस अलर्ट' : '🔊 VOICE BROADCAST'}
                </span>
              </button>

              <span className="text-[10px] font-mono text-[#00ff00] hidden sm:inline">
                NODE #HELMET-04 • {telemetry.transmissionStatus ? telemetry.transmissionStatus.toUpperCase() : 'ACTIVE CONNECTED'}
              </span>

              <button 
                onClick={() => setIsDashboardOpen(true)}
                className="text-[10px] font-mono text-[#f27d26] underline hover:text-white uppercase ml-1"
              >
                Full SCADA View &rarr;
              </button>
            </div>
          </div>

          {/* Telemetry Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {/* Ambient Temp */}
            <div className="p-2 bg-[#1c1e22] rounded border border-[#2a2d32] flex flex-col justify-between">
              <div className="text-[9px] font-mono text-gray-400 uppercase">AMBIENT TEMP</div>
              <div className="text-sm font-bold font-mono text-white mt-0.5">
                {(telemetry.temperature ?? 34.5).toFixed(1)}°C
              </div>
              <div className="w-full bg-[#0c0d0f] h-1 rounded-full overflow-hidden mt-1.5">
                <div 
                  className={`h-full ${(telemetry.temperature ?? 34.5) > 45 ? 'bg-red-500' : (telemetry.temperature ?? 34.5) > 38 ? 'bg-amber-500' : 'bg-[#00ff00]'}`} 
                  style={{ width: `${Math.min(100, ((telemetry.temperature ?? 34.5) / 60) * 100)}%` }}
                />
              </div>
            </div>

            {/* Toxic Gas Level */}
            <div className="p-2 bg-[#1c1e22] rounded border border-[#2a2d32] flex flex-col justify-between">
              <div className="text-[9px] font-mono text-gray-400 uppercase">GAS LEVEL (CO/CH4)</div>
              <div className="text-sm font-bold font-mono text-white mt-0.5">
                {(telemetry.gasCoPpm ?? 4.2).toFixed(0)} PPM
              </div>
              <div className="w-full bg-[#0c0d0f] h-1 rounded-full overflow-hidden mt-1.5">
                <div 
                  className={`h-full ${(telemetry.gasCoPpm ?? 4.2) > 100 ? 'bg-red-500' : (telemetry.gasCoPpm ?? 4.2) > 50 ? 'bg-amber-500' : 'bg-[#00ff00]'}`} 
                  style={{ width: `${Math.min(100, ((telemetry.gasCoPpm ?? 4.2) / 200) * 100)}%` }}
                />
              </div>
            </div>

            {/* Heart Rate / SpO2 */}
            <div className="p-2 bg-[#1c1e22] rounded border border-[#2a2d32] flex flex-col justify-between">
              <div className="text-[9px] font-mono text-gray-400 uppercase">HEART RATE / SpO2</div>
              <div className="text-sm font-bold font-mono text-white mt-0.5">
                {telemetry.heartRate ?? 78} BPM <span className="text-[10px] text-gray-400 font-normal">| {telemetry.spo2 ?? 98}%</span>
              </div>
              <div className="w-full bg-[#0c0d0f] h-1 rounded-full overflow-hidden mt-1.5">
                <div 
                  className={`h-full ${(telemetry.heartRate ?? 78) > 120 || (telemetry.heartRate ?? 78) < 50 ? 'bg-red-500' : 'bg-[#00ff00]'}`} 
                  style={{ width: `${Math.min(100, ((telemetry.heartRate ?? 78) / 160) * 100)}%` }}
                />
              </div>
            </div>

            {/* Relative Humidity */}
            <div className="p-2 bg-[#1c1e22] rounded border border-[#2a2d32] flex flex-col justify-between">
              <div className="text-[9px] font-mono text-gray-400 uppercase">HUMIDITY RH</div>
              <div className="text-sm font-bold font-mono text-white mt-0.5">
                {(telemetry.humidity ?? 48.0).toFixed(1)}%
              </div>
              <div className="w-full bg-[#0c0d0f] h-1 rounded-full overflow-hidden mt-1.5">
                <div 
                  className={`h-full ${(telemetry.humidity ?? 48.0) > 85 ? 'bg-amber-500' : 'bg-[#00ff00]'}`} 
                  style={{ width: `${Math.min(100, (telemetry.humidity ?? 48.0))}%` }}
                />
              </div>
            </div>

            {/* Air Quality PM2.5 */}
            <div className="p-2 bg-[#1c1e22] rounded border border-[#2a2d32] flex flex-col justify-between">
              <div className="text-[9px] font-mono text-gray-400 uppercase">AIR PARTICLES PM2.5</div>
              <div className="text-sm font-bold font-mono text-white mt-0.5">
                {(telemetry.pm25 ?? 18.2).toFixed(0)} µg/m³
              </div>
              <div className="w-full bg-[#0c0d0f] h-1 rounded-full overflow-hidden mt-1.5">
                <div 
                  className={`h-full ${(telemetry.pm25 ?? 18.2) > 150 ? 'bg-red-500' : (telemetry.pm25 ?? 18.2) > 55 ? 'bg-amber-500' : 'bg-[#00ff00]'}`} 
                  style={{ width: `${Math.min(100, ((telemetry.pm25 ?? 18.2) / 250) * 100)}%` }}
                />
              </div>
            </div>

            {/* Battery / Power */}
            <div className="p-2 bg-[#1c1e22] rounded border border-[#2a2d32] flex flex-col justify-between">
              <div className="text-[9px] font-mono text-gray-400 uppercase">BATTERY & VOLTAGE</div>
              <div className="text-sm font-bold font-mono text-white mt-0.5">
                {telemetry.batteryPercent ?? 88}% <span className="text-[10px] text-gray-400 font-normal">| {(telemetry.batteryVoltage ?? 3.98).toFixed(2)}V</span>
              </div>
              <div className="w-full bg-[#0c0d0f] h-1 rounded-full overflow-hidden mt-1.5">
                <div 
                  className={`h-full ${(telemetry.batteryPercent ?? 88) < 20 ? 'bg-red-500' : 'bg-[#00ff00]'}`} 
                  style={{ width: `${telemetry.batteryPercent ?? 88}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Safety Status Block */}
        <div 
          onClick={() => setIsDashboardOpen(true)}
          className={`w-full md:w-48 rounded p-3 flex flex-col justify-between cursor-pointer transition-all hover:scale-[1.02] ${
            telemetry.overallHazardLevel === 'safe'
              ? 'bg-[#f27d26] text-black shadow-lg shadow-[#f27d26]/10'
              : telemetry.overallHazardLevel === 'caution'
              ? 'bg-amber-500 text-black'
              : 'bg-red-600 text-white animate-pulse'
          }`}
          title="Click to open full Emergency & Hazard SCADA Simulation Panel"
        >
          <div className="text-[10px] font-bold uppercase leading-none">Safety Status</div>
          <div className="text-xl sm:text-2xl font-bold font-mono leading-none my-1">
            {telemetry.overallHazardLevel === 'safe' ? 'OPTIMAL' : telemetry.overallHazardLevel.toUpperCase()}
          </div>
          <div className="text-[9px] font-semibold opacity-90">
            {telemetry.overallHazardLevel === 'safe'
              ? 'All sensors reporting within safety thresholds.'
              : `${telemetry.safetyStatusTitle || 'Hazard Active'} — click to inspect.`}
          </div>
        </div>
      </footer>

      {/* ------------------------------------------------------------- */}
      {/* MODALS & OVERLAYS                                             */}
      {/* ------------------------------------------------------------- */}

      {/* Safety Dashboard Modal */}
      {isDashboardOpen && (
        <SafetyDashboard
          telemetry={telemetry}
          onUpdateTelemetry={setTelemetry}
          onClose={() => setIsDashboardOpen(false)}
          audioLanguage={audioLanguage}
          onLanguageChange={setAudioLanguage}
          thresholds={safetyThresholds}
          onUpdateThresholds={handleUpdateThresholds}
        />
      )}

      {/* Component Detailed Spec Sheet & Safety Thresholds Modal */}
      {inspectedSpec && (
        <ComponentModal
          spec={inspectedSpec}
          isMounted={placements.some(p => p.componentId === inspectedSpec.id && p.visible)}
          thresholds={safetyThresholds}
          onUpdateThresholds={handleUpdateThresholds}
          liveTelemetry={telemetry}
          audioLanguage={audioLanguage}
          onMountOrFocus={(spec) => {
            handleAddComponent(spec);
            setSelectedComponentId(spec.id);
          }}
          onClose={() => setInspectedSpec(null)}
        />
      )}

      {/* Electrical Wiring Matrix Modal */}
      {isWiringOpen && (
        <WiringModal
          onClose={() => setIsWiringOpen(false)}
          onSelectComponent={(id) => {
            setSelectedComponentId(id);
            setIsWiringOpen(false);
          }}
        />
      )}

      {/* Bill of Materials & Specifications Modal */}
      {isBOMOpen && (
        <BOMModal
          onClose={() => setIsBOMOpen(false)}
          onSelectComponent={(id) => {
            setSelectedComponentId(id);
            setIsBOMOpen(false);
          }}
        />
      )}

      {/* Guided EPICS Presentation Mode Overlay */}
      {isPresentationOpen && (
        <PresentationMode
          onClose={() => setIsPresentationOpen(false)}
          onApplyStepCamera={handleApplyStepCamera}
        />
      )}
    </div>
  );
}
