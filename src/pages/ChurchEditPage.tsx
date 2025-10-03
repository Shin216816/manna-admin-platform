import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { 
  useGetChurchDetailsQuery, 
  useUpdateChurchProfileMutation 
} from '../store/services/api';
import { 
  BuildingOfficeIcon, 
  ArrowLeftIcon,
  CheckIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import Button from '../components/design-system/Button';
import Input from '../components/design-system/Input';
import Card from '../components/design-system/Card';

interface ChurchFormData {
  name: string;
  website: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
}

const ChurchEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const churchId = id ? parseInt(id, 10) : 0;
  
  const { token, isAuthenticated } = useSelector((state: RootState) => state.auth);
  
  const { data: churchResponse, isLoading, error } = useGetChurchDetailsQuery(
    { id: churchId },
    { skip: !churchId || churchId <= 0 }
  );

  const [updateChurchProfile, { isLoading: isUpdating }] = useUpdateChurchProfileMutation();

  const [formData, setFormData] = useState<ChurchFormData>({
    name: '',
    website: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    zip_code: '',
    country: 'US'
  });

  const [errors, setErrors] = useState<Partial<ChurchFormData>>({});
  const [isDirty, setIsDirty] = useState(false);

  // Initialize form data when church data is loaded
  useEffect(() => {
    if (churchResponse?.data?.church) {
      const church = churchResponse.data.church;
      setFormData({
        name: church.name || '',
        website: church.website || '',
        phone: church.phone || '',
        email: church.email || '',
        address: church.address || '',
        city: church.city || '',
        state: church.state || '',
        zip_code: church.zip_code || '',
        country: church.country || 'US'
      });
    }
  }, [churchResponse]);

  const handleInputChange = (field: keyof ChurchFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setIsDirty(true);
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<ChurchFormData> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Church name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (formData.website && !/^https?:\/\/.+/.test(formData.website)) {
      newErrors.website = 'Please enter a valid URL (include http:// or https://)';
    }

    if (formData.phone && !/^\(\d{3}\) \d{3}-\d{4}$/.test(formData.phone)) {
      newErrors.phone = 'Please enter phone number in format (123) 456-7890';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      await updateChurchProfile({
        id: churchId,
        data: formData
      }).unwrap();

      // Navigate back to church details
      navigate(`/churches/${churchId}`);
    } catch (error) {
      console.error('Failed to update church profile:', error);
    }
  };

  const handleCancel = () => {
    if (isDirty) {
      if (window.confirm('You have unsaved changes. Are you sure you want to leave?')) {
        navigate(`/churches/${churchId}`);
      }
    } else {
      navigate(`/churches/${churchId}`);
    }
  };

  if (!isAuthenticated || !token) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-500 dark:text-red-400">Please log in to edit church details.</div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500 dark:text-gray-400">Loading church details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-500 dark:text-red-400">Error loading church details.</div>
      </div>
    );
  }

  if (!churchResponse?.data?.church) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500 dark:text-gray-400">Church not found.</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            onClick={() => navigate(`/churches/${churchId}`)}
            className="flex items-center space-x-2"
          >
            <ArrowLeftIcon className="h-5 w-5" />
            <span>Back to Church Details</span>
          </Button>
          <div className="flex items-center space-x-3">
            <BuildingOfficeIcon className="h-8 w-8 text-gray-400 dark:text-gray-500" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Edit Church</h1>
              <p className="text-gray-600 dark:text-gray-400">{churchResponse.data.church.name}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Form */}
      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div>
            <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Basic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Input
                  label="Church Name *"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  error={errors.name}
                  placeholder="Enter church name"
                />
              </div>
              <div>
                <Input
                  label="Email *"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  error={errors.email}
                  placeholder="Enter email address"
                />
              </div>
              <div>
                <Input
                  label="Phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  error={errors.phone}
                  placeholder="(123) 456-7890"
                />
              </div>
              <div>
                <Input
                  label="Website"
                  value={formData.website}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  error={errors.website}
                  placeholder="https://example.com"
                />
              </div>
            </div>
          </div>


          {/* Address Information */}
          <div>
            <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Address Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <Input
                  label="Address"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="Enter street address"
                />
              </div>
              <div>
                <Input
                  label="City"
                  value={formData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  placeholder="Enter city"
                />
              </div>
              <div>
                <Input
                  label="State"
                  value={formData.state}
                  onChange={(e) => handleInputChange('state', e.target.value)}
                  placeholder="Enter state"
                />
              </div>
              <div>
                <Input
                  label="ZIP Code"
                  value={formData.zip_code}
                  onChange={(e) => handleInputChange('zip_code', e.target.value)}
                  placeholder="Enter ZIP code"
                />
              </div>
              <div>
                <Input
                  label="Country"
                  value={formData.country}
                  onChange={(e) => handleInputChange('country', e.target.value)}
                  placeholder="Enter country"
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200 dark:border-gray-700">
            <Button
              type="button"
              variant="ghost"
              onClick={handleCancel}
              disabled={isUpdating}
            >
              <XMarkIcon className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={isUpdating || !isDirty}
            >
              {isUpdating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <CheckIcon className="h-4 w-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default ChurchEditPage;
