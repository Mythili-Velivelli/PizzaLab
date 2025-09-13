// pages/Register.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Register.css';

const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    if (!email || !password || !confirmPassword) {
      setError('All fields are required');
      return false;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return false;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const result = await register(email, password);
      
      if (result.success) {
        setSuccess('Registration successful! Please check your email for verification link.');
        // Clear form
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        // Redirect to login after 3 seconds
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    }
    
    setLoading(false);
  };

  const handleInputChange = (setter) => (e) => {
    setter(e.target.value);
    // Clear errors when user starts typing
    if (error) {
      setError('');
    }
  };

  return (
    <div className="register-container">
      <div className="register-form">
        <div className="register-header">
          <h2>Create Your Account</h2>
          <p>Join Pizza Express and start ordering delicious pizzas!</p>
        </div>

        {error && (
          <div className="error-message" role="alert">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}

        {success && (
          <div className="success-message" role="alert">
            <span className="success-icon">✅</span>
            {success}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="register-form-fields">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={handleInputChange(setEmail)}
              placeholder="Enter your email address"
              required
              disabled={loading}
              className={error && !email ? 'input-error' : ''}
              autoComplete="email"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={handleInputChange(setPassword)}
              placeholder="Create a password (min 6 characters)"
              required
              disabled={loading}
              className={error && password.length < 6 ? 'input-error' : ''}
              autoComplete="new-password"
            />
            <div className="password-requirements">
              <small className={password.length >= 6 ? 'requirement-met' : 'requirement-unmet'}>
                ✓ At least 6 characters
              </small>
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={handleInputChange(setConfirmPassword)}
              placeholder="Confirm your password"
              required
              disabled={loading}
              className={error && password !== confirmPassword ? 'input-error' : ''}
              autoComplete="new-password"
            />
            {confirmPassword && (
              <div className="password-match">
                <small className={password === confirmPassword ? 'requirement-met' : 'requirement-unmet'}>
                  {password === confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
                </small>
              </div>
            )}
          </div>
          
          <button 
            type="submit" 
            disabled={loading} 
            className={`register-btn ${loading ? 'loading' : ''}`}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Creating Account...
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>
        
        <div className="register-footer">
          <p>
            Already have an account? {' '}
            <Link to="/login" className="login-link">
              Sign in here
            </Link>
          </p>
          <p className="terms-text">
            By creating an account, you agree to our{' '}
            <a href="#" className="terms-link">Terms of Service</a> and{' '}
            <a href="#" className="terms-link">Privacy Policy</a>
          </p>
        </div>
      </div>

      <div className="register-illustration">
        <div className="pizza-animation">
          <div className="pizza">🍕</div>
          <div className="delivery-truck">🚚</div>
        </div>
        <h3>Fast & Delicious</h3>
        <p>Get your favorite pizzas delivered hot and fresh to your doorstep!</p>
      </div>
    </div>
  );
};

export default Register;