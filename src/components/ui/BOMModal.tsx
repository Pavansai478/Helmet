import React from 'react';
import { X, FileSpreadsheet, Download, CheckCircle2, ShieldCheck, Cpu } from 'lucide-react';
import { COMPONENTS_DATA } from '../../data/componentsData';

interface BOMModalProps {
  onClose: () => void;
  onSelectComponent: (id: number) => void;
}

export const BOMModal: React.FC<BOMModalProps> = ({
  onClose,
  onSelectComponent
}) => {
  const bomItems = COMPONENTS_DATA.map((c, i) => ({
    itemNo: i + 1,
    id: c.id,
    name: c.name,
    model: c.modelCode,
    category: c.category,
    qty: 1,
    voltage: c.inputVoltage,
    estCost: [
      '$4.50', '$16.80', '$2.20', '$3.40', '$4.20',
      '$2.10', '$3.80', '$2.60', '$1.40', '$7.50',
      '$5.20', '$1.20', '$0.60', '$1.40', '$0.80'
    ][i] || '$2.00',
    compliance: 'CE / RoHS / FCC',
    role: c.roleInHelmet
  }));

  const totalCost = '$57.70 USD';

  return (
    <div 
      id="bom-specifications-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-5xl bg-[#151619] border border-[#2a2d32] rounded shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#1a1c1e] border-b border-[#2a2d32] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-sm bg-[#2a2d32] border border-[#3f434a] text-[#f27d26] flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white uppercase tracking-wider font-mono">
                Bill of Materials (BOM) & Hardware Specifications
              </h2>
              <p className="text-xs font-mono text-gray-400">
                EPICS Engineering Prototype • IoT SmartShield Safety Hard Hat
              </p>
            </div>
          </div>

          <button
            id="btn-close-bom-modal"
            onClick={onClose}
            className="w-8 h-8 rounded bg-[#2a2d32] hover:bg-[#3f434a] text-gray-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Standards & Compliance Bar */}
        <div className="p-3.5 bg-[#151619] border-b border-[#2a2d32] flex flex-wrap gap-3 items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#00ff00]" />
            <span className="text-xs font-semibold text-gray-200 font-mono">
              COMPLIANCE:
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#1c1e22] text-gray-300 border border-[#2a2d32]">
              ANSI Z89.1 Class E
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#1c1e22] text-gray-300 border border-[#2a2d32]">
              OSHA 1910.135
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#1c1e22] text-gray-300 border border-[#2a2d32]">
              IP65 Dust/Water
            </span>
          </div>

          <div className="text-xs font-mono text-[#f27d26] font-bold">
            TOTAL HARDWARE BOM: {totalCost}
          </div>
        </div>

        {/* Scrollable BOM Table */}
        <div className="p-4 sm:p-5 overflow-y-auto custom-scrollbar">
          <div className="overflow-x-auto rounded border border-[#2a2d32] bg-[#1c1e22]">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[#2a2d32] bg-[#151619] text-gray-400">
                  <th className="p-3 font-semibold">#</th>
                  <th className="p-3 font-semibold">COMPONENT NAME</th>
                  <th className="p-3 font-semibold">MODEL / PART NO.</th>
                  <th className="p-3 font-semibold">CATEGORY</th>
                  <th className="p-3 font-semibold">QTY</th>
                  <th className="p-3 font-semibold">VOLTAGE</th>
                  <th className="p-3 font-semibold">UNIT COST</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2a2d32]">
                {bomItems.map((item) => (
                  <tr key={item.id} className="hover:bg-[#2a2d32]/30 transition-colors">
                    <td className="p-3 text-[#f27d26] font-bold">{item.itemNo}</td>
                    <td className="p-3">
                      <button
                        onClick={() => {
                          onSelectComponent(item.id);
                          onClose();
                        }}
                        className="text-gray-100 hover:text-[#f27d26] font-medium text-left hover:underline"
                      >
                        {item.name}
                      </button>
                    </td>
                    <td className="p-3 text-gray-400">{item.model}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-[#2a2d32] text-gray-300">
                        {item.category}
                      </span>
                    </td>
                    <td className="p-3 text-gray-300">{item.qty}</td>
                    <td className="p-3 text-amber-300">{item.voltage}</td>
                    <td className="p-3 text-[#00ff00] font-bold">{item.estCost}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 bg-[#1a1c1e] border-t border-[#2a2d32] flex items-center justify-between text-xs text-gray-400 font-mono">
          <span>15 ACTIVE MODULES • 100% SOURCED & VALIDATED</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-[#f27d26] hover:bg-[#ffa057] text-black font-bold transition-colors uppercase text-xs"
          >
            CLOSE BOM
          </button>
        </div>
      </div>
    </div>
  );
};
