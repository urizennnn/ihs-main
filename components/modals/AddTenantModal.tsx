'use client';

import { useState } from 'react';
import { useTheme } from '@/lib/ThemeContext';

interface AddTenantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (tenantData: any) => void;
}

export default function AddTenantModal({ isOpen, onClose, onSubmit }: AddTenantModalProps) {
  const { isDark } = useTheme();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Basic Information
    name: '',
    type: 'telecom',
    contactPerson: '',
    contactEmail: '',
    contactPhone: '',
    billingAddress: '',
    
    // Contract Details
    contractType: 'annual',
    contractStart: '',
    contractEnd: '',
    
    // Site Information
    regions: [] as string[],
    estimatedSites: '',
    
    // Billing Information
    billingCycle: 'monthly',
    estimatedMonthlyRevenue: '',
    
    // Additional Details
    notes: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const regions = [
    'Lagos',
    'Abuja', 
    'Kano',
    'Port Harcourt',
    'Ibadan',
    'Kaduna',
    'Enugu',
    'Benin',
    'Jos',
    'Maiduguri',
    'Yola',
    'Awka'
  ];

  const tenantTypes = [
    { value: 'telecom', label: 'Telecommunications', icon: 'ri-signal-tower-line' },
    { value: 'bank', label: 'Banking & Financial', icon: 'ri-bank-line' },
    { value: 'retail', label: 'Retail & Commerce', icon: 'ri-store-line' },
    { value: 'government', label: 'Government & Public', icon: 'ri-government-line' }
  ];

  const contractTypes = [
    { value: 'annual', label: 'Annual Contract', desc: 'Long-term 12-month agreement' },
    { value: 'monthly', label: 'Monthly Contract', desc: 'Flexible month-to-month billing' },
    { value: 'prepaid', label: 'Prepaid Service', desc: 'Pay-as-you-go model' },
    { value: 'postpaid', label: 'Postpaid Service', desc: 'Monthly billing after usage' }
  ];

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const handleRegionToggle = (region: string) => {
    setFormData(prev => ({
      ...prev,
      regions: prev.regions.includes(region)
        ? prev.regions.filter(r => r !== region)
        : [...prev.regions, region]
    }));
  };

  const validateStep = (step: number) => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1:
        if (!formData.name.trim()) newErrors.name = 'Company name is required';
        if (!formData.contactPerson.trim()) newErrors.contactPerson = 'Contact person is required';
        if (!formData.contactEmail.trim()) {
          newErrors.contactEmail = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.contactEmail)) {
          newErrors.contactEmail = 'Please enter a valid email address';
        }
        if (!formData.contactPhone.trim()) {
          newErrors.contactPhone = 'Phone number is required';
        } else if (!/^\+?[0-9\s\-\(\)]{10,}$/.test(formData.contactPhone)) {
          newErrors.contactPhone = 'Please enter a valid phone number';
        }
        if (!formData.billingAddress.trim()) newErrors.billingAddress = 'Billing address is required';
        break;

      case 2:
        if (!formData.contractStart) newErrors.contractStart = 'Contract start date is required';
        if (!formData.contractEnd) newErrors.contractEnd = 'Contract end date is required';
        if (formData.contractStart && formData.contractEnd) {
          const startDate = new Date(formData.contractStart);
          const endDate = new Date(formData.contractEnd);
          if (endDate <= startDate) {
            newErrors.contractEnd = 'End date must be after start date';
          }
        }
        break;

      case 3:
        if (formData.regions.length === 0) {
          newErrors.regions = 'Please select at least one region';
        }
        if (!formData.estimatedSites.trim()) {
          newErrors.estimatedSites = 'Estimated sites count is required';
        } else if (isNaN(Number(formData.estimatedSites)) || Number(formData.estimatedSites) <= 0) {
          newErrors.estimatedSites = 'Please enter a valid number of sites';
        }
        if (!formData.estimatedMonthlyRevenue.trim()) {
          newErrors.estimatedMonthlyRevenue = 'Estimated monthly revenue is required';
        } else if (isNaN(Number(formData.estimatedMonthlyRevenue)) || Number(formData.estimatedMonthlyRevenue) <= 0) {
          newErrors.estimatedMonthlyRevenue = 'Please enter a valid revenue amount';
        }
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => prev - 1);
    setErrors({});
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    const tenantData = {
      id: `TNT-${String(Date.now()).slice(-3).padStart(3, '0')}`,
      name: formData.name,
      type: formData.type,
      status: 'pending',
      sites: Number(formData.estimatedSites),
      totalUsage: 0,
      monthlyRevenue: Number(formData.estimatedMonthlyRevenue),
      contractType: formData.contractType,
      contractStart: formData.contractStart,
      contractEnd: formData.contractEnd,
      contactPerson: formData.contactPerson,
      contactEmail: formData.contactEmail,
      contactPhone: formData.contactPhone,
      billingAddress: formData.billingAddress,
      region: formData.regions,
      performance: {
        uptime: 0,
        efficiency: 0,
        peakUsage: 0,
        avgDailyUsage: 0,
        monthlyGrowth: 0
      },
      billing: {
        currentBill: 0,
        lastPayment: '-',
        paymentStatus: 'pending' as const,
        billingCycle: formData.billingCycle,
        outstandingAmount: 0
      },
      energyMix: {
        grid: 0,
        generator: 0,
        solar: 0,
        battery: 0
      },
      notes: formData.notes
    };

    onSubmit(tenantData);
    setIsSubmitting(false);
    onClose();
    
    // Reset form
    setCurrentStep(1);
    setFormData({
      name: '',
      type: 'telecom',
      contactPerson: '',
      contactEmail: '',
      contactPhone: '',
      billingAddress: '',
      contractType: 'annual',
      contractStart: '',
      contractEnd: '',
      regions: [],
      estimatedSites: '',
      billingCycle: 'monthly',
      estimatedMonthlyRevenue: '',
      notes: ''
    });
    setErrors({});
  };

  const getStepTitle = (step: number) => {
    switch (step) {
      case 1: return 'Basic Information';
      case 2: return 'Contract Details';
      case 3: return 'Service Configuration';
      case 4: return 'Review & Submit';
      default: return '';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'telecom': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'bank': return 'bg-green-100 text-green-800 border-green-200';
      case 'retail': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'government': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
        {/* Header */}
        <div className={`p-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Add New Tenant</h3>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Step {currentStep} of 4: {getStepTitle(currentStep)}
              </p>
            </div>
            <button
              onClick={onClose}
              className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors ${isDark ? 'text-gray-400 hover:text-gray-300 hover:bg-gray-700' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>

          {/* Progress Bar */}
          <div className="mt-6">
            <div className={`w-full rounded-full h-2 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
              <div
                className="bg-blue-600 rounded-full h-2 transition-all duration-300"
                style={{ width: `${(currentStep / 4) * 100}%` }}
              ></div>
            </div>
            <div className="flex justify-between mt-2 text-xs">
              {[1, 2, 3, 4].map(step => (
                <span
                  key={step}
                  className={`${currentStep >= step 
                    ? isDark ? 'text-blue-400' : 'text-blue-600' 
                    : isDark ? 'text-gray-500' : 'text-gray-400'
                  }`}
                >
                  {getStepTitle(step)}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Form Content */}
        <div className="p-6">
          {/* Step 1: Basic Information */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h4 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Company Information</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      Company Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className={`w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border border-gray-300 text-gray-900'
                      } ${errors.name ? 'border-red-500' : ''}`}
                      placeholder="Enter company name"
                    />
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      Business Type *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {tenantTypes.map(type => (
                        <button
                          key={type.value}
                          type="button"
                          onClick={() => handleInputChange('type', type.value)}
                          className={`p-3 rounded-lg border-2 text-left transition-colors ${
                            formData.type === type.value
                              ? 'border-blue-500 bg-blue-50'
                              : isDark 
                                ? 'border-gray-600 bg-gray-700 hover:border-gray-500'
                                : 'border-gray-200 bg-white hover:border-gray-300'
                          }`}
                        >
                          <i className={`${type.icon} text-lg mb-1 ${formData.type === type.value ? 'text-blue-600' : isDark ? 'text-gray-400' : 'text-gray-500'}`}></i>
                          <div className={`text-sm font-medium ${formData.type === type.value ? 'text-blue-900' : isDark ? 'text-white' : 'text-gray-900'}`}>
                            {type.label}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      Contact Person *
                    </label>
                    <input
                      type="text"
                      value={formData.contactPerson}
                      onChange={(e) => handleInputChange('contactPerson', e.target.value)}
                      className={`w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border border-gray-300 text-gray-900'
                      } ${errors.contactPerson ? 'border-red-500' : ''}`}
                      placeholder="Primary contact name"
                    />
                    {errors.contactPerson && <p className="text-red-500 text-xs mt-1">{errors.contactPerson}</p>}
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={formData.contactEmail}
                      onChange={(e) => handleInputChange('contactEmail', e.target.value)}
                      className={`w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border border-gray-300 text-gray-900'
                      } ${errors.contactEmail ? 'border-red-500' : ''}`}
                      placeholder="contact@company.com"
                    />
                    {errors.contactEmail && <p className="text-red-500 text-xs mt-1">{errors.contactEmail}</p>}
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={formData.contactPhone}
                      onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                      className={`w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border border-gray-300 text-gray-900'
                      } ${errors.contactPhone ? 'border-red-500' : ''}`}
                      placeholder="+234-XXX-XXX-XXXX"
                    />
                    {errors.contactPhone && <p className="text-red-500 text-xs mt-1">{errors.contactPhone}</p>}
                  </div>

                  <div className="md:col-span-2">
                    <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      Billing Address *
                    </label>
                    <textarea
                      value={formData.billingAddress}
                      onChange={(e) => handleInputChange('billingAddress', e.target.value)}
                      rows={3}
                      className={`w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border border-gray-300 text-gray-900'
                      } ${errors.billingAddress ? 'border-red-500' : ''}`}
                      placeholder="Complete billing address including city and state"
                    />
                    {errors.billingAddress && <p className="text-red-500 text-xs mt-1">{errors.billingAddress}</p>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Contract Details */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h4 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Contract Information</h4>
                
                <div className="space-y-6">
                  <div>
                    <label className={`block text-sm font-medium mb-3 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      Contract Type *
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {contractTypes.map(contract => (
                        <button
                          key={contract.value}
                          type="button"
                          onClick={() => handleInputChange('contractType', contract.value)}
                          className={`p-4 rounded-lg border-2 text-left transition-colors ${
                            formData.contractType === contract.value
                              ? 'border-blue-500 bg-blue-50'
                              : isDark 
                                ? 'border-gray-600 bg-gray-700 hover:border-gray-500'
                                : 'border-gray-200 bg-white hover:border-gray-300'
                          }`}
                        >
                          <div className={`font-medium mb-1 ${formData.contractType === contract.value ? 'text-blue-900' : isDark ? 'text-white' : 'text-gray-900'}`}>
                            {contract.label}
                          </div>
                          <div className={`text-sm ${formData.contractType === contract.value ? 'text-blue-700' : isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                            {contract.desc}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        Contract Start Date *
                      </label>
                      <input
                        type="date"
                        value={formData.contractStart}
                        onChange={(e) => handleInputChange('contractStart', e.target.value)}
                        className={`w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border border-gray-300 text-gray-900'
                        } ${errors.contractStart ? 'border-red-500' : ''}`}
                      />
                      {errors.contractStart && <p className="text-red-500 text-xs mt-1">{errors.contractStart}</p>}
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        Contract End Date *
                      </label>
                      <input
                        type="date"
                        value={formData.contractEnd}
                        onChange={(e) => handleInputChange('contractEnd', e.target.value)}
                        className={`w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border border-gray-300 text-gray-900'
                        } ${errors.contractEnd ? 'border-red-500' : ''}`}
                      />
                      {errors.contractEnd && <p className="text-red-500 text-xs mt-1">{errors.contractEnd}</p>}
                    </div>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      Billing Cycle
                    </label>
                    <select
                      value={formData.billingCycle}
                      onChange={(e) => handleInputChange('billingCycle', e.target.value)}
                      className={`w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8 ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border border-gray-300 text-gray-900'
                      }`}
                    >
                      <option value="monthly">Monthly Billing</option>
                      <option value="quarterly">Quarterly Billing</option>
                      <option value="annually">Annual Billing</option>
                      <option value="prepaid">Prepaid Credits</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Service Configuration */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <h4 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Service Configuration</h4>
                
                <div className="space-y-6">
                  <div>
                    <label className={`block text-sm font-medium mb-3 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      Service Regions * {formData.regions.length > 0 && (
                        <span className="text-blue-600 font-normal">({formData.regions.length} selected)</span>
                      )}
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {regions.map(region => (
                        <button
                          key={region}
                          type="button"
                          onClick={() => handleRegionToggle(region)}
                          className={`p-3 rounded-lg border transition-colors text-sm ${
                            formData.regions.includes(region)
                              ? 'border-blue-500 bg-blue-50 text-blue-900'
                              : isDark 
                                ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                                : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                          }`}
                        >
                          <i className={`ri-map-pin-line mr-2 ${formData.regions.includes(region) ? 'text-blue-600' : ''}`}></i>
                          {region}
                        </button>
                      ))}
                    </div>
                    {errors.regions && <p className="text-red-500 text-xs mt-1">{errors.regions}</p>}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        Estimated Sites Count *
                      </label>
                      <input
                        type="number"
                        value={formData.estimatedSites}
                        onChange={(e) => handleInputChange('estimatedSites', e.target.value)}
                        className={`w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border border-gray-300 text-gray-900'
                        } ${errors.estimatedSites ? 'border-red-500' : ''}`}
                        placeholder="Number of sites"
                        min="1"
                      />
                      {errors.estimatedSites && <p className="text-red-500 text-xs mt-1">{errors.estimatedSites}</p>}
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        Estimated Monthly Revenue (₦) *
                      </label>
                      <input
                        type="number"
                        value={formData.estimatedMonthlyRevenue}
                        onChange={(e) => handleInputChange('estimatedMonthlyRevenue', e.target.value)}
                        className={`w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          isDark 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border border-gray-300 text-gray-900'
                        } ${errors.estimatedMonthlyRevenue ? 'border-red-500' : ''}`}
                        placeholder="Monthly revenue estimate"
                        min="1"
                      />
                      {errors.estimatedMonthlyRevenue && <p className="text-red-500 text-xs mt-1">{errors.estimatedMonthlyRevenue}</p>}
                    </div>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      Additional Notes
                    </label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => handleInputChange('notes', e.target.value)}
                      rows={4}
                      className={`w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        isDark 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border border-gray-300 text-gray-900'
                      }`}
                      placeholder="Any special requirements, terms, or additional information..."
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Review & Submit */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div>
                <h4 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Review Tenant Information</h4>
                
                <div className="space-y-6">
                  {/* Company Overview */}
                  <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                    <h5 className={`font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Company Overview</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Company Name:</span>
                        <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{formData.name}</p>
                      </div>
                      <div>
                        <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Business Type:</span>
                        <span className={`inline-block ml-2 px-2 py-1 rounded-full text-xs font-medium border ${getTypeColor(formData.type)}`}>
                          {tenantTypes.find(t => t.value === formData.type)?.label}
                        </span>
                      </div>
                      <div>
                        <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Contact Person:</span>
                        <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{formData.contactPerson}</p>
                      </div>
                      <div>
                        <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Email:</span>
                        <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{formData.contactEmail}</p>
                      </div>
                      <div>
                        <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Phone:</span>
                        <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{formData.contactPhone}</p>
                      </div>
                    </div>
                    <div className="mt-4">
                      <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Billing Address:</span>
                      <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{formData.billingAddress}</p>
                    </div>
                  </div>

                  {/* Contract Details */}
                  <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                    <h5 className={`font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Contract Details</h5>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Contract Type:</span>
                        <p className={`font-medium capitalize ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {contractTypes.find(c => c.value === formData.contractType)?.label}
                        </p>
                      </div>
                      <div>
                        <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Start Date:</span>
                        <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{formData.contractStart}</p>
                      </div>
                      <div>
                        <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>End Date:</span>
                        <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{formData.contractEnd}</p>
                      </div>
                    </div>
                  </div>

                  {/* Service Configuration */}
                  <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                    <h5 className={`font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Service Configuration</h5>
                    <div className="space-y-4">
                      <div>
                        <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Service Regions ({formData.regions.length}):</span>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {formData.regions.map(region => (
                            <span key={region} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                              {region}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Estimated Sites:</span>
                          <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{Number(formData.estimatedSites).toLocaleString()}</p>
                        </div>
                        <div>
                          <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Est. Monthly Revenue:</span>
                          <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>₦{Number(formData.estimatedMonthlyRevenue).toLocaleString()}</p>
                        </div>
                      </div>
                      {formData.notes && (
                        <div>
                          <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Additional Notes:</span>
                          <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{formData.notes}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={`p-6 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex items-center justify-between">
            <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Step {currentStep} of 4
            </div>
            
            <div className="flex items-center space-x-3">
              {currentStep > 1 && (
                <button
                  onClick={handlePrevious}
                  className={`px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${
                    isDark 
                      ? 'border border-gray-600 text-gray-300 hover:bg-gray-700' 
                      : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <i className="ri-arrow-left-line mr-1"></i>
                  Previous
                </button>
              )}
              
              {currentStep < 4 ? (
                <button
                  onClick={handleNext}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                >
                  Next Step
                  <i className="ri-arrow-right-line ml-1"></i>
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <i className="ri-loader-2-line animate-spin"></i>
                      <span>Creating Tenant...</span>
                    </>
                  ) : (
                    <>
                      <i className="ri-add-line"></i>
                      <span>Create Tenant</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}