
import React, { useState } from 'react';
import { ActionCard } from './ActionCard';
import { ActionCardData, BusinessProfile, ApplicationFormData, User, AccessibilitySettings } from '../types';
import { generateIncentiveApplication } from '../services/geminiService';
import { ApplicationModal } from './ApplicationModal';

interface DashboardProps {
  profile: BusinessProfile;
  cards: ActionCardData[];
  user: User | null;
  onSignupClick: () => void;
  accessibility: AccessibilitySettings;
}

export const Dashboard: React.FC<DashboardProps> = ({ profile, cards, user, onSignupClick, accessibility }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [applicationData, setApplicationData] = useState<ApplicationFormData | null>(null);
  const [loadingAutofillId, setLoadingAutofillId] = useState<string | null>(null);

  const totalAnnualSavings = (cards || []).reduce((acc, card) => {
    const annualSavingsStr = card.financials?.annualSavings || '0';
    const amount = parseInt(annualSavingsStr.replace(/[^0-9]/g, '')) || 0;
    return acc + amount;
  }, 0);

  const totalIncentives = (cards || []).reduce((acc, card) => {
      const incentives = card.incentives || [];
      return acc + incentives.reduce((sum, inc) => {
          const amountStr = inc.amount || '0';
          return sum + (parseInt(amountStr.replace(/[^0-9]/g, '')) || 0);
      }, 0);
  }, 0);

  const handleAutofill = async (incentiveName: string) => {
      setLoadingAutofillId(incentiveName);
      try {
          const data = await generateIncentiveApplication(incentiveName, profile);
          if (data) {
              setApplicationData(data);
              setIsModalOpen(true);
          } else {
              alert("Sorry, we couldn't generate the application form at this time.");
          }
      } catch (e) {
          console.error(e);
          alert("An error occurred while generating the form.");
      } finally {
          setLoadingAutofillId(null);
      }
  };

  const getCreditTier = (score: number) => {
      if (score >= 720) return 'Super Prime';
      if (score >= 680) return 'Prime';
      if (score >= 620) return 'Near Prime';
      return 'Subprime';
  };

  return (
    <div className="max-w-7xl auto py-8 px-4 sm:px-6 lg:px-8 space-y-8 animate-fade-in-up">
      <ApplicationModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        data={applicationData}
      />

      {/* Guest Save Banner */}
      {!user && (
          <div className="bg-teal-700 rounded-xl p-4 sm:p-6 text-white flex flex-col sm:flex-row items-center justify-between shadow-lg">
              <div className="mb-4 sm:mb-0">
                  <h3 className="text-lg font-bold flex items-center">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
                      Save Your Action Plan
                  </h3>
                  <p className="text-teal-100 text-sm mt-1">
                      Don't lose your progress. Create a free account to save these recommendations and track your application status.
                  </p>
              </div>
              <button 
                onClick={onSignupClick}
                className="bg-white text-teal-700 px-6 py-2.5 rounded-lg font-bold text-sm hover:bg-teal-50 transition-colors shadow-sm whitespace-nowrap"
              >
                Create Account
              </button>
          </div>
      )}
      
      {/* Header */}
      <div className="flex justify-between items-center">
          <div>
              <h1 className="text-2xl font-bold text-slate-900">
                  {user ? `${user.name}'s Dashboard` : 'Business Dashboard'}
              </h1>
              <p className="text-gray-500 text-sm">Your sustainability savings at a glance</p>
          </div>
          <button className="text-sm border border-gray-200 px-4 py-2 rounded-md bg-white text-gray-600 hover:bg-gray-50 flex items-center">
              Update Profile
              <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
          </button>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-start">
              <div className="p-3 bg-teal-50 rounded-lg mr-4">
                  <span className="text-2xl">💲</span>
              </div>
              <div>
                  <div className="text-xs text-gray-500 uppercase tracking-wide">Annual Savings</div>
                  <div className="text-2xl font-bold text-slate-900">${totalAnnualSavings.toLocaleString()}</div>
              </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-start">
               <div className="p-3 bg-emerald-50 rounded-lg mr-4">
                  <span className="text-2xl">🍃</span>
              </div>
              <div>
                  <div className="text-xs text-gray-500 uppercase tracking-wide">CO₂ Reduced</div>
                  <div className="text-2xl font-bold text-slate-900">
                      {cards.length > 0 ? `-${(totalAnnualSavings / 1000).toFixed(1)} t/yr` : '0 t/yr'}
                  </div>
              </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-start">
               <div className="p-3 bg-blue-50 rounded-lg mr-4">
                  <span className="text-2xl">📉</span>
              </div>
              <div>
                  <div className="text-xs text-gray-500 uppercase tracking-wide">Incentives Found</div>
                  <div className="text-2xl font-bold text-slate-900">${totalIncentives.toLocaleString()}</div>
              </div>
          </div>
           <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-start">
               <div className="p-3 bg-orange-50 rounded-lg mr-4">
                  <span className="text-2xl">🔖</span>
              </div>
              <div>
                  <div className="text-xs text-gray-500 uppercase tracking-wide">Saved Actions</div>
                  <div className="text-2xl font-bold text-slate-900">{cards.length}</div>
              </div>
          </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Action Cards List */}
          <div className="lg:col-span-2 space-y-6">
               <div className="flex items-center space-x-2 mb-2">
                   <span className="text-orange-400">🔖</span>
                   <h3 className="text-lg font-bold text-slate-900">Saved Action Cards</h3>
               </div>
               
               {(cards || []).length > 0 ? (
                   cards.map(card => {
                       const tier = getCreditTier(profile.creditScore);
                       return (
                           <ActionCard 
                                key={card.id} 
                                data={card} 
                                location={profile.zipCode} 
                                recipient={`${profile.industry} (${profile.state})`} 
                                creditTier={`${tier} (${profile.creditScore})`}
                                onAutofill={handleAutofill}
                                isLoadingAutofill={loadingAutofillId}
                                accessibility={accessibility}
                           />
                       );
                   })
               ) : (
                   <div className="bg-white p-12 text-center rounded-xl border border-dashed border-gray-200">
                       <p className="text-gray-400">No action items generated yet.</p>
                   </div>
               )}
          </div>

          {/* Incentive Sidebar */}
          <div className="space-y-6">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                   <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                       📄 Incentive Applications
                   </h3>
                   <div className="space-y-4">
                       {[
                           { name: "Federal ITC (30%)", amount: "$27,000", status: "Applied", color: "bg-blue-100 text-blue-700" },
                           { name: "CA SGIP Rebate", amount: "$5,000", status: "In Progress", color: "bg-orange-100 text-orange-700" },
                           { name: "PG&E LED Rebate", amount: "$1,800", status: "To Do", color: "bg-gray-100 text-gray-700" },
                           { name: "179D Tax Deduction", amount: "$2,100", status: "Approved", color: "bg-green-100 text-green-700" }
                       ].map((item, idx) => (
                           <div key={idx} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                               <div>
                                   <div className="text-sm font-medium text-slate-900">{item.name}</div>
                                   <div className="text-xs text-gray-500">{item.amount}</div>
                               </div>
                               <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${item.color}`}>
                                   {item.status}
                               </span>
                           </div>
                       ))}
                   </div>
              </div>
          </div>
      </div>
    </div>
  );
};
