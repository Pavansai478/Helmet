import React from 'react';
import { X, Move, Rotate3d, Maximize, RotateCcw, Check, Sparkles } from 'lucide-react';
import { ComponentPlacement, ComponentSpec } from '../../types/helmet';

interface ComponentGizmoProps {
  placement: ComponentPlacement | null;
  spec: ComponentSpec | null;
  onUpdatePlacement: (updated: ComponentPlacement) => void;
  onResetPosition: (componentId: number) => void;
  onClose: () => void;
}

export const ComponentGizmo: React.FC<ComponentGizmoProps> = ({
  placement,
  spec,
  onUpdatePlacement,
  onResetPosition,
  onClose
}) => {
  if (!placement || !spec) return null;

  const handlePosChange = (axis: 0 | 1 | 2, val: number) => {
    const newPos: [number, number, number] = [
      axis === 0 ? val : placement.position[0],
      axis === 1 ? val : placement.position[1],
      axis === 2 ? val : placement.position[2]
    ];
    onUpdatePlacement({
      ...placement,
      position: newPos,
      isRecommendedPosition: false
    });
  };

  const handleRotChange = (axis: 0 | 1 | 2, deg: number) => {
    const rad = (deg * Math.PI) / 180;
    const newRot: [number, number, number] = [
      axis === 0 ? rad : placement.rotation[0],
      axis === 1 ? rad : placement.rotation[1],
      axis === 2 ? rad : placement.rotation[2]
    ];
    onUpdatePlacement({
      ...placement,
      rotation: newRot
    });
  };

  const handleScaleChange = (val: number) => {
    onUpdatePlacement({
      ...placement,
      scale: [val, val, val]
    });
  };

  return (
    <div 
      id="component-gizmo-card"
      className="absolute bottom-6 left-6 z-30 bg-[#151619] border border-[#2a2d32] rounded shadow-2xl p-4 w-80 sm:w-96 select-none animate-slide-up"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#2a2d32]">
        <div className="flex items-center gap-2">
          <Move className="w-4 h-4 text-[#f27d26]" />
          <div>
            <h3 className="text-xs font-bold text-white truncate max-w-[180px] uppercase font-mono">
              POS GIZMO: {spec.name}
            </h3>
            <p className="text-[10px] font-mono text-gray-400">
              CAD mounting coordinates
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-6 h-6 rounded bg-[#2a2d32] hover:bg-[#3f434a] text-gray-400 hover:text-white flex items-center justify-center transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Sliders Grid */}
      <div className="space-y-2.5 text-[11px] font-mono">
        {/* Position X, Y, Z */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-gray-300 font-bold text-[10px]">
            <span className="text-[#f27d26]">TRANSLATION (X, Y, Z)</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <span className="text-[10px] text-red-400">X: {placement.position[0].toFixed(2)}</span>
              <input
                type="range"
                min="-1.6"
                max="1.6"
                step="0.02"
                value={placement.position[0]}
                onChange={(e) => handlePosChange(0, parseFloat(e.target.value))}
                className="w-full h-1 bg-[#0c0d0f] rounded appearance-none cursor-pointer accent-red-500"
              />
            </div>
            <div>
              <span className="text-[10px] text-[#00ff00]">Y: {placement.position[1].toFixed(2)}</span>
              <input
                type="range"
                min="-0.8"
                max="1.5"
                step="0.02"
                value={placement.position[1]}
                onChange={(e) => handlePosChange(1, parseFloat(e.target.value))}
                className="w-full h-1 bg-[#0c0d0f] rounded appearance-none cursor-pointer accent-[#00ff00]"
              />
            </div>
            <div>
              <span className="text-[10px] text-blue-400">Z: {placement.position[2].toFixed(2)}</span>
              <input
                type="range"
                min="-1.6"
                max="1.6"
                step="0.02"
                value={placement.position[2]}
                onChange={(e) => handlePosChange(2, parseFloat(e.target.value))}
                className="w-full h-1 bg-[#0c0d0f] rounded appearance-none cursor-pointer accent-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Rotation X, Y, Z */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-gray-300 font-bold text-[10px]">
            <span className="text-[#f27d26]">ROTATION ANGLES</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <span className="text-[10px] text-gray-400">Pitch: {Math.round((placement.rotation[0] * 180) / Math.PI)}°</span>
              <input
                type="range"
                min="-180"
                max="180"
                step="5"
                value={Math.round((placement.rotation[0] * 180) / Math.PI)}
                onChange={(e) => handleRotChange(0, parseFloat(e.target.value))}
                className="w-full h-1 bg-[#0c0d0f] rounded appearance-none cursor-pointer accent-[#f27d26]"
              />
            </div>
            <div>
              <span className="text-[10px] text-gray-400">Yaw: {Math.round((placement.rotation[1] * 180) / Math.PI)}°</span>
              <input
                type="range"
                min="-180"
                max="180"
                step="5"
                value={Math.round((placement.rotation[1] * 180) / Math.PI)}
                onChange={(e) => handleRotChange(1, parseFloat(e.target.value))}
                className="w-full h-1 bg-[#0c0d0f] rounded appearance-none cursor-pointer accent-[#f27d26]"
              />
            </div>
            <div>
              <span className="text-[10px] text-gray-400">Roll: {Math.round((placement.rotation[2] * 180) / Math.PI)}°</span>
              <input
                type="range"
                min="-180"
                max="180"
                step="5"
                value={Math.round((placement.rotation[2] * 180) / Math.PI)}
                onChange={(e) => handleRotChange(2, parseFloat(e.target.value))}
                className="w-full h-1 bg-[#0c0d0f] rounded appearance-none cursor-pointer accent-[#f27d26]"
              />
            </div>
          </div>
        </div>

        {/* Scale */}
        <div className="pt-1">
          <div className="flex items-center justify-between text-gray-300 font-bold text-[10px]">
            <span className="text-[#f27d26]">SCALE: {placement.scale[0].toFixed(2)}x</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2.0"
            step="0.05"
            value={placement.scale[0]}
            onChange={(e) => handleScaleChange(parseFloat(e.target.value))}
            className="w-full h-1 bg-[#0c0d0f] rounded appearance-none cursor-pointer accent-[#f27d26] mt-1"
          />
        </div>
      </div>

      {/* Footer Buttons */}
      <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#2a2d32]">
        <button
          onClick={() => onResetPosition(spec.id)}
          className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#2a2d32] hover:bg-[#3f434a] text-gray-300 text-[10px] font-mono font-medium transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          <span>RESET CAD</span>
        </button>

        <button
          onClick={onClose}
          className="flex items-center gap-1 px-3 py-1 rounded bg-[#f27d26] hover:bg-[#ffa057] text-black text-[10px] font-mono font-bold shadow transition-colors"
        >
          <Check className="w-3 h-3" />
          <span>APPLY</span>
        </button>
      </div>
    </div>
  );
};
