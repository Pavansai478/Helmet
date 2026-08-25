import React from 'react';
import { 
  Eye, 
  Layers, 
  Cpu, 
  RotateCw, 
  RotateCcw, 
  Tag, 
  Glasses,
  Box,
  Zap,
  Activity
} from 'lucide-react';
import { DisplayMode, HelmetViewMode } from '../../types/helmet';

interface ToolbarProps {
  viewMode: HelmetViewMode;
  displayMode: DisplayMode;
  showLabels: boolean;
  isAutoRotating: boolean;
  onSetViewMode: (view: HelmetViewMode) => void;
  onSetDisplayMode: (mode: DisplayMode) => void;
  onToggleLabels: () => void;
  onToggleAutoRotate: () => void;
  onResetView: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  viewMode,
  displayMode,
  showLabels,
  isAutoRotating,
  onSetViewMode,
  onSetDisplayMode,
  onToggleLabels,
  onToggleAutoRotate,
  onResetView
}) => {
  const cameraViews: { mode: HelmetViewMode; label: string }[] = [
    { mode: 'isometric', label: 'ISOM' },
    { mode: 'front', label: 'FRONT' },
    { mode: 'top', label: 'TOP' },
    { mode: 'left', label: 'SIDE' },
    { mode: 'rear', label: 'REAR' },
    { mode: 'bottom', label: 'BOTTOM' },
    { mode: 'inside', label: 'INSIDE' }
  ];

  return (
    <div 
      id="main-3d-toolbar" 
      className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none"
    >
      {/* Left Group: Recording Telemetry Badge & Display Modes */}
      <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
        {/* Hardware Status Live Pill */}
        <div className="px-3 py-1.5 bg-[#151619]/90 backdrop-blur rounded border border-[#2a2d32] text-[10px] font-mono text-white flex items-center gap-2 shadow-md">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="font-bold tracking-wider text-gray-200">RECORDING TELEMETRY</span>
        </div>

        {/* Display Modes Group (Standard, Transparent, Exploded, Wiring) */}
        <div className="flex items-center p-1 bg-[#151619]/90 backdrop-blur rounded border border-[#2a2d32] shadow-xl">
          <button
            id="btn-mode-standard"
            onClick={() => onSetDisplayMode('standard')}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold rounded transition-all ${
              displayMode === 'standard'
                ? 'bg-[#2a2d32] border border-[#f27d26] text-[#f27d26] shadow-sm'
                : 'text-gray-400 hover:text-white hover:bg-[#2a2d32]'
            }`}
            title="Standard 3D Helmet View"
          >
            <Box className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">3D MESH</span>
          </button>

          <button
            id="btn-mode-exploded"
            onClick={() => onSetDisplayMode('exploded')}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold rounded transition-all ${
              displayMode === 'exploded'
                ? 'bg-[#2a2d32] border border-[#f27d26] text-[#f27d26] shadow-sm'
                : 'text-gray-400 hover:text-white hover:bg-[#2a2d32]'
            }`}
            title="Exploded Assembly View with layer leader lines"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">EXPLODED</span>
          </button>

          <button
            id="btn-mode-transparent"
            onClick={() => onSetDisplayMode('transparent')}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold rounded transition-all ${
              displayMode === 'transparent'
                ? 'bg-[#2a2d32] border border-[#f27d26] text-[#f27d26] shadow-sm'
                : 'text-gray-400 hover:text-white hover:bg-[#2a2d32]'
            }`}
            title="Transparent Shell View to inspect internal components"
          >
            <Glasses className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">X-RAY</span>
          </button>

          <button
            id="btn-mode-wiring"
            onClick={() => onSetDisplayMode('wiring')}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold rounded transition-all ${
              displayMode === 'wiring'
                ? 'bg-[#2a2d32] border border-[#f27d26] text-[#f27d26] shadow-sm'
                : 'text-gray-400 hover:text-white hover:bg-[#2a2d32]'
            }`}
            title="3D Color-Coded Electrical Wiring Bus"
          >
            <Zap className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">WIRING</span>
          </button>
        </div>
      </div>

      {/* Right Group: Perspective Controls & Tools */}
      <div className="flex items-center gap-2 pointer-events-auto">
        {/* Camera Angle Switcher */}
        <div className="flex items-center p-1 bg-[#151619]/90 backdrop-blur rounded border border-[#2a2d32] shadow-xl overflow-x-auto">
          {cameraViews.map((v) => (
            <button
              key={v.mode}
              id={`btn-view-${v.mode}`}
              onClick={() => onSetViewMode(v.mode)}
              className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded transition-all ${
                viewMode === v.mode
                  ? 'bg-[#2a2d32] border border-[#f27d26] text-white'
                  : 'text-gray-400 hover:text-white hover:bg-[#2a2d32]'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>

        {/* Utility Toggles (Labels, 360 Turntable, Reset) */}
        <div className="flex items-center p-1 bg-[#151619]/90 backdrop-blur rounded border border-[#2a2d32] shadow-xl">
          {/* Toggle Labels */}
          <button
            id="btn-toggle-labels"
            onClick={onToggleLabels}
            className={`p-1.5 rounded text-xs transition-colors ${
              showLabels
                ? 'bg-[#2a2d32] text-[#f27d26] border border-[#f27d26]/40'
                : 'text-gray-400 hover:text-white hover:bg-[#2a2d32]'
            }`}
            title={showLabels ? 'Hide Component 3D Labels' : 'Show Component 3D Labels'}
          >
            <Tag className="w-4 h-4" />
          </button>

          {/* 360° Auto-Rotate Turntable */}
          <button
            id="btn-toggle-autorotate"
            onClick={onToggleAutoRotate}
            className={`p-1.5 rounded text-xs transition-colors ${
              isAutoRotating
                ? 'bg-[#2a2d32] text-[#f27d26] border border-[#f27d26]/40'
                : 'text-gray-400 hover:text-white hover:bg-[#2a2d32]'
            }`}
            title={isAutoRotating ? 'Pause 360° Turntable' : 'Start 360° Auto-Rotation'}
          >
            <RotateCw className={`w-4 h-4 ${isAutoRotating ? 'animate-spin text-[#f27d26]' : ''}`} />
          </button>

          {/* Reset Camera View */}
          <button
            id="btn-reset-view"
            onClick={onResetView}
            className="p-1.5 rounded text-xs text-gray-400 hover:text-white hover:bg-[#2a2d32] transition-colors"
            title="Reset Camera Orientation & Zoom"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

