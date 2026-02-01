import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, Phone, Home, Building, Globe } from 'lucide-react';
import backendApi from '../../services/api/backendApi';
import { useUser } from '../../context/UserContext/UserContext';
import './CompleteProfile.css';

const CompleteProfile = () => {
  const [formData, setFormData] = useState({
    phone: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useUser();

  const email = location.state?.email || '';
  const token = location.state?.token || '';

  useEffect(() => {
    if (!email || !token) {
      navigate('/signup');
    }
  }, [email, token, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      const addressField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        address: {
          ...prev.address,
          [addressField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.phone) {
      setError('Phone number is required');
      return;
    }

    setLoading(true);

    try {
      const response = await backendApi.updateUserProfile(token, {
        phone: formData.phone,
        address: formData.address
      });

      if (response.success) {
        // Update local user data
        const savedUser = localStorage.getItem('shophub_user');
        if (savedUser) {
          const userData = JSON.parse(savedUser);
          userData.phone = formData.phone;
          userData.address = formData.address;
          localStorage.setItem('shophub_user', JSON.stringify(userData));
          
          // Update user context
          if (user) {
            user.phone = formData.phone;
            user.address = formData.address;
          }
        }

        navigate('/');
      }
    } catch (err) {
      setError(err.message || 'Failed to save profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="complete-profile-page">
      <div className="complete-profile-container">
        <div className="complete-profile-icon">
          <User />
        </div>

        <h1 className="complete-profile-title">Complete Your Profile</h1>
        <p className="complete-profile-description">
          Please provide your contact information to complete your account setup.
        </p>

        {error && <div className="error-message">{error}</div>}

        <form className="complete-profile-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Phone Number *</label>
            <div style={{ position: 'relative' }}>
              <Phone style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#999'
              }} />
              <input
                type="tel"
                name="phone"
                className="form-input"
                placeholder="+1 234 567 8900"
                value={formData.phone}
                onChange={handleChange}
                style={{ paddingLeft: '48px' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Street Address</label>
            <div style={{ position: 'relative' }}>
              <Home style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#999'
              }} />
              <input
                type="text"
                name="address.street"
                className="form-input"
                placeholder="123 Main Street"
                value={formData.address.street}
                onChange={handleChange}
                style={{ paddingLeft: '48px' }}
              />
            </div>
          </div>

          <div className="address-grid">
            <div className="form-group">
              <label className="form-label">City</label>
              <div style={{ position: 'relative' }}>
                <Building style={{
                  position: 'absolute',
                  left: '16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#999'
                }} />
                <input
                  type="text"
                  name="address.city"
                  className="form-input"
                  placeholder="New York"
                  value={formData.address.city}
                  onChange={handleChange}
                  style={{ paddingLeft: '48px' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">State/Province</label>
              <input
                type="text"
                name="address.state"
                className="form-input"
                placeholder="NY"
                value={formData.address.state}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="address-grid">
            <div className="form-group">
              <label className="form-label">ZIP/Postal Code</label>
              <input
                type="text"
                name="address.zipCode"
                className="form-input"
                placeholder="10001"
                value={formData.address.zipCode}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Country</label>
              <div style={{ position: 'relative' }}>
                <Globe style={{
                  position: 'absolute',
                  left: '16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#999'
                }} />
                <input
                  type="text"
                  name="address.country"
                  className="form-input"
                  placeholder="USA"
                  value={formData.address.country}
                  onChange={handleChange}
                  style={{ paddingLeft: '48px' }}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="complete-profile-btn"
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Complete Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CompleteProfile;
