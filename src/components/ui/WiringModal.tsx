import React, { useState } from 'react';
import { X, Cpu, Zap, Radio, Search, Filter } from 'lucide-react';
import { WIRING_CONNECTIONS } from '../../data/wiringData';
import { COMPONENTS_DATA } from '../../data/componentsData';

interface WiringModalProps {
  onClose: () => void;
  onSelectComponent: (id: number) => void;
}

export const WiringModal: React.FC<WiringModalProps> = ({
  onClose,
  onSelectComponent
}) => {
  const [signalFilter, setSignalFilter] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');

  const signals = ['ALL', 'VCC', 'GND', 'I2C', 'UART', 'GPIO', 'AUDIO', 'BATTERY'];

  const filteredConnections = WIRING_CONNECTIONS.filter((conn) => {
    const matchesSignal = signalFilter === 'ALL' || conn.signalType === signalFilter;
    const fromComp = COMPONENTS_DATA.find(c => c.id === conn.fromComponentId)?.name || '';
    const toComp = COMPONENTS_DATA.find(c => c.id === conn.toComponentId)?.name || '';
    const matchesSearch = 
      fromComp.toLowerCase().includes(search.toLowerCase()) ||
      toComp.toLowerCase().includes(search.toLowerCase()) ||
      conn.description.toLowerCase().includes(search.toLowerCase()) ||
      conn.fromPin.toLowerCase().includes(search.toLowerCase()) ||
      conn.toPin.toLowerCase().includes(search.toLowerCase());
    return matchesSignal && matchesSearch;
  });

  return (
    <div 
      id="wiring-schematic-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-4xl bg-[#151619] border border-[#2a2d32] rounded shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#1a1c1e] border-b border-[#2a2d32] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-sm bg-[#2a2d32] border border-[#3f434a] text-[#f27d26] flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white uppercase tracking-wider font-mono">
                Electrical Schematics & Wiring Bus Netlist
              </h2>
              <p className="text-xs font-mono text-gray-400">
                ESP32 GPIO, I2C Multidrop, UART, and Power Rail Interconnects
              </p>
            </div>
          </div>

          <button
            id="btn-close-wiring-modal"
            onClick={onClose}
            className="w-8 h-8 rounded bg-[#2a2d32] hover:bg-[#3f434a] text-gray-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Controls */}
        <div className="p-3 bg-[#151619] border-b border-[#2a2d32] flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search wire netlist, pin, or module..."
              className="w-full pl-9 pr-3 py-1 bg-[#0c0d0f] border border-[#2a2d32] rounded text-xs font-mono text-gray-200 placeholder-gray-500 focus:outline-none focus:border-[#f27d26]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
            {signals.map((sig) => (
              <button
                key={sig}
                id={`filter-signal-${sig.toLowerCase()}`}
                onClick={() => setSignalFilter(sig)}
                className={`px-2.5 py-1 rounded text-[10px] font-mono font-medium transition-colors whitespace-nowrap ${
                  signalFilter === sig
                    ? 'bg-[#f27d26] text-black font-bold shadow-sm'
                    : 'bg-[#1c1e22] text-gray-400 hover:text-white border border-[#2a2d32]'
                }`}
              >
                {sig}
              </button>
            ))}
          </div>
        </div>

        {/* Table Netlist */}
        <div className="p-4 sm:p-5 overflow-y-auto custom-scrollbar">
          <div className="overflow-x-auto rounded border border-[#2a2d32] bg-[#1c1e22]">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[#2a2d32] bg-[#151619] text-gray-400">
                  <th className="p-3 font-semibold">SIGNAL BUS</th>
                  <th className="p-3 font-semibold">ORIGIN COMPONENT & PIN</th>
                  <th className="p-3 font-semibold">DESTINATION COMPONENT & PIN</th>
                  <th className="p-3 font-semibold">WIRE COLOR</th>
                  <th className="p-3 font-semibold">DESCRIPTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2a2d32]">
                {filteredConnections.map((conn) => {
                  const fromComp = COMPONENTS_DATA.find(c => c.id === conn.fromComponentId);
                  const toComp = COMPONENTS_DATA.find(c => c.id === conn.toComponentId);

                  return (
                    <tr key={conn.id} className="hover:bg-[#2a2d32]/30 transition-colors">
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold font-mono bg-[#2a2d32] text-[#f27d26] border border-[#3f434a]">
                          {conn.signalType}
                        </span>
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => {
                            if (fromComp) {
                              onSelectComponent(fromComp.id);
                              onClose();
                            }
                          }}
                          className="text-gray-200 hover:text-[#f27d26] font-medium text-left hover:underline"
                        >
                          {fromComp?.shortName || `#${conn.fromComponentId}`}
                        </button>
                        <div className="text-[10px] text-[#f27d26] font-bold">{conn.fromPin}</div>
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => {
                            if (toComp) {
                              onSelectComponent(toComp.id);
                              onClose();
                            }
                          }}
                          className="text-gray-200 hover:text-[#00ff00] font-medium text-left hover:underline"
                        >
                          {toComp?.shortName || `#${conn.toComponentId}`}
                        </button>
                        <div className="text-[10px] text-[#00ff00] font-bold">{conn.toPin}</div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-3 h-3 rounded-full border border-white/20 shrink-0"
                            style={{ backgroundColor: conn.color }}
                          />
                          <span className="text-[10px] text-gray-400 font-mono">{conn.color}</span>
                        </div>
                      </td>
                      <td className="p-3 text-gray-300 font-sans text-[11px]">
                        {conn.description}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 bg-[#1a1c1e] border-t border-[#2a2d32] flex items-center justify-between text-xs text-gray-400 font-mono">
          <span>{filteredConnections.length} ACTIVE CONNECTIONS IN BUS</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-[#f27d26] hover:bg-[#ffa057] text-black font-bold transition-colors uppercase text-xs"
          >
            CLOSE SCHEMATICS
          </button>
        </div>
      </div>
    </div>
  );
};
