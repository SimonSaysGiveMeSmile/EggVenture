import React, { useState } from 'react';
import { debugFetch } from '../config/api';

interface InfoIntakeFormProps {
  onSubmit?: (data: FormData) => void;
  onSuccess?: () => void;
  onError?: (error: string) => void;
  userType?: string;
  initialEmail?: string;
}

interface FormData {
  name: string;
  company: string;
  jobTitle: string;
  phoneNumber: string;
  email: string;
  resume?: File;
}

const InfoIntakeForm: React.FC<InfoIntakeFormProps> = ({
  onSubmit,
  onSuccess,
  onError,
  userType = 'founder',
  initialEmail = ''
}) => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    company: '',
    jobTitle: '',
    phoneNumber: '',
    email: initialEmail,
    resume: undefined
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<FormData>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    // Skip company and jobTitle validation for users
    if (userType !== 'user') {
      if (!formData.company.trim()) {
        newErrors.company = 'Company is required';
      }
      
      if (!formData.jobTitle.trim()) {
        newErrors.jobTitle = 'Job title is required';
      }
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
    } else if (!/^[\+]?[\d\s\-\(\)]{10,}$/.test(formData.phoneNumber.replace(/\s/g, ''))) {
      newErrors.phoneNumber = 'Please enter a valid phone number';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof FormData, value: string | File) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm() || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    console.log(`[INFO-INTAKE] Starting form submission for ${userType}:`, formData);

    try {
      // Call onSubmit callback if provided
      if (onSubmit) {
        onSubmit(formData);
      }

      // Backend submission removed - using Google Forms as primary method
      console.log('[INFO-INTAKE] Submitting to Google Forms (primary method)...');

      // Submit to Google Forms (primary submission) - using dedicated forms for founders and investors
      console.log('[INFO-INTAKE] Submitting to Google Forms...');
      const form = new FormData();
      
      // Use different Google Forms based on user type for separate spreadsheets
      let formUrl = '';
      
      if (userType === 'user') {
        // User/Job Seeker-specific Google Form
        // Form URL: https://docs.google.com/forms/d/1_ddK9Lmn5Xn68frpsNMLel1s8eyuD-2ov959KPwNYEk
        // Fields mapped to available entry points
        
        formUrl = 'https://docs.google.com/forms/d/1_ddK9Lmn5Xn68frpsNMLel1s8eyuD-2ov959KPwNYEk/formResponse';
        
        // Entry IDs for user form (using provided entry points exactly as specified)
        form.append('entry.1636224620', formData.name);         // Name field
        form.append('entry.786807798', formData.email);         // Email field  
        form.append('entry.352052880', formData.phoneNumber);   // Phone Number field
        
        // Note: File uploads work best when submitted directly through the Google Form interface
        // The resume file is stored locally and users should be directed to submit files through the actual form
        if (formData.resume) {
          console.log('[INFO-INTAKE] Resume file selected:', formData.resume.name);
          // For Google Forms, file uploads are best handled through the actual form interface
          // The file information is stored locally for now
        }
        
        console.log('[INFO-INTAKE] Using user/job seeker-specific Google Form');
      } else if (userType === 'investor') {
        // Investor-specific Google Form
        // Form URL: https://docs.google.com/forms/d/1jMCT5VZOv2dfoeqcQgG_e_da1nulEW1YLuEzllHzZrU/
        // Fields in order: Name, Company, Position, Phone Number, Email
        
        formUrl = 'https://docs.google.com/forms/d/1jMCT5VZOv2dfoeqcQgG_e_da1nulEW1YLuEzllHzZrU/formResponse';
        
        // Entry IDs for investor form
        form.append('entry.1636224620', formData.name);         // Name (1st field)
        form.append('entry.1047813905', formData.company);      // Company (2nd field)  
        form.append('entry.370378145', formData.jobTitle);      // Position (3rd field)
        form.append('entry.352052880', formData.phoneNumber);   // Phone Number (4th field)
        form.append('entry.786807798', formData.email);         // Email (5th field)
        
        console.log('[INFO-INTAKE] Using investor-specific Google Form');
      } else {
        // Founder-specific Google Form (existing)
        // Form URL: https://docs.google.com/forms/d/1KexEBqOl5GMfwqiEABgUUlzdL6Nwz_GdXfRpxFvZvvQ/edit
        // Fields in order: Name, Company, Position, Phone Number, Email
        
        formUrl = 'https://docs.google.com/forms/d/1KexEBqOl5GMfwqiEABgUUlzdL6Nwz_GdXfRpxFvZvvQ/formResponse';
        
        // Entry IDs for founder form
        form.append('entry.1636224620', formData.name);         // Name (1st field)
        form.append('entry.1047813905', formData.company);      // Company (2nd field)  
        form.append('entry.370378145', formData.jobTitle);      // Position (3rd field)
        form.append('entry.352052880', formData.phoneNumber);   // Phone Number (4th field)
        form.append('entry.786807798', formData.email);         // Email (5th field)
        
        console.log('[INFO-INTAKE] Using founder-specific Google Form');
      }
      
              console.log('[INFO-INTAKE] Form data being submitted:', {
          userType: userType,
          name: formData.name,
          company: formData.company,
          jobTitle: formData.jobTitle,
          phoneNumber: formData.phoneNumber,
          email: formData.email,
          hasResume: !!formData.resume,
          resumeName: formData.resume?.name || 'No file'
        });

      // Submit to the appropriate form based on user type
      await fetch(formUrl, {
        method: 'POST',
        mode: 'no-cors',
        body: form,
      });
      
      console.log('[INFO-INTAKE] ✅ Google Forms submission completed');
      
      // Call success callback
      if (onSuccess) {
        onSuccess();
      }
      
    } catch (error) {
      console.error('[INFO-INTAKE] ❌ Form submission error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Submission failed. Please try again.';
      
      if (onError) {
        onError(errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl">
              {userType === 'user' ? '👤' : userType === 'investor' ? '💰' : '🚀'}
            </span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome, {userType === 'user' ? 'Job Seeker' : userType === 'investor' ? 'Investor' : 'Founder'}!
          </h2>
          <p className="text-gray-600">
            {userType === 'user' 
              ? 'Tell us about yourself and your career goals to get started with discovering amazing job opportunities.'
              : userType === 'investor' 
              ? 'Tell us about yourself and your investment focus to get started with discovering promising startups.'
              : 'Tell us about yourself and your company to get started with recruiting top talent.'
            }
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name Field */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Full Name *
            </label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors ${
                errors.name ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter your full name"
              disabled={isSubmitting}
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          {/* Company Field - Only show for non-user types */}
          {userType !== 'user' && (
            <div>
              <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-2">
                {userType === 'investor' ? 'Investment Firm / Organization *' : 'Company Name *'}
              </label>
              <input
                type="text"
                id="company"
                value={formData.company}
                onChange={(e) => handleInputChange('company', e.target.value)}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors ${
                  errors.company ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder={userType === 'investor' ? 'Enter your investment firm or organization' : 'Enter your company name'}
                disabled={isSubmitting}
              />
              {errors.company && (
                <p className="mt-1 text-sm text-red-600">{errors.company}</p>
              )}
            </div>
          )}

          {/* Job Title Field - Only show for non-user types */}
          {userType !== 'user' && (
            <div>
              <label htmlFor="jobTitle" className="block text-sm font-medium text-gray-700 mb-2">
                {userType === 'investor' ? 'Position / Role *' : 'Job Title *'}
              </label>
              <input
                type="text"
                id="jobTitle"
                value={formData.jobTitle}
                onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors ${
                  errors.jobTitle ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder={userType === 'investor' ? 'e.g., Partner, Principal, Analyst, Angel Investor' : 'e.g., CEO, Founder, Co-founder'}
                disabled={isSubmitting}
              />
              {errors.jobTitle && (
                <p className="mt-1 text-sm text-red-600">{errors.jobTitle}</p>
              )}
            </div>
          )}

          {/* Phone Number Field */}
          <div>
            <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number *
            </label>
            <input
              type="tel"
              id="phoneNumber"
              value={formData.phoneNumber}
              onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors ${
                errors.phoneNumber ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter your phone number"
              disabled={isSubmitting}
            />
            {errors.phoneNumber && (
              <p className="mt-1 text-sm text-red-600">{errors.phoneNumber}</p>
            )}
          </div>

          {/* Email Field */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email Address *
            </label>
            <input
              type="email"
              id="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors ${
                errors.email ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter your email address"
              disabled={isSubmitting}
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email}</p>
            )}
          </div>

          {/* Resume Upload Field - Only show for users */}
          {userType === 'user' && (
            <div>
              <label htmlFor="resume" className="block text-sm font-medium text-gray-700 mb-2">
                Resume Upload
              </label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-orange-500 transition-colors">
                <div className="space-y-1 text-center">
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    stroke="currentColor"
                    fill="none"
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                  >
                    <path
                      d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div className="flex text-sm text-gray-600">
                    <label
                      htmlFor="resume"
                      className="relative cursor-pointer bg-white rounded-md font-medium text-orange-600 hover:text-orange-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-orange-500"
                    >
                      <span>Upload a file</span>
                      <input
                        id="resume"
                        name="resume"
                        type="file"
                        accept=".pdf,.doc,.docx"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleInputChange('resume', file);
                          }
                        }}
                        disabled={isSubmitting}
                      />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-gray-500">PDF, DOC, DOCX up to 10MB</p>
                  {formData.resume && (
                    <p className="text-sm text-green-600 mt-2">
                      ✓ {formData.resume.name} selected
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-4 px-6 rounded-lg font-semibold text-white transition-all transform ${
                isSubmitting
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-orange-500 hover:bg-orange-600 hover:scale-105 active:scale-95'
              } shadow-lg`}
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Submitting...</span>
                </div>
              ) : (
                'Complete Setup'
              )}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            By submitting this form, you agree to our terms of service and privacy policy.
          </p>
        </div>
      </div>
    </div>
  );
};

export default InfoIntakeForm; 