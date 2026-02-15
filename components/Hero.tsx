import React from 'react';

interface HeroProps {
  onGetStarted: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onGetStarted }) => {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto pt-20 pb-24 px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center px-4 py-1.5 rounded-full border border-teal-100 bg-teal-50 text-teal-700 text-xs font-semibold mb-8 shadow-sm">
           <svg className="w-3 h-3 mr-2 text-teal-500" fill="currentColor" viewBox="0 0 20 20"><path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.34.208-.646.477-.859a4 4 0 10-4.954 0c.27.213.462.519.476.859h4.002z" /></svg>
           Sustainability meets profitability
        </div>
        
        <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight mb-6">
           Stop Leaving <span className="text-teal-600">Money</span> on <br className="hidden md:block"/>
           the <span className="relative">Table<span className="absolute bottom-1 left-0 w-full h-3 bg-teal-100 -z-10 rounded-sm"></span></span>
        </h1>
        
        <p className="text-lg text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
           EcoPulse helps small and mid-sized businesses discover government incentives, identify energy waste, and get actionable upgrade recommendations — paired with verified vendors.
        </p>
        
        <div className="flex flex-col sm:flex-row justify-center gap-4">
           <button 
             onClick={onGetStarted}
             className="bg-gradient-to-r from-teal-500 to-teal-600 text-white px-8 py-3.5 rounded-md font-semibold hover:shadow-lg transition-all flex items-center justify-center"
           >
             Start Your Free Assessment
             <svg className="ml-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
           </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="border-y border-gray-100 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-gray-100">
                  <div className="pt-4 md:pt-0">
                      <div className="text-teal-600 text-3xl font-bold mb-1 flex items-center justify-center">
                          <span className="text-xl mr-1">$</span>72B+
                      </div>
                      <p className="text-gray-500 text-xs uppercase tracking-wide">Unclaimed federal incentives for businesses</p>
                  </div>
                  <div className="pt-8 md:pt-0">
                      <div className="text-slate-900 text-3xl font-bold mb-1">
                          30%
                      </div>
                      <p className="text-gray-500 text-xs uppercase tracking-wide">Average energy cost reduction after upgrades</p>
                  </div>
                  <div className="pt-8 md:pt-0">
                       <div className="text-slate-900 text-3xl font-bold mb-1">
                          4.8yr
                      </div>
                      <p className="text-gray-500 text-xs uppercase tracking-wide">Typical payback period on solar investment</p>
                  </div>
              </div>
          </div>
      </div>

      {/* How it Works */}
      <div className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-slate-900">How It Works</h2>
              <p className="text-gray-500 mt-2">Three simple steps to unlock your savings potential</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               {[
                   { title: "Answer Questions", desc: "Tell us about your business, energy usage, and financial goals in a quick 3-step questionnaire.", icon: "📝", step: "1" },
                   { title: "Get Matched", desc: "We analyze your profile against thousands of incentives, upgrades, and verified vendors.", icon: "⚡", step: "2" },
                   { title: "Save Money", desc: "Receive personalized action cards with ROI projections, incentives, and vendor recommendations.", icon: "💰", step: "3" }
               ].map((item, idx) => (
                   <div key={idx} className="bg-white p-8 rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-gray-100 relative overflow-hidden">
                       <div className="absolute top-4 right-6 text-6xl font-bold text-gray-50 select-none">{item.step}</div>
                       <div className="w-12 h-12 bg-teal-50 text-teal-600 rounded-lg flex items-center justify-center text-2xl mb-6 relative z-10">
                           {item.icon}
                       </div>
                       <h3 className="text-lg font-bold text-slate-900 mb-3 relative z-10">{item.title}</h3>
                       <p className="text-gray-500 text-sm leading-relaxed relative z-10">{item.desc}</p>
                   </div>
               ))}
          </div>
      </div>

      {/* Testimonials */}
      <div className="bg-slate-50 py-24">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-slate-900 text-center mb-2">Trusted by Business Owners</h2>
            <p className="text-gray-500 text-center mb-16">Real results from real businesses</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { quote: "\"EcoPulse found us $22,000 in incentives we didn't know existed. Our solar install was cash-flow positive from day one.\"", name: "Maria Chen", role: "Owner, Golden Gate Bakery", initial: "M", color: "bg-teal-100 text-teal-700" },
                    { quote: "\"The LED retrofit recommendation alone cut our monthly bill by $800. The whole process took 10 minutes.\"", name: "James Rodriguez", role: "Manager, FreshMart Grocery", initial: "J", color: "bg-blue-100 text-blue-700" },
                    { quote: "\"I never thought sustainability could be so profitable. EcoPulse made it simple to understand the financial impact.\"", name: "Sarah Kim", role: "Owner, Bloom Boutique", initial: "S", color: "bg-purple-100 text-purple-700" }
                ].map((item, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                        <div className="flex text-yellow-400 mb-4 text-sm">
                             {"★★★★★"}
                        </div>
                        <p className="text-slate-600 text-sm italic mb-6 leading-relaxed">{item.quote}</p>
                        <div className="flex items-center">
                            <div className={`w-10 h-10 rounded-full ${item.color} flex items-center justify-center font-bold text-sm mr-3`}>
                                {item.initial}
                            </div>
                            <div>
                                <div className="text-sm font-bold text-slate-900">{item.name}</div>
                                <div className="text-xs text-gray-500">{item.role}</div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
         </div>
      </div>

      {/* Footer CTA */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="bg-gradient-to-br from-teal-500 to-teal-400 rounded-2xl p-12 text-center text-white relative overflow-hidden">
               <div className="relative z-10">
                   <div className="inline-block p-3 rounded-full border-2 border-white/20 mb-6">
                       <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                   </div>
                   <h2 className="text-3xl font-bold mb-4">Ready to Turn Sustainability Into Profit?</h2>
                   <p className="text-teal-50 mb-8">Join hundreds of businesses already saving thousands with EcoPulse. Your free assessment takes less than 5 minutes.</p>
                   <button 
                     onClick={onGetStarted}
                     className="bg-white text-teal-700 px-6 py-3 rounded font-bold text-sm hover:bg-teal-50 transition-colors inline-flex items-center"
                   >
                     Get Your Free Action Plan
                     <svg className="ml-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                   </button>
               </div>
          </div>
      </div>
    </div>
  );
};