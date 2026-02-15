import React from 'react';
import { AccessibilitySettings } from '../types';

interface AccessibilityToggleProps {
  settings: AccessibilitySettings;
  onChange: (settings: AccessibilitySettings) => void;
}

export const AccessibilityToggle: React.FC<AccessibilityToggleProps> = ({ settings, onChange }) => {
  return (
    <div className="flex items-center space-x-3 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200">
      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-tighter">Accessibility Mode</span>
      <button
        role="switch"
        aria-checked={settings.voiceAssistance}
        onClick={() => onChange({ ...settings, voiceAssistance: !settings.voiceAssistance })}
        className={`relative inline-flex h-5 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${
          settings.voiceAssistance ? 'bg-teal-600' : 'bg-gray-200'
        }`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
            settings.voiceAssistance ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
      <div className="flex items-center text-teal-600">
        <svg className={`w-4 h-4 ${settings.voiceAssistance ? 'animate-pulse' : 'opacity-40'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>
      </div>
    </div>
  );
};