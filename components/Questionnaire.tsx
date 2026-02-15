
import React, { useState } from 'react';
import { BusinessProfile, AccessibilitySettings } from '../types';
import { speakText } from '../services/geminiService';

interface QuestionnaireProps {
  onSubmit: (data: BusinessProfile) => void;
  isLoading: boolean;
  accessibility: AccessibilitySettings;
}

export const Questionnaire: React.FC<QuestionnaireProps> = ({ onSubmit, isLoading, accessibility }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<BusinessProfile>({
    businessName: '',
    industry: '',
    city: '',
    state: '',
    zipCode: '',
    monthlyBill: 0,
    monthlyGasBill: 0,
    creditScore: 700,
    companySize: '',
    buildingSize: 0,
    equipmentAge: '',
    majorEquipment: [],
    description: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: (name === 'monthlyBill' || name === 'creditScore' || name === 'monthlyGasBill' || name === 'buildingSize') ? Number(value) : value
    }));
  };

  const handleEquipmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = e.target;
    setFormData(prev => {
        const current = prev.majorEquipment || [];
        if (checked) {
            return { ...prev, majorEquipment: [...current, value] };
        } else {
            return { ...prev, majorEquipment: current.filter(item => item !== value) };
        }
    });
  };

  const speakField = (label: string, options?: string[]) => {
    if (!accessibility.voiceAssistance) return;
    let message = `Field: ${label}.`;
    if (options && options.length > 0) {
      message += ` Options are: ${options.join(', ')}.`;
    }
    speakText(message);
  };

  const nextStep = () => {
    if (step < 3) {
        setStep(step + 1);
        const nextTitle = step === 1 ? 'Energy Profile' : 'Financial Profile';
        if (accessibility.voiceAssistance) speakText(`Moving to Step ${step + 1}: ${nextTitle}`);
    }
  };

  const prevStep = () => {
    if (step > 1) {
        setStep(step - 1);
        const prevTitle = step === 3 ? 'Energy Profile' : 'Business Basics';
        if (accessibility.voiceAssistance) speakText(`Going back to Step ${step - 1}: ${prevTitle}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 3) {
       if (accessibility.voiceAssistance) speakText("Generating your personalized action plan. Please wait.");
       onSubmit(formData);
    } else {
       nextStep();
    }
  };

  const renderTabs = () => (
      <div className="flex border-b border-gray-200 mb-8">
          {['Business Basics', 'Energy Profile', 'Financial Profile'].map((tab, index) => {
              const tabStep = index + 1;
              const isActive = step === tabStep;
              const isCompleted = step > tabStep;
              
              return (
                  <div key={tab} className="flex-1 text-center">
                      <div className={`pb-3 text-sm font-medium ${isActive ? 'text-teal-600 border-b-2 border-teal-600' : isCompleted ? 'text-teal-600' : 'text-gray-400'}`}>
                          <span className={`mr-2 ${isActive || isCompleted ? 'text-teal-600' : 'text-gray-300'}`}>
                              {tabStep === 1 ? '🏢' : tabStep === 2 ? '⚡' : '💲'}
                          </span>
                          {tab}
                      </div>
                  </div>
              )
          })}
      </div>
  );

  return (
    <div className="max-w-3xl mx-auto">
        {renderTabs()}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
                {step === 1 && 'Business Basics'}
                {step === 2 && 'Energy Profile'}
                {step === 3 && 'Financial Profile'}
            </h2>
            <p className="text-gray-500 mb-8 text-sm">
                {step === 1 && 'Tell us about your company to get started.'}
                {step === 2 && 'Help us understand your energy consumption and equipment.'}
                {step === 3 && 'Final details to calculate your financing options.'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* STEP 1: BASICS */}
                {step === 1 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Legal Business Name</label>
                            <input 
                                type="text" name="businessName" value={formData.businessName} 
                                onChange={handleInputChange} 
                                onFocus={() => speakField('Legal Business Name')}
                                className="w-full border-gray-200 rounded-md focus:ring-teal-500 focus:border-teal-500 bg-gray-50 p-3 text-sm" placeholder="e.g. Acme Corp" 
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Industry</label>
                            <select 
                                name="industry" 
                                value={formData.industry} 
                                onChange={handleInputChange}
                                onFocus={() => speakField('Industry', ['Bakery', 'Restaurant', 'Retail Store', 'Office Building', 'Manufacturing'])}
                                className="w-full border-gray-200 rounded-md focus:ring-teal-500 focus:border-teal-500 bg-gray-50 p-3 text-sm"
                            >
                                <option value="">Select Industry</option>
                                <option value="Bakery">Bakery</option>
                                <option value="Restaurant">Restaurant</option>
                                <option value="Retail">Retail Store</option>
                                <option value="Office">Office Building</option>
                                <option value="Manufacturing">Manufacturing</option>
                            </select>
                        </div>
                        
                        <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-6 gap-4">
                            <div className="md:col-span-3">
                                <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
                                <input 
                                    type="text" name="city" value={formData.city} onChange={handleInputChange}
                                    onFocus={() => speakField('City')}
                                    className="w-full border-gray-200 rounded-md focus:ring-teal-500 focus:border-teal-500 bg-gray-50 p-3 text-sm" placeholder="e.g. San Francisco"
                                />
                            </div>
                            <div className="md:col-span-1">
                                <label className="block text-sm font-medium text-slate-700 mb-1">State</label>
                                <input 
                                    type="text" name="state" value={formData.state} onChange={handleInputChange}
                                    onFocus={() => speakField('State')}
                                    className="w-full border-gray-200 rounded-md focus:ring-teal-500 focus:border-teal-500 bg-gray-50 p-3 text-sm" placeholder="CA"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 mb-1">Zip Code</label>
                                <input 
                                    type="text" name="zipCode" value={formData.zipCode} onChange={handleInputChange}
                                    onFocus={() => speakField('Zip Code')}
                                    className="w-full border-gray-200 rounded-md focus:ring-teal-500 focus:border-teal-500 bg-gray-50 p-3 text-sm" placeholder="94105"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* STEP 2: ENERGY */}
                {step === 2 && (
                    <div className="animate-fade-in space-y-6">
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Monthly Electricity Bill ($)</label>
                                <input 
                                    type="number" name="monthlyBill" value={formData.monthlyBill || ''} onChange={handleInputChange}
                                    onFocus={() => speakField('Monthly Electricity Bill in Dollars')}
                                    className="w-full border-gray-200 rounded-md focus:ring-teal-500 focus:border-teal-500 bg-gray-50 p-3 text-sm" placeholder="e.g. 1200"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Monthly Gas Bill ($)</label>
                                <input 
                                    type="number" name="monthlyGasBill" value={formData.monthlyGasBill || ''} onChange={handleInputChange}
                                    onFocus={() => speakField('Monthly Gas Bill in Dollars')}
                                    className="w-full border-gray-200 rounded-md focus:ring-teal-500 focus:border-teal-500 bg-gray-50 p-3 text-sm" placeholder="e.g. 300"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-3">Major Equipment (select all that apply)</label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {[
                                    'Central AC/HVAC', 'Refrigeration Units', 'Fluorescent Lighting', 
                                    'Commercial Washers/Dryers', 'Commercial Ovens', 'Walk-in Coolers', 
                                    'LED Lighting', 'Industrial Motors'
                                ].map(item => (
                                    <label key={item} className="flex items-center space-x-3 p-3 border border-gray-100 rounded-lg hover:bg-gray-50 cursor-pointer focus-within:ring-2 focus-within:ring-teal-500">
                                        <input 
                                            type="checkbox" 
                                            value={item}
                                            checked={formData.majorEquipment?.includes(item)}
                                            onChange={handleEquipmentChange}
                                            onFocus={() => speakField(`Equipment option: ${item}`)}
                                            className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded" 
                                        />
                                        <span className="text-sm text-slate-600">{item}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Building Size (sq ft)</label>
                                <input 
                                    type="number" name="buildingSize" value={formData.buildingSize || ''} onChange={handleInputChange}
                                    onFocus={() => speakField('Building Size in square feet')}
                                    className="w-full border-gray-200 rounded-md focus:ring-teal-500 focus:border-teal-500 bg-gray-50 p-3 text-sm" placeholder="e.g. 2500"
                                />
                            </div>
                             <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Equipment Age</label>
                                <select 
                                    name="equipmentAge" 
                                    value={formData.equipmentAge} 
                                    onChange={handleInputChange}
                                    onFocus={() => speakField('Equipment Age', ['Less than 5 years', '5 to 10 years', '10 to 20 years', '20 plus years'])}
                                    className="w-full border-gray-200 rounded-md focus:ring-teal-500 focus:border-teal-500 bg-gray-50 p-3 text-sm"
                                >
                                    <option value="">Select</option>
                                    <option value="Less than 5 years">Less than 5 years</option>
                                    <option value="5-10 years">5-10 years</option>
                                    <option value="10-20 years">10-20 years</option>
                                    <option value="20+ years">20+ years</option>
                                </select>
                            </div>
                        </div>
                    </div>
                )}

                 {/* STEP 3: FINANCIAL */}
                 {step === 3 && (
                    <div className="animate-fade-in space-y-6">
                         <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Estimated Credit Score</label>
                            <input 
                                type="number" name="creditScore" value={formData.creditScore} onChange={handleInputChange}
                                onFocus={() => speakField('Estimated Credit Score')}
                                className="w-full border-gray-200 rounded-md focus:ring-teal-500 focus:border-teal-500 bg-gray-50 p-3 text-sm"
                            />
                            <p className="text-xs text-gray-400 mt-1">This helps us match you with pre-approved financing.</p>
                        </div>
                        <div>
                             <label className="block text-sm font-bold text-slate-700 mb-1">Tax Filing Status</label>
                             <select 
                                onFocus={() => speakField('Tax Filing Status', ['C-Corp', 'S-Corp', 'LLC', 'Sole Proprietorship'])}
                                className="w-full border-gray-200 rounded-md focus:ring-teal-500 focus:border-teal-500 bg-gray-50 p-3 text-sm"
                             >
                                 <option>C-Corp</option>
                                 <option>S-Corp</option>
                                 <option>LLC</option>
                                 <option>Sole Proprietorship</option>
                             </select>
                        </div>
                    </div>
                 )}

                <div className="flex justify-between pt-6 border-t border-gray-100 mt-8">
                     {step > 1 ? (
                         <button 
                            type="button" 
                            onClick={prevStep} 
                            onFocus={() => accessibility.voiceAssistance && speakText('Button: Back to previous step')}
                            className="px-6 py-2 border border-gray-200 text-slate-600 rounded-md text-sm font-medium hover:bg-gray-50 flex items-center"
                         >
                             <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                             Back
                         </button>
                     ) : <div></div>}
                     
                     <button 
                        type="submit" 
                        onFocus={() => accessibility.voiceAssistance && speakText(step === 3 ? 'Button: Generate my plan' : 'Button: Next step')}
                        className="bg-teal-600 text-white px-8 py-2 rounded-md text-sm font-medium hover:bg-teal-700 flex items-center shadow-sm"
                     >
                         {isLoading ? 'Processing...' : step === 3 ? 'Generate Plan' : 'Next'}
                         {!isLoading && step !== 3 && <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>}
                     </button>
                </div>
            </form>
        </div>
    </div>
  );
};
