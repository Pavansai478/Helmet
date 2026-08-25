import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Trash2, 
  Move, 
  Rotate3d, 
  Eye, 
  EyeOff, 
  RotateCcw, 
  Info, 
  Search, 
  ChevronRight, 
  ChevronLeft,
  CheckCircle2,
  PlusCircle,
  Activity,
  AlertTriangle,
  Flame,
  ShieldAlert,
  Zap,
  Gauge
} from 'lucide-react';
import { ComponentPlacement, ComponentSpec, SafetyTelemetry, HelmetSafetyThresholds, DEFAULT_SAFETY_THRESHOLDS } from '../../types/helmet';
import { getComponentDataUrl } from '../../utils/componentTextures';
import { getComponentLiveTelemetry } from '../../utils/componentTelemetry';

interface ComponentSidebarProps {
  specs: ComponentSpec[];
  placements: ComponentPlacement[];
  selectedComponentId: number | null;
  telemetry?: SafetyTelemetry;
  thresholds?: HelmetSafetyThresholds;
  onSelectComponent: (componentId: number | null) => void;
  onAddComponent: (spec: ComponentSpec) => void;
  onRemoveComponent: (componentId: number) => void;
  onToggleVisibility: (componentId: number) => void;
  onResetPosition: (componentId: number) => void;
  onRotateComponent: (componentId: number) => void;
  onOpenInspectModal: (spec: ComponentSpec) => void;
  onAddAnotherComponent: (spec: ComponentSpec) => void;
  isEditingPosition: boolean;
  onToggleEditPosition: (componentId: number) => void;
}

