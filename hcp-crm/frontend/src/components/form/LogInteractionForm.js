import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createInteraction } from '../../store/slices/interactionSlice';
import { searchHCPs } from '../../store/slices/hcpSlice';

const LogInteractionForm = () => {
  const dispatch = useDispatch();
  const { searchResults } = useSelector(state => state.hcps);
  const [formData, setFormData] = useState({
    hcp_name: '',
    interaction_type: 'Meeting',
    date: '',
    time: '',
    attendees: '',
    topics_discussed: '',
    materials_shared: [],
    samples_distributed: [],
    sentiment: 'neutral',
    outcomes: '',
    follow_up_actions: '',
  });
  const [materialInput, setMaterialInput] = useState('');
  const [sampleInput, setSampleInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleHCPChange = (e) => {
    setFormData({ ...formData, hcp_name: e.target.value });
    if (e.target.value.length > 2) {
      dispatch(searchHCPs(e.target.value));
    }
  };

  const selectHCP = (hcp) => {
    setFormData({ ...formData, hcp_name: hcp.name });
  };

  const addMaterial = () => {
    if (materialInput) {
      setFormData({ ...formData, materials_shared: [...formData.materials_shared, materialInput] });
      setMaterialInput('');
    }
  };

  const removeMaterial = (index) => {
    setFormData({ ...formData, materials_shared: formData.materials_shared.filter((_, i) => i !== index) });
  };

  const addSample = () => {
    if (sampleInput) {
      setFormData({ ...formData, samples_distributed: [...formData.samples_distributed, sampleInput] });
      setSampleInput('');
    }
  };

  const removeSample = (index) => {
    setFormData({ ...formData, samples_distributed: formData.samples_distributed.filter((_, i) => i !== index) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const dateTime = new Date(`${formData.date}T${formData.time}`);
    const payload = {
      hcp_name: formData.hcp_name,
      interaction_type: formData.interaction_type,
      date: dateTime.toISOString(),
      attendees: formData.attendees,
      topics_discussed: formData.topics_discussed,
      materials_shared: formData.materials_shared,
      samples_distributed: formData.samples_distributed,
      sentiment: formData.sentiment,
      outcomes: formData.outcomes,
      follow_up_actions: formData.follow_up_actions,
      ai_summary: '',
      ai_suggested_followups: [],
      raw_chat_input: '',
    };
    try {
      await dispatch(createInteraction(payload));
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="log-form">
      <div className="form-group">
        <label>HCP Name</label>
        <input
          type="text"
          name="hcp_name"
          value={formData.hcp_name}
          onChange={handleHCPChange}
          required
        />
        {searchResults.length > 0 && (
          <div className="dropdown">
            {searchResults.map(hcp => (
              <div key={hcp.id} onClick={() => selectHCP(hcp)} className="dropdown-item">
                {hcp.name} - {hcp.specialty} - {hcp.hospital}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="form-group">
        <label>Interaction Type</label>
        <select name="interaction_type" value={formData.interaction_type} onChange={handleChange}>
          <option value="Meeting">Meeting</option>
          <option value="Call">Call</option>
          <option value="Email">Email</option>
          <option value="Conference">Conference</option>
          <option value="Virtual">Virtual</option>
        </select>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Date</label>
          <input type="date" name="date" value={formData.date} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Time</label>
          <input type="time" name="time" value={formData.time} onChange={handleChange} required />
        </div>
      </div>
      <div className="form-group">
        <label>Attendees</label>
        <input type="text" name="attendees" value={formData.attendees} onChange={handleChange} />
      </div>
      <div className="form-group">
        <label>Topics Discussed</label>
        <textarea name="topics_discussed" value={formData.topics_discussed} onChange={handleChange} />
      </div>
      <div className="form-group">
        <label>Materials Shared</label>
        <div className="input-with-add">
          <input type="text" value={materialInput} onChange={(e) => setMaterialInput(e.target.value)} />
          <button type="button" onClick={addMaterial}>Add</button>
        </div>
        <div className="badges">
          {formData.materials_shared.map((material, index) => (
            <span key={index} className="badge blue" onClick={() => removeMaterial(index)}>× {material}</span>
          ))}
        </div>
      </div>
      <div className="form-group">
        <label>Samples Distributed</label>
        <div className="input-with-add">
          <input type="text" value={sampleInput} onChange={(e) => setSampleInput(e.target.value)} />
          <button type="button" onClick={addSample}>Add</button>
        </div>
        <div className="badges">
          {formData.samples_distributed.map((sample, index) => (
            <span key={index} className="badge green" onClick={() => removeSample(index)}>× {sample}</span>
          ))}
        </div>
      </div>
      <div className="form-group">
        <label>Sentiment</label>
        <div className="sentiment-options">
          <label className={`sentiment-option ${formData.sentiment === 'positive' ? 'selected' : ''}`}>
            <input type="radio" name="sentiment" value="positive" onChange={handleChange} />
            😊 Positive
          </label>
          <label className={`sentiment-option ${formData.sentiment === 'neutral' ? 'selected' : ''}`}>
            <input type="radio" name="sentiment" value="neutral" onChange={handleChange} checked />
            😐 Neutral
          </label>
          <label className={`sentiment-option ${formData.sentiment === 'negative' ? 'selected' : ''}`}>
            <input type="radio" name="sentiment" value="negative" onChange={handleChange} />
            😟 Negative
          </label>
        </div>
      </div>
      <div className="form-group">
        <label>Outcomes</label>
        <textarea name="outcomes" value={formData.outcomes} onChange={handleChange} />
      </div>
      <div className="form-group">
        <label>Follow-up Actions</label>
        <textarea name="follow_up_actions" value={formData.follow_up_actions} onChange={handleChange} />
      </div>
      <button type="submit" disabled={loading} className={`submit-btn ${success ? 'success' : ''}`}>
        {loading ? 'Logging...' : success ? 'Logged Successfully!' : 'Log Interaction'}
      </button>
    </form>
  );
};

export default LogInteractionForm;