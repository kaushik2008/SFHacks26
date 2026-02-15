
import React, { useState } from 'react';
import { ActionCardData, AccessibilitySettings } from '../types';
import { speakText, stopSpeech } from '../services/geminiService';

interface ActionCardProps {
  data: ActionCardData;
  location: string;
  recipient?: string;
  creditTier?: string;
  onAutofill?: (incentiveName: string) => void;
  isLoadingAutofill?: string | null;
  accessibility: AccessibilitySettings;
}

export const ActionCard: React.FC<ActionCardProps> = ({ data, recipient, creditTier, onAutofill, isLoadingAutofill, accessibility }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleSpeak = async () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }

    setIsSpeaking(true);
    const summaryText = `The ${data.title} project is a ${data.status} for your business. 
    It has a gross cost of ${data.financials?.grossCost || 'unknown'}, but after ${data.incentives?.length || 0} incentives, the net cost is ${data.financials?.estimatedNetCost || 'unknown'}. 
    You will save ${data.financials?.annualSavings || 'unknown'} annually, paying back the system in ${data.financials?.paybackPeriod || 'unknown'}. 
    Environmentally, this reduces carbon by ${data.environmentalImpact?.carbonReduction || 'unknown'} monthly. 
    EIA data confirms a CO2 intensity of ${data.environmentalImpact?.co2RateLbsMwh || 'unknown'} pounds per megawatt hour for your region.`;
    
    await speakText(summaryText);
    setIsSpeaking(false);
  };

  const renderTonsYear = () => {
      const val = data.environmentalImpact?.co2TonsYear;
      if (typeof val === 'number' && !isNaN(val)) {
          return val.toFixed(2);
      }
      const parsed = parseFloat(String(val));
      if (!isNaN(parsed)) {
          return parsed.toFixed(2);
      }
      return '0.00';
  };

  const renderCo2Rate = () => {
      const val = data.environmentalImpact?.co2RateLbsMwh;
      if (typeof val === 'number' && !isNaN(val)) {
          return Math.round(val);
      }
      const parsed = parseFloat(String(val));
      if (!isNaN(parsed)) {
          return Math.round(parsed);
      }
      return '0';
  };

  const hasEiaData = data.environmentalImpact?.co2RateLbsMwh !== undefined && data.environmentalImpact?.co2RateLbsMwh !== null;

  return (
    <div className={`bg-white rounded-xl shadow-[0_2px_12px_rgba(0,0,0,0.04)] border ${accessibility.voiceAssistance ? 'border-teal-300 ring-1 ring-teal-50' : 'border-gray-100'} overflow-hidden relative`}>
        <div className="absolute top-4 right-4 flex space-x-2">
            {accessibility.voiceAssistance && (
                <button 
                    onClick={handleSpeak}
                    className={`p-2 rounded-full transition-all ${isSpeaking ? 'bg-teal-600 text-white animate-pulse' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                    title={isSpeaking ? "Stop Reading" : "Listen to Summary"}
                >
                    {isSpeaking ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H10a1 1 0 01-1-1v-4z" /></svg>
                    ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
                    )}
                </button>
            )}
            <button className="text-gray-400 hover:text-gray-600 p-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
            </button>
        </div>
        
        <div className="p-6">
            <div className="flex flex-col gap-3 mb-4">
                <div className="flex items-center gap-2">
                    <div className={`inline-flex items-center px-2 py-1 rounded text-[10px] font-bold uppercase ${
                        data.status === 'HIGH PRIORITY' ? 'bg-emerald-100 text-emerald-700' : 
                        data.status === 'MEDIUM PRIORITY' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                        {data.status === 'HIGH PRIORITY' && <span className="mr-1">🟢</span>}
                        {data.status} OPPORTUNITY
                    </div>
                    {hasEiaData && (
                        <div className="inline-block px-2 py-1 bg-blue-50 text-blue-600 text-[10px] font-bold rounded uppercase border border-blue-100">
                            EIA Verified
                        </div>
                    )}
                </div>

                {(recipient || creditTier) && (
                    <div className="text-xs text-slate-500 font-medium flex items-center gap-2">
                        {recipient && <span>Recipient: {recipient}</span>}
                        {recipient && creditTier && <span className="text-slate-300">|</span>}
                        {creditTier && <span>Credit Tier: {creditTier}</span>}
                    </div>
                )}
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
                     <p className="text-sm font-bold text-slate-900">{data.financials?.estimatedNetCost || 'N/A'}</p>
                 </div>
                 <div className="pt-5">
                      <p className="text-xs text-slate-400">Monthly Savings</p>
                      <p className="text-sm font-bold text-emerald-600">{data.financials?.monthlySavings || 'N/A'}</p>
                 </div>
                 <div className="pt-5">
                      <p className="text-xs text-slate-400">Payback</p>
                      <p className="text-sm font-bold text-slate-900">{data.financials?.paybackPeriod || 'N/A'}</p>
                 </div>
                 <div className="pt-5">
                      <p className="text-xs text-slate-400">10-Year Profit</p>
                      <p className="text-sm font-bold text-emerald-600">{data.financials?.tenYearProfit || 'N/A'}</p>
                 </div>
            </div>
            
            {/* Detailed Environmental Impact Section enriched with EIA data */}
            <div className="bg-emerald-50 rounded-lg p-5 mb-6 border border-emerald-100">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                        <span className="text-emerald-600 mr-2 text-xl">🍃</span>
                        <div>
                            <h4 className="text-xs font-bold text-slate-800 uppercase">Environmental Impact</h4>
                            <p className="text-[10px] text-emerald-600 font-medium">{data.environmentalImpact?.carbonReduction || 'Significant Reduction'}</p>
                        </div>
                    </div>
                </div>
                
                {hasEiaData && (
                    <div className="grid grid-cols-3 gap-4 border-t border-emerald-100/50 pt-3 mt-3">
                        <div>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">CO₂ Intensity</p>
                            <p className="text-xs font-bold text-slate-700">{renderCo2Rate()} <span className="text-[8px] font-normal">lbs/MWh</span></p>
                        </div>
                        <div>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Annual Mass</p>
                            <p className="text-xs font-bold text-slate-700">-{renderTonsYear()} <span className="text-[8px] font-normal">Tons</span></p>
                        </div>
                        <div>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Energy Saved</p>
                            <p className="text-xs font-bold text-slate-700">{data.environmentalImpact?.estimatedMonthlyKwhSavings || 0} <span className="text-[8px] font-normal">kWh/mo</span></p>
                        </div>
                    </div>
                )}
            </div>
            
            {/* Incentives */}
            <div className="mb-6">
                 <h4 className="text-xs font-bold text-slate-700 uppercase mb-3 flex items-center">
                     <span className="text-blue-500 mr-1">📈</span> Matched Incentives
                 </h4>
                 <div className="space-y-3">
                     {(data.incentives || []).map((incentive, idx) => (
                         <div key={idx} className="bg-blue-50/50 p-3 rounded border border-blue-100">
                             <div className="flex justify-between items-start mb-1">
                                 <div>
                                     <div className="text-xs font-bold text-slate-800">{incentive.programName}</div>
                                     <div className="text-[10px] text-slate-500">{incentive.type?.replace('_', ' ') || 'Incentive'}</div>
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
            
            {/* Vendors Section with Prominent Yelp/Website Buttons */}
            {data.vendors && data.vendors.length > 0 && (
                <div className="mb-6">
                    <h4 className="text-xs font-bold text-slate-700 uppercase mb-3 flex items-center">
                         <span className="text-slate-500 mr-1">🏪</span> Paired Vendors
                    </h4>
                    <div className="space-y-4">
                        {data.vendors.map((vendor, idx) => (
                             <div key={idx} className="py-4 border-b border-gray-50 last:border-0">
                                 <div className="flex justify-between items-start mb-2">
                                     <div>
                                         <div className="text-sm font-bold text-slate-900">{vendor.name}</div>
                                         <div className="text-xs text-gray-400 mb-1">{vendor.location}</div>
                                         {vendor.phoneNumber && (
                                             <div className="flex items-center text-xs text-slate-600 font-medium">
                                                 <svg className="w-3 h-3 mr-1 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                                 {vendor.phoneNumber}
                                             </div>
                                         )}
                                     </div>
                                     <div className="flex flex-col items-end gap-2">
                                         <div className="flex items-center text-xs font-bold text-slate-700">
                                             <span className="text-orange-400 mr-1">★</span> {vendor.rating}
                                         </div>
                                         <div className="flex gap-2">
                                            {vendor.websiteUrl && (
                                                <a 
                                                    href={vendor.websiteUrl} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center text-[10px] font-bold text-white bg-teal-600 hover:bg-teal-700 px-2 py-1 rounded transition-colors shadow-sm"
                                                >
                                                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>
                                                    Website
                                                </a>
                                            )}
                                            {vendor.yelpUrl && (
                                                <a 
                                                    href={vendor.yelpUrl} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center text-[10px] font-bold text-white bg-[#d32323] hover:bg-[#b01d1d] px-2 py-1 rounded transition-colors shadow-sm"
                                                >
                                                    <svg className="w-3 h-3 mr-1 fill-current" viewBox="0 0 24 24">
                                                        <path d="M12.44 16.44c-.12.06-.24.12-.36.12-.3 0-.48-.18-.48-.48v-8.4c0-.3.18-.48.48-.48.12 0 .24.06.36.12l5.4 3.96c.24.18.36.42.36.66s-.12.48-.36.66l-5.4 3.84zM12 0C5.376 0 0 5.376 0 12s5.376 12 12 12 12-5.376 12-12S18.624 0 12 0z"/>
                                                    </svg>
                                                    Yelp
                                                </a>
                                            )}
                                         </div>
                                     </div>
                                 </div>
                                 <div className="text-xs text-slate-500 mt-1 leading-relaxed">{vendor.description}</div>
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
                   {data.financing?.detail || 'Financing options available for this project.'} Your estimated loan payment (~{data.financials?.loanPayment || '$0'}/mo) is lower than your savings ({data.financials?.monthlySavings || '$0'}/mo), making this cash-flow positive from Day 1.
                </p>
            </div>
            
            <button className="w-full bg-teal-600 text-white font-bold text-sm py-3 rounded hover:bg-teal-700 transition-colors flex justify-center items-center shadow-md">
                I'm Interested
                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7-7 7" /></svg>
            </button>
        </div>
    </div>
  );
};
