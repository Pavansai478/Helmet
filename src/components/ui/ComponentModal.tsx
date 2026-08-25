import React, { useState } from 'react';
import {
  X,
  ShieldAlert,
  Cpu,
  Zap,
  Activity,
  Radio,
  Layers,
  CheckCircle2,
  Sliders,
  Volume2,
  Speaker,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Gauge,
  SlidersHorizontal,
  Info
} from 'lucide-react';
import { ComponentSpec, AudioLanguage, HelmetSafetyThresholds, SafetyTelemetry } from '../../types/helmet';
import { getComponentDataUrl } from '../../utils/componentTextures';
import { SUPPORTED_LANGUAGES, SCENARIO_VOICE_PROMPTS, speakSafetyAlert, playBuzzerChime } from '../../utils/audioVoice';
import { getComponentThresholds, SAFETY_PRESETS } from '../../utils/safetyThresholdEngine';
import { getComponentLiveTelemetry } from '../../utils/componentTelemetry';

interface ComponentModalProps {
  spec: ComponentSpec | null;
  onClose: () => void;
  onMountOrFocus: (spec: ComponentSpec) => void;
  isMounted: boolean;
  thresholds: HelmetSafetyThresholds;
  onUpdateThresholds: (updated: Partial<HelmetSafetyThresholds>) => void;
  liveTelemetry: SafetyTelemetry;
  audioLanguage?: AudioLanguage;
}

