import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail, RefreshCw } from 'lucide-react';
import backendApi from '../../services/api/backendApi';
import { useUser } from '../../context/UserContext/UserContext';
import './Verification.css';

const Verification = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resending, setResending] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const { updateUser, setAuthState } = useUser();
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || '';
  const name = location.state?.name || '';

  const inputRefs = useRef([]);

  useEffect(() => {
    if (!email) {
      navigate('/signup');
    }
  }, [email, navigate]);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(prev => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleInputChange = (index, value) => {
    if (value.length > 1) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError('');

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpCode = otp.join('');

    if (otpCode.length !== 6) {
      setError('Please enter the complete 6-digit OTP');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Complete registration with OTP verification
      const response = await backendApi.completeRegistration(email, otpCode);

      if (response.success && response.token) {
        // Store user data and token
        const userData = {
          ...response.data,
          name: name,
          token: response.token
        };

        // Update user context with user data
        updateUser(userData);
        setAuthState(true);
        localStorage.setItem('shophub_token', response.token);
        localStorage.setItem('shophub_user', JSON.stringify(userData));

        setSuccess(true);
        setSuccessMessage('Email verified! Redirecting to complete your profile...');

        setTimeout(() => {
          navigate('/complete-profile', {
            state: {
              email,
              token: response.token
            }
          });
        }, 2000);
      }
    } catch (err) {
      setError(err.message || 'Invalid OTP. Please try again.');
      // Shake animation or visual feedback
      inputRefs.current.forEach(ref => {
        ref?.classList.add('error');
        setTimeout(() => ref?.classList.remove('error'), 500);
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;

    setResending(true);
    setError('');

    try {
      // Resend OTP for signup verification
      const response = await backendApi.post('/otp/resend', {
        email,
        purpose: 'signup_verification'
      });

      if (response.success) {
        setResendTimer(60);
        setError('');
      }
    } catch (err) {
      setError(err.message || 'Failed to resend OTP. Please try again.');
    } finally {
      setResending(false);
    }
  };

  if (success) {
    return (
      <div className="verification-page">
        <div className="verification-container">
          <div className="verification-icon">
            <Mail />
          </div>
          <h1 className="verification-title">Verified!</h1>
          <p className="verification-description">
            {successMessage}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="verification-page">
      <div className="verification-container">
        <div className="verification-icon">
          <Mail />
        </div>

        <h1 className="verification-title">Verify Your Email</h1>
        <p className="verification-description">
          We've sent a 6-digit verification code to<br />
          <span className="verification-email">{email}</span>
        </p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="otp-input-container">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={el => inputRefs.current[index] = el}
                type="text"
                maxLength={1}
                className="otp-input"
                value={digit}
                onChange={(e) => handleInputChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                disabled={loading}
                autoFocus={index === 0}
              />
            ))}
          </div>

          <button
            type="submit"
            className="verification-btn"
            disabled={loading || otp.join('').length !== 6}
          >
            {loading ? 'Verifying...' : 'Verify Email'}
          </button>
        </form>

        <div className="resend-section">
          <p className="resend-text">
            Didn't receive the code?{' '}
            <button
              className="resend-btn"
              onClick={handleResend}
              disabled={resendTimer > 0 || resending}
            >
              {resending ? (
                <>
                  <RefreshCw className="resend-icon" style={{ animation: 'spin 1s linear infinite' }} /> Sending...
                </>
              ) : resendTimer > 0 ? (
                <>Resend in <span className="timer">{resendTimer}s</span></>
              ) : (
                'Resend Code'
              )}
            </button>
          </p>
        </div>

        <a href="/signup" className="change-email-link">
          ← Change email address
        </a>
      </div>
    </div>
  );
};

export default Verification;
