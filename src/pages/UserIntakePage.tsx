import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../hooks/reduxHooks';

interface UserIntakeFormProps {
  onSubmit: (data: any) => void;
  onSuccess: () => void;
  onError: (error: string) => void;
  formData: {name: string; email: string; phoneNumber: string};
  setFormData: (data: {name: string; email: string; phoneNumber: string}) => void;
  resumeFile: File | null;
  setResumeFile: (file: File | null) => void;
}

const UserIntakeFormComponent: React.FC<UserIntakeFormProps> = ({
  onSubmit,
  onSuccess,
  onError,
  formData,
  setFormData,
  resumeFile,
  setResumeFile
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{name?: string; email?: string; phoneNumber?: string}>({});

  const validateForm = (): boolean => {
    const newErrors: {name?: string; email?: string; phoneNumber?: string} = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData({
      ...formData,
      [field]: value
    });
    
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
    console.log('[USER-INTAKE] Starting form submission:', formData);

    try {
      // Call onSubmit callback with form data
      onSubmit(formData);

      // Submit text fields to Google Forms
      console.log('[USER-INTAKE] Submitting to Google Forms...');
      const form = new FormData();
      
      form.append('entry.1636224620', formData.name);
      form.append('entry.786807798', formData.email);
      form.append('entry.352052880', formData.phoneNumber);
      
      const formUrl = 'https://docs.google.com/forms/d/1_ddK9Lmn5Xn68frpsNMLel1s8eyuD-2ov959KPwNYEk/formResponse';
      
      await fetch(formUrl, {
        method: 'POST',
        mode: 'no-cors',
        body: form,
      });
      
      console.log('[USER-INTAKE] ✅ Google Forms submission completed');
      
      // Call success callback
      onSuccess();
      
    } catch (error) {
      console.error('[USER-INTAKE] ❌ Form submission error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Submission failed. Please try again.';
      onError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl">👤</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome, Job Seeker!
          </h2>
          <p className="text-gray-600">
            Tell us about yourself to get started with discovering amazing job opportunities.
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

          {/* Resume Upload Field */}
          <div>
            <label htmlFor="resume" className="block text-sm font-medium text-gray-700 mb-2">
              Resume Upload (Optional)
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
                        setResumeFile(file || null);
                      }}
                      disabled={isSubmitting}
                    />
                  </label>
                  <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-xs text-gray-500">PDF, DOC, DOCX up to 10MB</p>
                {resumeFile && (
                  <p className="text-sm text-green-600 mt-2">
                    ✓ {resumeFile.name} selected
                  </p>
                )}
              </div>
            </div>
          </div>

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
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Submitting...
                </div>
              ) : (
                'Submit Information'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const UserIntakePage: React.FC = () => {
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'form_submitted' | 'resume_uploaded' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isWaitlistUser, setIsWaitlistUser] = useState(false);
  const [formData, setFormData] = useState<{name: string; email: string; phoneNumber: string}>({
    name: '',
    email: '',
    phoneNumber: ''
  });
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    // Check if user is coming from waitlist
    const urlParams = new URLSearchParams(window.location.search);
    const fromWaitlist = urlParams.get('from') === 'waitlist';
    
    if (fromWaitlist) {
      setIsWaitlistUser(true);
    }

    // Set initial email if user is logged in
    if (user?.email) {
      setFormData(prev => ({
        ...prev,
        email: user.email
      }));
    }
  }, [user]);

  const handleFormSubmit = (formData: any) => {
    console.log('[USER-INTAKE] Form data submitted:', formData);
    
    // Save user intake data to localStorage
    localStorage.setItem('user_intake_data', JSON.stringify({
      ...formData,
      timestamp: new Date().toISOString(),
      source: 'onboarding_user_intake'
    }));
  };

  const handleFormSubmissionSuccess = () => {
    console.log('[USER-INTAKE] ✅ Form submission successful');
    setSubmissionStatus('form_submitted');
    
    // If there's a resume file, handle it separately
    if (resumeFile) {
      handleResumeUpload();
    } else {
      // If no resume, redirect immediately
      setTimeout(() => {
        console.log('[USER-INTAKE] 🔄 Redirecting to continue onboarding...');
        navigate('/onboarding/upload');
      }, 2000);
    }
  };

  const handleResumeUpload = () => {
    console.log('[USER-INTAKE] 📄 Processing resume upload:', resumeFile?.name);
    
    // Save resume file to localStorage for now
    // In a real implementation, you might upload to a cloud storage service
    if (resumeFile) {
      const resumeData = {
        fileName: resumeFile.name,
        fileSize: resumeFile.size,
        fileType: resumeFile.type,
        timestamp: new Date().toISOString(),
        userInfo: formData
      };
      
      localStorage.setItem('user_resume_upload', JSON.stringify(resumeData));
      console.log('[USER-INTAKE] 📁 Resume information saved to localStorage');
    }
    
    setSubmissionStatus('resume_uploaded');
    
    // Redirect after processing resume
    setTimeout(() => {
      console.log('[USER-INTAKE] 🔄 Redirecting to continue onboarding...');
      navigate('/onboarding/upload');
    }, 2000);
  };

  const handleSubmissionError = (error: string) => {
    console.error('[USER-INTAKE] ❌ Submission error:', error);
    setSubmissionStatus('error');
    setErrorMessage(error);
  };

  // Email is now set via useEffect

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">🐥</span>
              </div>
              <span className="text-xl font-bold text-gray-900">JOBHATCH</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
              <span className="font-medium">
                {user?.username || user?.email || 'Job Seeker'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="py-16">
        {submissionStatus === 'form_submitted' || submissionStatus === 'resume_uploaded' ? (
          <div className="max-w-2xl mx-auto text-center">
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl">✅</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {submissionStatus === 'form_submitted' ? 'Information Submitted!' : 'Welcome to JobHatch!'}
              </h2>
              <p className="text-gray-600 mb-4">
                {submissionStatus === 'form_submitted' 
                  ? (resumeFile ? 'Your information has been submitted. Processing resume upload...' : 'Your information has been submitted successfully. You\'ll be redirected to continue your setup.')
                  : 'Your profile has been successfully created. You\'ll be redirected to continue your setup.'
                }
              </p>
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto"></div>
            </div>
          </div>
        ) : submissionStatus === 'error' ? (
          <div className="max-w-2xl mx-auto text-center">
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200">
              <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl">❌</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Submission Failed
              </h2>
              <p className="text-gray-600 mb-4">
                {errorMessage || 'There was an error submitting your information. Please try again.'}
              </p>
              <button
                onClick={() => {
                  setSubmissionStatus('idle');
                  setErrorMessage('');
                }}
                className="bg-orange-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        ) : (
          <UserIntakeFormComponent
            onSubmit={handleFormSubmit}
            onSuccess={handleFormSubmissionSuccess}
            onError={handleSubmissionError}
            formData={formData}
            setFormData={setFormData}
            resumeFile={resumeFile}
            setResumeFile={setResumeFile}
          />
        )}
      </div>
    </div>
  );
};

export default UserIntakePage; 