export const ComponentModal: React.FC<ComponentModalProps> = ({
  spec,
  onClose,
  onMountOrFocus,
  isMounted,
  thresholds,
  onUpdateThresholds,
  liveTelemetry,
  audioLanguage = 'te'
}) => {
  const [activeTab, setActiveTab] = useState<'specs' | 'thresholds' | 'audio'>('specs');
  const [activeVoicePrompt, setActiveVoicePrompt] = useState<string | null>(null);
  const [testScenario, setTestScenario] = useState<string>('dust_hazard');
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  if (!spec) return null;

  const imageUrl = getComponentDataUrl(spec.id);
  const isAudioComponent = spec.id === 7 || spec.id === 8 || spec.id === 9 || spec.name.toLowerCase().includes('dfplayer') || spec.name.toLowerCase().includes('speaker');
  const thresholdInfo = getComponentThresholds(spec.id, thresholds, liveTelemetry);

  const handlePlayVoice = (scenarioId: string, lang: AudioLanguage) => {
    speakSafetyAlert({
      scenarioId,
      language: lang,
      onStart: (text, langName) => setActiveVoicePrompt(`[${langName}]: "${text}"`),
      onEnd: () => setActiveVoicePrompt(null)
    });
  };

  const handleApplyPreset = (presetThresholds: Partial<HelmetSafetyThresholds>, presetName: string) => {
    onUpdateThresholds(presetThresholds);
    playBuzzerChime(1200, 'low');
    setFeedbackToast(`Applied ${presetName}`);
    setTimeout(() => setFeedbackToast(null), 2500);
  };

  const handleParamChange = (key: keyof HelmetSafetyThresholds, value: number) => {
    onUpdateThresholds({ [key]: value });
  };

  const handleSimulateThresholdBreach = (scenarioId?: string) => {
    const sc = scenarioId || 'dust_hazard';
    playBuzzerChime(1800, 'high');
    const lang: AudioLanguage = (audioLanguage as AudioLanguage) || 'te';
    speakSafetyAlert({
      scenarioId: sc,
      language: lang,
      onStart: (text, langName) => setActiveVoicePrompt(`[Simulated Alarm in ${langName}]: "${text}"`),
      onEnd: () => setActiveVoicePrompt(null)
    });
  };

  return (
    <div 
      id="component-inspection-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div 
        id={`modal-comp-detail-${spec.id}`}
        className="relative w-full max-w-2xl bg-[#151619] border border-[#2a2d32] rounded-lg shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-[#1a1c1e] border-b border-[#2a2d32] flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded bg-[#2a2d32] border border-[#3f434a] text-[#f27d26] font-mono font-bold text-sm flex items-center justify-center shrink-0">
              #{spec.id}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-wide uppercase font-mono">
                  {spec.name}
                </h2>
                {thresholdInfo.hasThresholds && (
                  <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                    thresholdInfo.status === 'danger'
                      ? 'bg-red-500/20 text-red-400 border border-red-500/50 animate-pulse'
                      : thresholdInfo.status === 'caution'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                  }`}>
                    {thresholdInfo.status.toUpperCase()}
                  </span>
                )}
              </div>
              <p className="text-xs font-mono text-gray-400 mt-0.5">
                Model: <span className="text-[#f27d26] font-semibold">{spec.modelCode}</span> • Category: <span className="text-gray-300">{spec.category}</span>
              </p>
            </div>
          </div>

          <button
            id="btn-close-comp-modal"
            onClick={onClose}
            className="w-8 h-8 rounded bg-[#2a2d32] hover:bg-[#3f434a] text-gray-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation Header */}
        <div className="flex items-center px-4 bg-[#121316] border-b border-[#2a2d32] gap-1 overflow-x-auto">
          <button
            id="modal-tab-specs"
            onClick={() => setActiveTab('specs')}
            className={`px-3.5 py-2.5 text-xs font-mono font-bold flex items-center gap-1.5 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'specs'
                ? 'border-[#f27d26] text-[#f27d26]'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span>SPECIFICATIONS & PINOUT</span>
          </button>

          {thresholdInfo.hasThresholds && (
            <button
              id="modal-tab-thresholds"
              onClick={() => setActiveTab('thresholds')}
              className={`px-3.5 py-2.5 text-xs font-mono font-bold flex items-center gap-1.5 border-b-2 transition-all whitespace-nowrap ${
                activeTab === 'thresholds'
                  ? 'border-[#f27d26] text-[#f27d26]'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#f27d26]" />
              <span>SAFETY THRESHOLDS & CALIBRATION</span>
              <span className="px-1.5 py-0.2 rounded-full bg-[#f27d26]/20 text-[#f27d26] text-[9px]">
                {thresholdInfo.params.length}
              </span>
            </button>
          )}

          {isAudioComponent && (
            <button
              id="modal-tab-audio"
              onClick={() => setActiveTab('audio')}
              className={`px-3.5 py-2.5 text-xs font-mono font-bold flex items-center gap-1.5 border-b-2 transition-all whitespace-nowrap ${
                activeTab === 'audio'
                  ? 'border-[#f27d26] text-[#f27d26]'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <Speaker className="w-3.5 h-3.5 text-[#00ff00]" />
              <span>MULTILINGUAL AUDIO TEST</span>
            </button>
          )}
        </div>

        {/* Floating Notification Toast */}
        {feedbackToast && (
          <div className="bg-[#00ff00]/10 border-b border-[#00ff00]/40 px-4 py-1.5 text-xs text-[#00ff00] font-mono flex items-center justify-between animate-fade-in">
            <span>✓ {feedbackToast}</span>
            <span className="text-[10px] text-gray-400">Live Thresholds Updated</span>
          </div>
        )}

        {/* Scrollable Content Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 custom-scrollbar flex-1">
          {/* TAB 1: SPECIFICATIONS */}
          {activeTab === 'specs' && (
            <div className="space-y-4 animate-fade-in">
              {/* Top Physical Render & Key Specs Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                {/* Visual Thumbnail */}
                <div className="md:col-span-5 bg-[#0c0d0f] rounded p-3 border border-[#2a2d32] shadow-inner flex flex-col items-center justify-center">
                  <img
                    src={imageUrl}
                    alt={spec.name}
                    className="w-full h-40 object-contain rounded"
                    referrerPolicy="no-referrer"
                  />
                  <span className="text-[10px] font-mono text-gray-400 mt-2">
                    CAD SPEC • {spec.dimensionsMm}
                  </span>
                </div>

                {/* Quick Metrics Cards */}
                <div className="md:col-span-7 grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded bg-[#1c1e22] border border-[#2a2d32]">
                    <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-medium mb-0.5">
                      <Zap className="w-3 h-3 text-[#f27d26]" />
                      <span>INPUT VOLTAGE</span>
                    </div>
                    <div className="text-xs font-bold text-white font-mono">
                      {spec.inputVoltage}
                    </div>
                  </div>

                  <div className="p-2.5 rounded bg-[#1c1e22] border border-[#2a2d32]">
                    <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-medium mb-0.5">
                      <Cpu className="w-3 h-3 text-[#f27d26]" />
                      <span>BUS PROTOCOL</span>
                    </div>
                    <div className="text-xs font-bold text-white font-mono truncate">
                      {spec.connectionType}
                    </div>
                  </div>

                  <div className="col-span-2 p-2.5 rounded bg-[#1c1e22] border border-[#2a2d32]">
                    <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-medium mb-0.5">
                      <Layers className="w-3 h-3 text-[#00ff00]" />
                      <span>MOUNTING ZONE (OUTER SURFACE)</span>
                    </div>
                    <div className="text-xs font-semibold text-[#00ff00] font-mono">
                      {spec.recommendedPosition}
                    </div>
                    <p className="text-[11px] text-gray-400 mt-1 italic">
                      "{spec.positionJustification}"
                    </p>
                  </div>
                </div>
              </div>

              {/* Threshold Quick Jump Banner */}
              {thresholdInfo.hasThresholds && (
                <div className="p-3 rounded bg-[#1c1e22] border border-[#f27d26]/40 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Gauge className="w-4 h-4 text-[#f27d26]" />
                    <div>
                      <div className="text-xs font-bold text-white font-mono">
                        Safety Thresholds Configurable ({thresholdInfo.params.length} parameters)
                      </div>
                      <div className="text-[11px] text-gray-400 font-mono">
                        {thresholdInfo.telemetrySummary}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('thresholds')}
                    className="px-2.5 py-1 rounded bg-[#f27d26] hover:bg-[#ffa057] text-black font-mono font-bold text-xs shrink-0 flex items-center gap-1 transition-all"
                  >
                    <Sliders className="w-3 h-3" />
                    <span>CONFIGURE</span>
                  </button>
                </div>
              )}

              {/* LIVE SAFETY TELEMETRY & SENSOR HEALTH READOUT */}
              {(() => {
                const liveTel = getComponentLiveTelemetry(spec.id, liveTelemetry, thresholds);
                const statusColor = liveTel.status === 'danger'
                  ? 'bg-red-950/60 text-red-400 border-red-700'
                  : liveTel.status === 'caution'
                  ? 'bg-amber-950/60 text-amber-300 border-amber-700'
                  : 'bg-emerald-950/40 text-emerald-300 border-emerald-700';

                return (
                  <div className="p-3.5 rounded bg-[#0f1114] border border-[#2e333b] shadow-inner space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="relative flex h-2.5 w-2.5">
                          <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
                            liveTel.status === 'danger' ? 'bg-red-500 animate-ping' : liveTel.status === 'caution' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'
                          }`} />
                          <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                            liveTel.status === 'danger' ? 'bg-red-500' : liveTel.status === 'caution' ? 'bg-amber-400' : 'bg-emerald-400'
                          }`} />
                        </span>
                        <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                          <Activity className="w-3.5 h-3.5 text-[#f27d26]" />
                          Live Safety Telemetry & Sensor Output
                        </h3>
                      </div>

                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${statusColor}`}>
                        {liveTel.status.toUpperCase()} • {liveTel.statusText}
                      </span>
                    </div>

                    {/* Metric Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                      <div className="p-2.5 rounded bg-[#17191e] border border-[#282c35]">
                        <div className="text-[9px] font-mono text-gray-400 uppercase">{liveTel.primaryMetric.label}</div>
                        <div className="text-base font-bold text-white font-mono mt-0.5 flex items-baseline gap-1">
                          <span>{liveTel.primaryMetric.value}</span>
                          <span className="text-xs text-gray-400 font-normal">{liveTel.primaryMetric.unit !== 'Nominal' ? liveTel.primaryMetric.unit : ''}</span>
                        </div>
                      </div>

                      {liveTel.secondaryMetrics.map((sec, idx) => (
                        <div key={idx} className="p-2.5 rounded bg-[#17191e] border border-[#282c35]">
                          <div className="text-[9px] font-mono text-gray-400 uppercase">{sec.label}</div>
                          <div className="text-xs font-bold font-mono mt-0.5 text-gray-200">
                            {sec.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Safety Threshold Comparison */}
                    {liveTel.thresholdComparison && (
                      <div className="pt-1">
                        <div className="flex justify-between text-[10px] font-mono text-gray-400 mb-1">
                          <span>Current vs Safety Baseline</span>
                          <span>Caution: {liveTel.thresholdComparison.cautionLimit}{liveTel.thresholdComparison.unit} | Danger: {liveTel.thresholdComparison.dangerLimit}{liveTel.thresholdComparison.unit}</span>
                        </div>
                        <div className="w-full bg-[#1c1e22] h-2 rounded-full overflow-hidden border border-[#2a2d32]">
                          <div 
                            className={`h-full transition-all duration-300 ${
                              liveTel.status === 'danger' ? 'bg-red-500' : liveTel.status === 'caution' ? 'bg-amber-400' : 'bg-emerald-400'
                            }`}
                            style={{ width: `${Math.min(100, Math.max(5, liveTel.thresholdComparison.percentage))}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Functional Purpose */}
              <div className="p-3.5 rounded bg-[#1c1e22] border border-[#2a2d32]">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-1.5 flex items-center gap-1.5 font-mono">
                  <Activity className="w-3.5 h-3.5 text-[#f27d26]" />
                  Primary Purpose & Functionality
                </h3>
                <p className="text-xs text-gray-300 leading-relaxed">
                  {spec.purpose}
                </p>
              </div>

              {/* Role in SmartShield Helmet Architecture */}
              <div className="p-3.5 rounded bg-[#1c1e22] border border-[#2a2d32]">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-1.5 flex items-center gap-1.5 font-mono">
                  <Radio className="w-3.5 h-3.5 text-[#00ff00]" />
                  Role in SmartShield Helmet Pipeline
                </h3>
                <p className="text-xs text-gray-300 leading-relaxed">
                  {spec.roleInHelmet}
                </p>
              </div>

              {/* Thermal Power Plant Hazard Addressed */}
              <div className="p-3.5 rounded bg-red-950/20 border border-red-900/50">
                <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5 font-mono">
                  <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
                  Thermal Power Plant Hazard Addressed
                </h3>
                <p className="text-xs text-red-200 leading-relaxed">
                  {spec.thermalPlantHazard}
                </p>
              </div>

              {/* Pinout & GPIO Connection Netlist */}
              <div className="p-3.5 rounded bg-[#1c1e22] border border-[#2a2d32]">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-1.5 font-mono">
                  <Cpu className="w-3.5 h-3.5 text-[#f27d26]" />
                  Pinout & Electrical Connections
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="border-b border-[#2a2d32] text-gray-400">
                        <th className="pb-1.5 font-semibold">Pin / Terminal</th>
                        <th className="pb-1.5 font-semibold">Signal Function</th>
                        <th className="pb-1.5 font-semibold">Connected Subsystem</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2a2d32]">
                      {spec.pinout.map((p, idx) => (
                        <tr key={idx} className="hover:bg-[#2a2d32]/40">
                          <td className="py-1 text-[#f27d26] font-bold">{p.pin}</td>
                          <td className="py-1 text-gray-300">{p.function}</td>
                          <td className="py-1 text-[#00ff00]">{p.connectedTo}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SAFETY THRESHOLDS & ALARM CALIBRATION */}
          {activeTab === 'thresholds' && thresholdInfo.hasThresholds && (
            <div className="space-y-4 animate-fade-in">
              {/* Telemetry Live Status Monitor Card */}
              <div className="p-3.5 rounded bg-[#1c1e22] border border-[#2a2d32]">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${
                      thresholdInfo.status === 'danger'
                        ? 'bg-red-500 animate-ping'
                        : thresholdInfo.status === 'caution'
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                    }`} />
                    <span className="text-xs font-mono font-bold text-white uppercase">
                      Live Telemetry & Evaluation
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-gray-400">
                    500ms Edge Polling
                  </span>
                </div>
                <div className="p-2.5 rounded bg-[#0c0d0f] border border-[#2a2d32] flex items-center justify-between">
                  <span className="text-xs font-mono text-[#00ff00]">
                    {thresholdInfo.telemetrySummary}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                    thresholdInfo.status === 'danger'
                      ? 'bg-red-500 text-white'
                      : thresholdInfo.status === 'caution'
                      ? 'bg-amber-500 text-black'
                      : 'bg-emerald-600 text-white'
                  }`}>
                    {thresholdInfo.status.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Threshold Calibration Controls for this component */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono font-bold uppercase text-white flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-[#f27d26]" />
                    <span>Adjust Safety Alarm Limits</span>
                  </h3>
                  <span className="text-[10px] font-mono text-gray-400">
                    Changes apply immediately to SCADA & Voice warnings
                  </span>
                </div>

                {thresholdInfo.params.map((param) => {
                  const currentValue = thresholds[param.key] as number;
                  const isBreached = param.levelType === 'max_danger' 
                    ? param.currentTelemetryValue >= currentValue
                    : param.levelType === 'min_danger'
                    ? param.currentTelemetryValue <= currentValue
                    : false;

                  return (
                    <div 
                      key={param.key}
                      className={`p-3.5 rounded bg-[#1c1e22] border transition-all ${
                        isBreached 
                          ? 'border-red-500/80 bg-red-950/20 shadow-[0_0_12px_rgba(239,68,68,0.15)]'
                          : 'border-[#2a2d32] hover:border-gray-600'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <div className="text-xs font-bold text-white font-mono flex items-center gap-2">
                            <span>{param.label}</span>
                            {isBreached && (
                              <span className="px-1.5 py-0.2 rounded bg-red-500 text-white text-[8px] font-mono font-bold animate-pulse">
                                THRESHOLD BREACHED
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-gray-400 mt-0.5">
                            {param.description}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-sm font-bold font-mono text-[#f27d26] bg-[#0c0d0f] px-2.5 py-1 rounded border border-[#2a2d32]">
                            {currentValue} <span className="text-[10px] text-gray-400">{param.unit}</span>
                          </div>
                        </div>
                      </div>

                      {/* Range Slider & Steppers */}
                      <div className="flex items-center gap-3 mt-3">
                        <span className="text-[10px] font-mono text-gray-500 min-w-[32px]">
                          {param.min}
                        </span>
                        <input
                          type="range"
                          min={param.min}
                          max={param.max}
                          step={param.step}
                          value={currentValue}
                          onChange={(e) => handleParamChange(param.key, parseFloat(e.target.value))}
                          className="flex-1 accent-[#f27d26] cursor-pointer h-1.5 bg-[#0c0d0f] rounded-lg"
                        />
                        <span className="text-[10px] font-mono text-gray-500 min-w-[32px] text-right">
                          {param.max}
                        </span>
                      </div>

                      {/* Quick Stepper Buttons */}
                      <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-[#2a2d32]/60 text-[10px] font-mono">
                        <span className="text-gray-500 text-[10px] italic">
                          {param.oshaStandardNote}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleParamChange(param.key, Math.max(param.min, currentValue - param.step))}
                            className="px-2 py-0.5 rounded bg-[#2a2d32] hover:bg-[#3f434a] text-gray-200"
                          >
                            -{param.step}
                          </button>
                          <button
                            onClick={() => handleParamChange(param.key, Math.min(param.max, currentValue + param.step))}
                            className="px-2 py-0.5 rounded bg-[#2a2d32] hover:bg-[#3f434a] text-gray-200"
                          >
                            +{param.step}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Quick Preset Library */}
              <div className="p-3 rounded bg-[#1a1c1e] border border-[#2a2d32]">
                <div className="text-xs font-mono font-bold text-white mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#f27d26]" />
                  <span>Industry Preset Standards</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {SAFETY_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => handleApplyPreset(preset.thresholds, preset.name)}
                      className="p-2 rounded bg-[#2a2d32] hover:bg-[#3f434a] text-left border border-[#3f434a] transition-all group"
                    >
                      <div className="text-[11px] font-bold text-white group-hover:text-[#f27d26] truncate">
                        {preset.name}
                      </div>
                      <div className="text-[9px] text-gray-400 truncate mt-0.5">
                        {preset.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Simulation Test Trigger */}
              <div className="p-3.5 rounded bg-amber-950/20 border border-amber-900/50 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-amber-300 font-mono flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                    <span>Simulate Threshold Alarm Breach</span>
                  </div>
                  <p className="text-[11px] text-amber-200/80 mt-0.5">
                    Fires speaker buzzer tone and triggers Telugu/Hindi/English voice broadcast.
                  </p>
                </div>
                <button
                  id="btn-test-component-alarm"
                  onClick={() => handleSimulateThresholdBreach(thresholdInfo.simulatedScenarioId)}
                  className="px-3 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-black font-mono font-bold text-xs shrink-0 flex items-center gap-1.5 transition-all shadow-md"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>TEST ALARM AUDIO</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: AUDIO & MULTILINGUAL VOICE TEST */}
          {activeTab === 'audio' && isAudioComponent && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-4 rounded bg-[#1a1c1e] border border-[#f27d26]/50 shadow-md">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Speaker className="w-4 h-4 text-[#f27d26]" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                      Multilingual Voice Warning Audio Test (Telugu, Hindi, English)
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono text-[#00ff00]">8Ω 1W SPEAKER SIMULATOR</span>
                </div>
                <p className="text-xs text-gray-300 mb-3">
                  The DFPlayer Mini stores vernacular voice warnings on MicroSD storage so workers in APGENCO / TSGENCO and NTPC power plants hear life-saving instructions in their native language:
                </p>

                {/* Scenario selector */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {['dust_hazard', 'gas_leak', 'heat_stress', 'fall_emergency', 'normal'].map((scId) => (
                    <button
                      key={scId}
                      onClick={() => setTestScenario(scId)}
                      className={`px-2 py-1 rounded text-[10px] font-mono uppercase transition-all ${
                        testScenario === scId 
                          ? 'bg-[#f27d26] text-black font-bold' 
                          : 'bg-[#2a2d32] text-gray-300 hover:text-white'
                      }`}
                    >
                      {scId.replace('_', ' ')}
                    </button>
                  ))}
                </div>

                {/* Interactive Broadcast Buttons for Telugu, Hindi, English */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    id="modal-test-voice-telugu"
                    onClick={() => handlePlayVoice(testScenario, 'te')}
                    className="p-2.5 rounded bg-[#2a2d32] hover:bg-[#3f434a] border border-[#f27d26]/40 text-left transition-all group"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-[#f27d26] font-mono mb-1">
                      <span>🇮🇳 తెలుగు (Andhra Pradesh AP)</span>
                      <Volume2 className="w-3.5 h-3.5 text-[#f27d26] group-hover:scale-110" />
                    </div>
                    <div className="text-[10px] text-gray-200 font-sans line-clamp-2">
                      {SCENARIO_VOICE_PROMPTS[testScenario]?.te}
                    </div>
                    <div className="text-[9px] font-mono text-[#00ff00] mt-1.5">SD:/03_TELUGU_AP/track.mp3</div>
                  </button>

                  <button
                    id="modal-test-voice-hindi"
                    onClick={() => handlePlayVoice(testScenario, 'hi')}
                    className="p-2.5 rounded bg-[#2a2d32] hover:bg-[#3f434a] border border-[#f27d26]/40 text-left transition-all group"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-[#f27d26] font-mono mb-1">
                      <span>🇮🇳 हिन्दी (Hindi)</span>
                      <Volume2 className="w-3.5 h-3.5 text-[#f27d26] group-hover:scale-110" />
                    </div>
                    <div className="text-[10px] text-gray-300 font-sans line-clamp-2">
                      {SCENARIO_VOICE_PROMPTS[testScenario]?.hi}
                    </div>
                    <div className="text-[9px] font-mono text-[#00ff00] mt-1.5">SD:/02_HI/track.mp3</div>
                  </button>

                  <button
                    id="modal-test-voice-english"
                    onClick={() => handlePlayVoice(testScenario, 'en')}
                    className="p-2.5 rounded bg-[#2a2d32] hover:bg-[#3f434a] border border-[#f27d26]/40 text-left transition-all group"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-[#f27d26] font-mono mb-1">
                      <span>🌐 English</span>
                      <Volume2 className="w-3.5 h-3.5 text-[#f27d26] group-hover:scale-110" />
                    </div>
                    <div className="text-[10px] text-gray-300 font-sans line-clamp-2">
                      {SCENARIO_VOICE_PROMPTS[testScenario]?.en}
                    </div>
                    <div className="text-[9px] font-mono text-[#00ff00] mt-1.5">SD:/01_EN/track.mp3</div>
                  </button>
                </div>

                {activeVoicePrompt && (
                  <div className="mt-2.5 p-2 rounded bg-[#0c0d0f] border border-[#00ff00] text-[#00ff00] text-xs font-mono animate-pulse">
                    🔊 Broadcasting: {activeVoicePrompt}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="p-3.5 sm:p-4 bg-[#1a1c1e] border-t border-[#2a2d32] flex items-center justify-between">
          <span className="text-xs text-gray-400 font-mono">
            {isMounted ? '✅ MOUNTED ON HELMET SURFACE' : '⚪ IN STORAGE LIBRARY'}
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded bg-[#2a2d32] hover:bg-[#3f434a] text-gray-300 text-xs font-mono font-medium transition-colors"
            >
              CLOSE
            </button>
            <button
              id={`btn-modal-action-${spec.id}`}
              onClick={() => {
                onMountOrFocus(spec);
                onClose();
              }}
              className="px-4 py-1.5 rounded bg-[#f27d26] hover:bg-[#ffa057] text-black text-xs font-mono font-bold transition-all flex items-center gap-1.5"
            >
              {isMounted ? 'FOCUS IN 3D' : 'ADD TO HELMET'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