export const ComponentSidebar: React.FC<ComponentSidebarProps> = ({
  specs,
  placements,
  selectedComponentId,
  telemetry,
  thresholds = DEFAULT_SAFETY_THRESHOLDS,
  onSelectComponent,
  onAddComponent,
  onRemoveComponent,
  onToggleVisibility,
  onResetPosition,
  onRotateComponent,
  onOpenInspectModal,
  onAddAnotherComponent,
  isEditingPosition,
  onToggleEditPosition
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [safetyFilter, setSafetyFilter] = useState<'all' | 'alert_only'>('all');

  const categories = [
    'All',
    'Microcontroller',
    'Environmental',
    'Physiological',
    'Audio & Display',
    'Wireless & Telemetry',
    'Power Management'
  ];

  // Dummy fallback telemetry if undefined
  const currentTelemetry: SafetyTelemetry = useMemo(() => {
    return telemetry || {
      temperature: 28.4,
      humidity: 58.2,
      pm25: 18.2,
      pm10: 32.6,
      gasCoPpm: 4.2,
      gasCombustiblePpm: 84.0,
      heartRate: 76,
      spo2: 98.4,
      impactG: 1.02,
      isFallAlert: false,
      batteryPercent: 88,
      batteryVoltage: 4.12,
      overallHazardLevel: 'safe',
      activeAlerts: [],
      timestamp: new Date().toLocaleTimeString()
    };
  }, [telemetry]);

  // Filtered components
  const filteredSpecs = useMemo(() => {
    return specs.filter(spec => {
      const liveTel = getComponentLiveTelemetry(spec.id, currentTelemetry, thresholds);
      const matchesCategory = selectedCategory === 'All' || spec.category === selectedCategory;
      const matchesSearch = 
        spec.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        spec.modelCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        spec.purpose.toLowerCase().includes(searchQuery.toLowerCase()) ||
        spec.recommendedPosition.toLowerCase().includes(searchQuery.toLowerCase()) ||
        liveTel.primaryMetric.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        liveTel.primaryMetric.value.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesSafety = safetyFilter === 'all' || (safetyFilter === 'alert_only' && liveTel.status !== 'safe');

      return matchesCategory && matchesSearch && matchesSafety;
    });
  }, [specs, selectedCategory, searchQuery, safetyFilter, currentTelemetry, thresholds]);

  // Count active hazard components
  const alertCount = useMemo(() => {
    return specs.filter(spec => {
      const tel = getComponentLiveTelemetry(spec.id, currentTelemetry, thresholds);
      return tel.status !== 'safe';
    }).length;
  }, [specs, currentTelemetry, thresholds]);

  return (
    <aside
      id="components-sidebar-panel"
      className={`fixed lg:relative top-16 lg:top-0 right-0 bottom-0 z-20 bg-[#151619] border-l border-[#2a2d32] flex flex-col transition-all duration-300 shadow-2xl ${
        isCollapsed ? 'w-12' : 'w-84 sm:w-96 md:w-[380px]'
      }`}
    >
      {/* Collapse/Expand Toggle Tab */}
      <button
        id="btn-toggle-sidebar"
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -left-3 top-6 w-6 h-12 bg-[#1c1e22] hover:bg-[#2a2d32] text-[#f27d26] hover:text-[#ffa057] rounded-l-xs border-y border-l border-[#2a2d32] flex items-center justify-center shadow-lg transition-colors z-30"
        title={isCollapsed ? 'Expand Components Panel' : 'Collapse Components Panel'}
      >
        {isCollapsed ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
      </button>

      {isCollapsed ? (
        <div className="flex-1 flex flex-col items-center py-6 gap-6 select-none bg-[#151619]">
          <div className="rotate-90 text-[10px] font-mono font-bold tracking-widest text-[#f27d26] whitespace-nowrap mt-14 uppercase">
            HARDWARE MODULES (15)
          </div>
          <div className="w-2 h-2 rounded-full bg-[#f27d26] animate-pulse mt-auto" />
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0 select-none bg-[#151619]">
          {/* Header & Quick Counter */}
          <div className="p-4 border-b border-[#2a2d32] bg-[#1a1c1e] shrink-0">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold tracking-widest uppercase text-white">
                Component Library
              </h2>
              <span className="px-2 py-0.5 bg-[#2a2d32] border border-[#3f434a] text-[9px] font-mono text-[#f27d26] font-bold rounded-sm">
                {placements.filter(p => p.visible).length} / {specs.length} MOUNTED
              </span>
            </div>

            {/* Search Input */}
            <div className="relative mt-3">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="component-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search modules, pinouts, sensors..."
                className="w-full pl-8 pr-3 py-1.5 bg-[#0c0d0f] border border-[#2a2d32] rounded text-xs text-[#e0e0e0] placeholder-gray-500 focus:outline-none focus:border-[#f27d26] font-mono transition-colors"
              />
            </div>

            {/* Category Filter Tabs & Safety Alert Filter */}
            <div className="flex items-center justify-between gap-1 mt-2.5">
              <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar flex-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    id={`cat-filter-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2 py-0.5 rounded-sm text-[10px] font-mono font-medium whitespace-nowrap transition-colors ${
                      selectedCategory === cat
                        ? 'bg-[#2a2d32] text-[#f27d26] border border-[#f27d26] font-bold shadow-sm'
                        : 'bg-[#0c0d0f] text-gray-400 hover:text-white hover:bg-[#1c1e22] border border-[#2a2d32]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Safety Alert Filter Toggle */}
              <button
                id="btn-filter-alerts"
                onClick={() => setSafetyFilter(safetyFilter === 'all' ? 'alert_only' : 'all')}
                className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold whitespace-nowrap border flex items-center gap-1 transition-all ${
                  safetyFilter === 'alert_only'
                    ? 'bg-red-500/20 text-red-400 border-red-500 animate-pulse'
                    : alertCount > 0
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/40 hover:bg-amber-500/20'
                    : 'bg-[#0c0d0f] text-gray-400 border-[#2a2d32] hover:text-gray-300'
                }`}
                title="Filter components with active safety alerts"
              >
                <AlertTriangle className="w-2.5 h-2.5" />
                <span>{alertCount > 0 ? `${alertCount} ALERT${alertCount > 1 ? 'S' : ''}` : 'ALL SAFE'}</span>
              </button>
            </div>
          </div>

          {/* Component List in Hardware / Specialist Tool Card Style */}
          <div 
            id="components-scroll-list"
            className="flex-1 overflow-y-auto p-3 space-y-2.5 custom-scrollbar"
          >
            {filteredSpecs.map((spec) => {
              const placement = placements.find(p => p.componentId === spec.id);
              const isPlaced = !!placement;
              const isVisible = placement ? placement.visible : false;
              const isSelected = selectedComponentId === spec.id;
              const thumbUrl = getComponentDataUrl(spec.id);
              const liveTel = getComponentLiveTelemetry(spec.id, currentTelemetry, thresholds);

              const statusColor = liveTel.status === 'danger'
                ? 'text-red-400 bg-red-950/60 border-red-800'
                : liveTel.status === 'caution'
                ? 'text-amber-400 bg-amber-950/60 border-amber-800'
                : 'text-emerald-400 bg-emerald-950/40 border-emerald-800/60';

              const dotColor = liveTel.status === 'danger'
                ? 'bg-red-500 animate-ping'
                : liveTel.status === 'caution'
                ? 'bg-amber-400 animate-pulse'
                : 'bg-emerald-400';

              return (
                <div
                  key={spec.id}
                  id={`comp-card-${spec.id}`}
                  onClick={() => onSelectComponent(spec.id)}
                  className={`p-3 bg-[#1c1e22] border rounded group transition-all cursor-pointer relative ${
                    isSelected
                      ? 'border-[#f27d26] shadow-[0_0_12px_rgba(242,125,38,0.2)]'
                      : liveTel.status === 'danger'
                      ? 'border-red-600/70 shadow-[0_0_8px_rgba(239,68,68,0.25)]'
                      : liveTel.status === 'caution'
                      ? 'border-amber-500/60'
                      : isPlaced && isVisible
                      ? 'border-[#2a2d32] hover:border-[#f27d26]'
                      : 'border-[#2a2d32] hover:border-gray-600 opacity-85'
                  }`}
                >
                  {/* Status Banner Tag */}
                  {isPlaced && isVisible && (
                    <div className="absolute top-0 right-0 px-1.5 py-0.5 bg-[#f27d26] text-black text-[8px] font-bold uppercase rounded-bl-sm font-mono">
                      Mounted
                    </div>
                  )}

                  <div className="flex gap-3">
                    {/* Component Thumbnail */}
                    <div className="relative w-14 h-14 bg-[#0c0d0f] rounded border border-[#2a2d32] flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
                      <img
                        src={thumbUrl}
                        alt={spec.name}
                        className="w-full h-full object-contain p-1"
                        referrerPolicy="no-referrer"
                      />
                      {/* Component Index Number Badge */}
                      <span className="absolute top-0.5 left-0.5 px-1 rounded-xs bg-[#151619] border border-[#3f434a] text-[#f27d26] text-[8px] font-mono font-bold">
                        #{spec.id}
                      </span>
                    </div>

                    {/* Component Info */}
                    <div className="flex-1 min-w-0 pr-8">
                      <h3 className="text-[11px] font-bold text-white truncate uppercase tracking-tight">
                        {spec.name}
                      </h3>
                      <p className="text-[9px] font-mono text-gray-400 truncate mt-0.5">
                        {spec.modelCode}
                      </p>

                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="px-1 py-0.2 rounded-xs text-[8px] font-mono bg-[#0c0d0f] text-[#00ff00] border border-[#2a2d32]">
                          {spec.inputVoltage}
                        </span>
                        <span className="px-1 py-0.2 rounded-xs text-[8px] font-mono bg-[#0c0d0f] text-gray-300 border border-[#2a2d32] truncate max-w-[100px]">
                          {spec.connectionType.split(',')[0]}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* REAL-TIME SAFETY TELEMETRY MODULE FOR THIS COMPONENT */}
                  <div className="mt-2.5 p-2 bg-[#0d0e11] rounded border border-[#23262b] flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="relative flex h-2 w-2">
                          <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${dotColor}`} />
                          <span className={`relative inline-flex rounded-full h-2 w-2 ${liveTel.status === 'danger' ? 'bg-red-500' : liveTel.status === 'caution' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                        </span>
                        <span className="text-[9px] font-mono font-bold text-gray-300 uppercase tracking-tight">
                          {liveTel.primaryMetric.label}
                        </span>
                      </div>

                      <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded border ${statusColor}`}>
                        {liveTel.primaryMetric.value} {liveTel.primaryMetric.unit !== 'Nominal' && liveTel.primaryMetric.unit}
                      </span>
                    </div>

                    {/* Secondary Metrics / Threshold Gauge Bar */}
                    {liveTel.thresholdComparison ? (
                      <div className="w-full">
                        <div className="flex justify-between text-[8px] font-mono text-gray-400 mb-0.5">
                          <span>Status: <strong className={liveTel.status === 'danger' ? 'text-red-400' : liveTel.status === 'caution' ? 'text-amber-400' : 'text-emerald-400'}>{liveTel.statusText}</strong></span>
                          <span>Lim: &lt;{liveTel.thresholdComparison.cautionLimit}{liveTel.thresholdComparison.unit}</span>
                        </div>
                        <div className="w-full bg-[#1c1e22] h-1.5 rounded-full overflow-hidden border border-[#2a2d32]">
                          <div 
                            className={`h-full transition-all duration-300 ${
                              liveTel.status === 'danger' 
                                ? 'bg-red-500' 
                                : liveTel.status === 'caution' 
                                ? 'bg-amber-400' 
                                : 'bg-emerald-400'
                            }`}
                            style={{ width: `${Math.min(100, Math.max(8, liveTel.thresholdComparison.percentage))}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between text-[8px] font-mono text-gray-400 pt-0.5">
                        <span className="text-gray-400 truncate">{liveTel.safetyRole.split('&')[0]}</span>
                        <span className="text-emerald-400 shrink-0 font-bold">ONLINE</span>
                      </div>
                    )}

                    {/* Mini Secondary Diagnostics Badges */}
                    <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pt-0.5">
                      {liveTel.secondaryMetrics.slice(0, 2).map((sec, idx) => (
                        <span 
                          key={idx} 
                          className={`text-[8px] font-mono px-1 py-0.2 rounded-xs whitespace-nowrap border ${
                            sec.isWarning 
                              ? 'bg-amber-950/50 text-amber-300 border-amber-800' 
                              : 'bg-[#151619] text-gray-400 border-[#2a2d32]'
                          }`}
                        >
                          {sec.label}: {sec.value}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Component Action Toolbar: ADD | REMOVE | MOVE | ROTATE | HIDE/SHOW | RESET | INSPECT */}
                  <div className="flex items-center justify-between gap-1 mt-2.5 pt-2 border-t border-[#2a2d32]">
                    <div className="flex items-center gap-1 flex-1">
                      {isPlaced ? (
                        <>
                          {/* Remove Button */}
                          <button
                            id={`btn-remove-comp-${spec.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemoveComponent(spec.id);
                            }}
                            className="px-2 py-1 bg-red-950/40 hover:bg-red-900/60 text-red-400 text-[9px] font-bold rounded border border-red-900/50 flex items-center gap-1 transition-colors"
                            title="Remove this component from helmet"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>REMOVE</span>
                          </button>

                          {/* Move/Reposition Toggle */}
                          <button
                            id={`btn-move-comp-${spec.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleEditPosition(spec.id);
                            }}
                            className={`px-2 py-1 rounded text-[9px] font-bold border transition-colors flex items-center gap-1 ${
                              isEditingPosition && isSelected
                                ? 'bg-[#f27d26] text-black border-[#f27d26]'
                                : 'bg-[#151619] hover:bg-[#2a2d32] text-gray-300 border-[#2a2d32]'
                            }`}
                            title="Fine-tune X, Y, Z coordinates"
                          >
                            <Move className="w-3 h-3" />
                            <span>POS</span>
                          </button>

                          {/* Rotate Button */}
                          <button
                            id={`btn-rotate-comp-${spec.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onRotateComponent(spec.id);
                            }}
                            className="p-1 bg-[#151619] hover:bg-[#2a2d32] text-gray-300 border border-[#2a2d32] rounded text-[9px] transition-colors"
                            title="Rotate component on surface"
                          >
                            <Rotate3d className="w-3 h-3" />
                          </button>

                          {/* Hide / Show Toggle */}
                          <button
                            id={`btn-visibility-comp-${spec.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleVisibility(spec.id);
                            }}
                            className="p-1 bg-[#151619] hover:bg-[#2a2d32] text-gray-300 border border-[#2a2d32] rounded text-[9px] transition-colors"
                            title={isVisible ? 'Hide component on 3D view' : 'Show component on 3D view'}
                          >
                            {isVisible ? <Eye className="w-3 h-3 text-[#00ff00]" /> : <EyeOff className="w-3 h-3 text-gray-500" />}
                          </button>

                          {/* Reset Position Button */}
                          <button
                            id={`btn-resetpos-comp-${spec.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onResetPosition(spec.id);
                            }}
                            className="p-1 bg-[#151619] hover:bg-[#2a2d32] text-gray-300 border border-[#2a2d32] rounded text-[9px] transition-colors"
                            title="Snap back to recommended CAD mounting position"
                          >
                            <RotateCcw className="w-3 h-3" />
                          </button>
                        </>
                      ) : (
                        /* Add Button */
                        <button
                          id={`btn-add-comp-${spec.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddComponent(spec);
                          }}
                          className="flex-1 py-1 bg-[#2a2d32] hover:bg-[#f27d26] hover:text-black text-white text-[9px] font-bold rounded flex items-center justify-center gap-1 transition-all"
                          title="Place component at recommended position on helmet"
                        >
                          <Plus className="w-3 h-3" />
                          <span>+ ADD</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      {isPlaced && (
                        <button
                          id={`btn-addanother-comp-${spec.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddAnotherComponent(spec);
                          }}
                          className="p-1 bg-[#151619] hover:bg-[#2a2d32] text-gray-400 hover:text-[#f27d26] border border-[#2a2d32] rounded text-[9px] transition-colors"
                          title="Add Another instance of this component"
                        >
                          <PlusCircle className="w-3 h-3" />
                        </button>
                      )}

                      {/* Inspect Info Modal Trigger */}
                      <button
                        id={`btn-inspect-comp-${spec.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenInspectModal(spec);
                        }}
                        className="px-2 py-1 bg-[#151619] hover:bg-[#2a2d32] border border-[#2a2d32] hover:border-[#f27d26] text-[9px] text-[#e0e0e0] font-mono font-bold rounded flex items-center gap-1 transition-colors"
                        title="View detailed engineering specs, pinouts, and hazard roles"
                      >
                        <Info className="w-3 h-3 text-[#f27d26]" />
                        <span>INFO</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
};

