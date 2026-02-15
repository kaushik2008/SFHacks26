import React from 'react';
import { ActionCardData } from '../types';

interface ActionCardProps {
  data: ActionCardData;
  location: string;
  recipient?: string;
  creditTier?: string;
  onAutofill?: (incentiveName: string) => void;
  isLoadingAutofill?: string | null; // Tracks which incentive is currently loading
}

export const ActionCard: React.FC<ActionCardProps> = ({ data, onAutofill, isLoadingAutofill }) => {
  return (
    <div className="bg-white rounded-xl shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-gray-100 overflow-hidden relative">
        <div className="absolute top-4 right-4 flex space-x-2">
            <button className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
            </button>
            <button className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>
        
        <div className="p-6">
            <div className="inline-block px-2 py-1 bg-emerald-500 text-white text-[10px] font-bold rounded uppercase mb-3">
                {data.status}
            </div>
            
            <h3 className="text-lg font-bold text-slate-900 mb-2">{data.title}</h3>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed max-w-2xl">
                {data.description}
            </p>
            
            {/* Financials Grid */}
            <div className="bg-slate-50 rounded-lg p-5 mb-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                 <div>
                     <p className="text-[10px] font-bold text-slate-500 uppercase flex items-center"><span className="text-emerald-500 mr-1">$</span> The Financials</p>
                     <p className="text-xs text-slate-400 mt-1">Net Cost</p>
                     <p className="text-sm font-bold text-slate-900">{data.financials.estimatedNetCost}</p>
                 </div>
                 <div className="pt-5">
                      <p className="text-xs text-slate-400">Monthly Savings</p>
                      <p className="text-sm font-bold text-emerald-600">{data.financials.monthlySavings}</p>
                 </div>
                 <div className="pt-5">
                      <p className="text-xs text-slate-400">Payback</p>
                      <p className="text-sm font-bold text-slate-900">{data.financials.paybackPeriod}</p>
                 </div>
                 <div className="pt-5">
                      <p className="text-xs text-slate-400">10-Year Profit</p>
                      <p className="text-sm font-bold text-emerald-600">{data.financials.tenYearProfit}</p>
                 </div>
            </div>
            
            {/* Carbon Reduction Banner */}
            <div className="bg-emerald-50 rounded px-4 py-2 flex items-center mb-6">
                <span className="text-emerald-500 mr-2">🍃</span>
                <span className="text-xs font-bold text-slate-700">Carbon Reduction:</span>
                <span className="text-xs font-bold text-emerald-600 ml-1">{data.environmentalImpact.carbonReduction}</span>
            </div>
            
            {/* Incentives */}
            <div className="mb-6">
                 <h4 className="text-xs font-bold text-slate-700 uppercase mb-3 flex items-center">
                     <span className="text-blue-500 mr-1">📈</span> Matched Incentives
                 </h4>
                 <div className="space-y-3">
                     {data.incentives.map((incentive, idx) => (
                         <div key={idx} className="bg-blue-50/50 p-3 rounded border border-blue-100">
                             <div className="flex justify-between items-start mb-1">
                                 <div>
                                     <div className="text-xs font-bold text-slate-800">{incentive.programName}</div>
                                     <div className="text-[10px] text-slate-500">{incentive.type.replace('_', ' ')}</div>
                                 </div>
                                 <div className="flex items-center gap-2">
                                     <div className="text-sm font-bold text-blue-600">{incentive.amount}</div>
                                     {onAutofill && (
                                         <button 
                                            onClick={() => onAutofill(incentive.programName)}
                                            disabled={!!isLoadingAutofill}
                                            className="text-[10px] bg-white border border-blue-200 text-blue-600 hover:bg-blue-50 px-2 py-1 rounded flex items-center transition-colors disabled:opacity-50"
                                         >
                                            {isLoadingAutofill === incentive.programName ? (
                                                <span className="inline-block w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-1"></span>
                                            ) : (
                                                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                            )}
                                            Auto-Fill Form
                                         </button>
                                     )}
                                 </div>
                             </div>
                             <div className="text-xs text-slate-600 mt-1">{incentive.description}</div>
                         </div>
                     ))}
                 </div>
            </div>
            
            {/* Vendors */}
            {data.vendors && data.vendors.length > 0 && (
                <div className="mb-6">
                    <h4 className="text-xs font-bold text-slate-700 uppercase mb-3 flex items-center">
                         <span className="text-slate-500 mr-1">🏪</span> Paired Vendors
                    </h4>
                    <div className="space-y-3">
                        {data.vendors.map((vendor, idx) => (
                             <div key={idx} className="py-3 border-b border-gray-50 last:border-0">
                                 <div className="flex justify-between items-start mb-1">
                                     <div>
                                         <div className="text-sm font-medium text-slate-900">{vendor.name}</div>
                                         <div className="text-xs text-gray-400">{vendor.location}</div>
                                     </div>
                                     <div className="flex items-center text-xs font-bold text-slate-700">
                                         <span className="text-orange-400 mr-1">★</span> {vendor.rating}
                                     </div>
                                 </div>
                                 <div className="text-xs text-slate-500 mt-1">{vendor.description}</div>
                             </div>
                        ))}
                    </div>
                </div>
            )}
            
            {/* Financing */}
            <div className="bg-orange-50 p-4 rounded-lg mb-6 border border-orange-100">
                <h4 className="text-xs font-bold text-orange-800 mb-2 flex items-center">
                    <span className="mr-1">🔥</span> Financing Details
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                   {data.financing.detail} Your estimated loan payment (~{data.financials.loanPayment}/mo) is lower than your savings ({data.financials.monthlySavings}/mo), making this cash-flow positive from Day 1.
                </p>
            </div>
            
            <button className="w-full bg-teal-600 text-white font-bold text-sm py-3 rounded hover:bg-teal-700 transition-colors flex justify-center items-center">
                I'm Interested
                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7-7 7" /></svg>
            </button>
        </div>
    </div>
  );
};