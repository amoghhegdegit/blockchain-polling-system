import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../contexts/Web3Context';
import { useDemoWallet } from '../contexts/DemoWalletContext';
import { useNotifications } from '../contexts/NotificationContext';
import CategorySelector from '../components/CategorySelector';
import TemplateSelector from '../components/TemplateSelector';
import { toast } from 'react-toastify';
import { Plus, Minus, Calendar, FileText, Layout, Zap } from 'lucide-react';

const CreatePoll = () => {
  const { account, createPoll, POLL_CATEGORIES } = useWeb3();
  const { isDemoMode, createDemoPoll } = useDemoWallet();
  const { notifyPollCreated } = useNotifications();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    options: ['', ''],
    duration: 24, // hours
    category: 'general', // General category
    tags: '',
    isPrivate: false
  });
  const [isCreating, setIsCreating] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const applyTemplate = (template) => {
    setFormData(prev => ({
      ...prev,
      title: template.template.title,
      description: template.template.description,
      options: [...template.template.options],
      category: template.template.category,
      tags: template.template.tags.join(', '),
      duration: template.template.duration * 24 // Convert days to hours
    }));
    setShowTemplates(false);
    toast.success(`Applied "${template.name}" template`);
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData(prev => ({
      ...prev,
      options: newOptions
    }));
  };

  const addOption = () => {
    if (formData.options.length < 10) {
      setFormData(prev => ({
        ...prev,
        options: [...prev.options, '']
      }));
    }
  };

  const removeOption = (index) => {
    if (formData.options.length > 2) {
      const newOptions = formData.options.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        options: newOptions
      }));
    }
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      toast.error('Please enter a poll title');
      return false;
    }
    
    if (!formData.description.trim()) {
      toast.error('Please enter a poll description');
      return false;
    }
    
    const validOptions = formData.options.filter(option => option.trim());
    if (validOptions.length < 2) {
      toast.error('Please provide at least 2 valid options');
      return false;
    }
    
    if (formData.duration <= 0) {
      toast.error('Please enter a valid duration');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!account && !isDemoMode) {
      toast.error('Please connect your wallet or use demo mode first');
      return;
    }
    
    if (!validateForm()) return;
    
    setIsCreating(true);
    
    try {
      const validOptions = formData.options.filter(option => option.trim());
      const durationInSeconds = formData.duration * 60 * 60; // Convert hours to seconds
      const tagsArray = formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag);
      
      let tx;
      if (isDemoMode) {
        tx = await createDemoPoll(
          formData.title.trim(),
          formData.description.trim(),
          validOptions,
          durationInSeconds,
          formData.category,
          tagsArray
        );
      } else {
        tx = await createPoll(
          formData.title.trim(),
          formData.description.trim(),
          validOptions,
          durationInSeconds,
          parseInt(formData.category),
          tagsArray,
          formData.isPrivate
        );
      }
      
      toast.success('Poll created successfully!');
      notifyPollCreated(formData.title.trim());
      navigate('/');
    } catch (error) {
      console.error('Error creating poll:', error);
      if (error.message.includes('user rejected')) {
        toast.error('Transaction was rejected');
      } else {
        toast.error('Failed to create poll. Please try again.');
      }
    } finally {
      setIsCreating(false);
    }
  };

  if (!account) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <div className="card" style={{ maxWidth: '500px', margin: '0 auto' }}>
          <h1 style={{ marginBottom: '1rem' }}>Create a Poll</h1>
          <p style={{ marginBottom: '2rem', color: '#666' }}>
            Please connect your wallet to create a new poll.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h1 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={28} />
              Create New Poll
            </h1>
            <button
              type="button"
              onClick={() => setShowTemplates(!showTemplates)}
              style={{
                background: '#6f42c1',
                color: 'white',
                border: 'none',
                padding: '0.75rem 1rem',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.9rem'
              }}
            >
              <Layout size={16} />
              {showTemplates ? 'Hide Templates' : 'Use Template'}
            </button>
          </div>
          
          {showTemplates && (
            <TemplateSelector onSelectTemplate={applyTemplate} />
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Poll Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Enter a clear and concise poll title"
                maxLength={100}
                required
              />
              <small style={{ color: '#666' }}>
                {formData.title.length}/100 characters
              </small>
            </div>

            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className="form-textarea"
                placeholder="Provide more details about what you're asking..."
                maxLength={500}
                required
              />
              <small style={{ color: '#666' }}>
                {formData.description.length}/500 characters
              </small>
            </div>

            <div className="form-group">
              <label className="form-label">Category *</label>
              <CategorySelector
                selectedCategory={formData.category}
                onCategoryChange={(categoryId) => setFormData(prev => ({ ...prev, category: categoryId }))}
                placeholder="Select a category for your poll"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Poll Options *</label>
              {formData.options.map((option, index) => (
                <div key={index} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    className="form-input"
                    placeholder={`Option ${index + 1}`}
                    maxLength={50}
                    style={{ flex: 1 }}
                  />
                  {formData.options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(index)}
                      className="btn btn-danger"
                      style={{ padding: '0.5rem' }}
                    >
                      <Minus size={16} />
                    </button>
                  )}
                </div>
              ))}
              
              {formData.options.length < 10 && (
                <button
                  type="button"
                  onClick={addOption}
                  className="btn btn-secondary"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}
                >
                  <Plus size={16} />
                  Add Option
                </button>
              )}
              
              <small style={{ color: '#666' }}>
                You can add up to 10 options. At least 2 options are required.
              </small>
            </div>

            <div className="form-group">
              <label className="form-label">
                <Calendar size={16} style={{ marginRight: '0.5rem' }} />
                Poll Duration (hours) *
              </label>
              <input
                type="number"
                name="duration"
                value={formData.duration}
                onChange={handleInputChange}
                className="form-input"
                min="1"
                max="8760" // 1 year
                required
              />
              <small style={{ color: '#666' }}>
                How long should this poll remain active? (1 hour to 1 year)
              </small>
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="form-input"
              >
                {Object.entries(POLL_CATEGORIES).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              <small style={{ color: '#666' }}>
                Choose the most relevant category for your poll
              </small>
            </div>

            <div className="form-group">
              <label className="form-label">Tags</label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleInputChange}
                className="form-input"
                placeholder="e.g., programming, web-dev, javascript"
                maxLength={200}
              />
              <small style={{ color: '#666' }}>
                Add comma-separated tags to help people find your poll (optional)
              </small>
            </div>

            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  name="isPrivate"
                  checked={formData.isPrivate}
                  onChange={(e) => setFormData(prev => ({ ...prev, isPrivate: e.target.checked }))}
                />
                <span className="form-label" style={{ margin: 0 }}>Private Poll</span>
              </label>
              <small style={{ color: '#666' }}>
                Private polls are only visible to invited participants
              </small>
            </div>

            <div style={{ 
              background: '#f8f9fa', 
              padding: '1rem', 
              borderRadius: '8px', 
              marginBottom: '2rem',
              border: '1px solid #e9ecef'
            }}>
              <h4 style={{ marginBottom: '0.5rem', color: '#333' }}>Poll Preview</h4>
              <div style={{ marginBottom: '0.5rem' }}>
                <strong>Title:</strong> {formData.title || 'Your poll title will appear here'}
              </div>
              <div style={{ marginBottom: '0.5rem' }}>
                <strong>Description:</strong> {formData.description || 'Your poll description will appear here'}
              </div>
              <div style={{ marginBottom: '0.5rem' }}>
                <strong>Options:</strong>
                <ul style={{ marginLeft: '1rem', marginTop: '0.25rem' }}>
                  {formData.options.map((option, index) => (
                    <li key={index}>{option || `Option ${index + 1}`}</li>
                  ))}
                </ul>
              </div>
              <div>
                <strong>Duration:</strong> {formData.duration} hours
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isCreating}
                className="btn btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                {isCreating ? (
                  <>
                    <div className="loading"></div>
                    Creating Poll...
                  </>
                ) : (
                  <>
                    <Plus size={16} />
                    Create Poll
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreatePoll;