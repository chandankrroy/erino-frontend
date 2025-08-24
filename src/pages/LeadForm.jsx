import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { leadsAPI } from '../services/api';

const LeadForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    company: '',
    city: '',
    state: '',
    source: '',
    status: 'new',
    score: '',
    lead_value: '',
    last_activity_at: '',
    is_qualified: false,
  });
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch lead data if editing
  useEffect(() => {
    if (isEditing) {
      fetchLead();
    }
  }, [id]);

  const fetchLead = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await leadsAPI.getById(id);
      const lead = response.data.lead;
      
      setFormData({
        first_name: lead.first_name || '',
        last_name: lead.last_name || '',
        email: lead.email || '',
        phone: lead.phone || '',
        company: lead.company || '',
        city: lead.city || '',
        state: lead.state || '',
        source: lead.source || '',
        status: lead.status || 'new',
        score: lead.score ?? '',
        lead_value: lead.lead_value ?? '',
        last_activity_at: lead.last_activity_at ? lead.last_activity_at.substring(0, 16) : '',
        is_qualified: !!lead.is_qualified,
      });
    } catch (err) {
      setError('Failed to fetch lead. Please try again.');
      console.error('Fetch lead error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError(''); // Clear error when user types
    setSuccess(''); // Clear success message
  };

  const validateForm = () => {
    if (!formData.first_name.trim()) {
      setError('First name is required');
      return false;
    }
    
    if (!formData.last_name.trim()) {
      setError('Last name is required');
      return false;
    }
    
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }
    
    if (formData.lead_value && isNaN(parseFloat(formData.lead_value))) {
      setError('Lead value must be a valid number');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const leadData = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        email: formData.email || undefined,
        phone: formData.phone || undefined,
        company: formData.company || undefined,
        city: formData.city || undefined,
        state: formData.state || undefined,
        source: formData.source || undefined,
        status: formData.status || 'new',
        score: formData.score === '' ? undefined : parseInt(formData.score),
        lead_value: formData.lead_value === '' ? undefined : parseFloat(formData.lead_value),
        last_activity_at: formData.last_activity_at || undefined,
        is_qualified: !!formData.is_qualified,
      };

      if (isEditing) {
        await leadsAPI.update(id, leadData);
        setSuccess('Lead updated successfully!');
      } else {
        await leadsAPI.create(leadData);
        setSuccess('Lead created successfully!');
      }
      
      // Redirect after a short delay to show success message
      setTimeout(() => {
        navigate('/leads');
      }, 1500);
      
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save lead. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/leads');
  };

  if (loading) {
    return <div className="loading">Loading lead...</div>;
  }

  return (
    <div className="container">
      <div className="form-container">
        <div className="card">
          <div className="card-header">
            <h1 className="card-title">
              {isEditing ? 'Edit Lead' : 'Create New Lead'}
            </h1>
          </div>
          
          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}
          
          {success && (
            <div className="alert alert-success">
              {success}
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="first_name" className="form-label">
                  First Name *
                </label>
                <input
                  type="text"
                  id="first_name"
                  name="first_name"
                  className="form-input"
                  value={formData.first_name}
                  onChange={handleChange}
                  required
                  disabled={saving}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="last_name" className="form-label">
                  Last Name *
                </label>
                <input
                  type="text"
                  id="last_name"
                  name="last_name"
                  className="form-input"
                  value={formData.last_name}
                  onChange={handleChange}
                  required
                  disabled={saving}
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="form-input"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={saving}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="phone" className="form-label">
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  className="form-input"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={saving}
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="company" className="form-label">
                  Company
                </label>
                <input
                  type="text"
                  id="company"
                  name="company"
                  className="form-input"
                  value={formData.company}
                  onChange={handleChange}
                  disabled={saving}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="city" className="form-label">
                  City
                </label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  className="form-input"
                  value={formData.city}
                  onChange={handleChange}
                  disabled={saving}
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="state" className="form-label">
                  State
                </label>
                <input
                  type="text"
                  id="state"
                  name="state"
                  className="form-input"
                  value={formData.state}
                  onChange={handleChange}
                  disabled={saving}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="status" className="form-label">
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  className="form-select"
                  value={formData.status}
                  onChange={handleChange}
                  disabled={saving}
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="qualified">Qualified</option>
                  <option value="won">Won</option>
                  <option value="lost">Lost</option>
                </select>
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="source" className="form-label">
                  Source
                </label>
                <select
                  id="source"
                  name="source"
                  className="form-select"
                  value={formData.source}
                  onChange={handleChange}
                  disabled={saving}
                >
                  <option value="">Select source</option>
                  <option value="website">Website</option>
                  <option value="facebook_ads">Facebook Ads</option>
                  <option value="google_ads">Google Ads</option>
                  <option value="referral">Referral</option>
                  <option value="events">Events</option>
                  <option value="other">Other</option>
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="lead_value" className="form-label">
                  Lead Value ($)
                </label>
                <input
                  type="number"
                  id="lead_value"
                  name="lead_value"
                  className="form-input"
                  value={formData.lead_value}
                  onChange={handleChange}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  disabled={saving}
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="score" className="form-label">
                  Score (0-100)
                </label>
                <input
                  type="number"
                  id="score"
                  name="score"
                  className="form-input"
                  value={formData.score}
                  onChange={handleChange}
                  min="0"
                  max="100"
                  disabled={saving}
                />
              </div>

              <div className="form-group">
                <label htmlFor="last_activity_at" className="form-label">
                  Last Activity
                </label>
                <input
                  type="datetime-local"
                  id="last_activity_at"
                  name="last_activity_at"
                  className="form-input"
                  value={formData.last_activity_at}
                  onChange={handleChange}
                  disabled={saving}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                Qualified
              </label>
              <div className="d-flex align-items-center gap-2">
                <input
                  type="checkbox"
                  id="is_qualified"
                  name="is_qualified"
                  checked={formData.is_qualified}
                  onChange={(e) => setFormData(prev => ({ ...prev, is_qualified: e.target.checked }))}
                  disabled={saving}
                />
                <label htmlFor="is_qualified">Is qualified</label>
              </div>
            </div>
            
            <div className="btn-group">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>
              
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving 
                  ? (isEditing ? 'Updating...' : 'Creating...') 
                  : (isEditing ? 'Update Lead' : 'Create Lead')
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LeadForm;
