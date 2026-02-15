import React, { useState, useEffect } from 'react';
import { ApplicationFormData, ApplicationField } from '../types';

interface ApplicationModalProps {
    isOpen: boolean;
    onClose: () => void;
    data: ApplicationFormData | null;
}

export const ApplicationModal: React.FC<ApplicationModalProps> = ({ isOpen, onClose, data }) => {
    const [formData, setFormData] = useState<ApplicationFormData | null>(null);

    useEffect(() => {
        if (data) {
            setFormData(data);
        }
    }, [data]);

    const handleFieldChange = (id: string, value: string) => {
        if (!formData) return;
        setFormData({
            ...formData,
            fields: formData.fields.map(field => 
                field.id === id ? { ...field, value } : field
            )
        });
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Here you would typically send the data to a backend or download a PDF
        alert(`Application for ${formData?.programName} submitted successfully! (Simulated)`);
        onClose();
    };

    if (!isOpen || !formData) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                {/* Background overlay */}
                <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={onClose}></div>

                {/* Modal panel */}
                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
                    <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                        <div className="sm:flex sm:items-start">
                            <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 sm:mx-0 sm:h-10 sm:w-10">
                                <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                                <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                                    Application Auto-Fill
                                </h3>
                                <div className="mt-2">
                                    <p className="text-sm text-gray-500 mb-4">
                                        We've found the requirements for <strong>{formData.programName}</strong> ({formData.agencyName}) and pre-filled the form with your profile data. Please review and complete any missing fields.
                                    </p>

                                    <form id="application-form" onSubmit={handleFormSubmit} className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                                        {formData.fields.map((field) => (
                                            <div key={field.id}>
                                                <label htmlFor={field.id} className="block text-xs font-medium text-gray-700 mb-1">
                                                    {field.label} {field.required && <span className="text-red-500">*</span>}
                                                </label>
                                                {field.type === 'textarea' ? (
                                                     <textarea
                                                        id={field.id}
                                                        rows={3}
                                                        className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border"
                                                        value={field.value}
                                                        onChange={(e) => handleFieldChange(field.id, e.target.value)}
                                                        required={field.required}
                                                    />
                                                ) : (
                                                    <input
                                                        type={field.type}
                                                        id={field.id}
                                                        className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border"
                                                        value={field.value}
                                                        onChange={(e) => handleFieldChange(field.id, e.target.value)}
                                                        required={field.required}
                                                    />
                                                )}
                                            </div>
                                        ))}
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                        <button
                            type="submit"
                            form="application-form"
                            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
                        >
                            Approve & Submit
                        </button>
                        <button
                            type="button"
                            className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};