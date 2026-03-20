import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchInteractions, deleteInteraction, updateInteraction } from '../store/slices/interactionSlice';

const InteractionsListPage = () => {
  const dispatch = useDispatch();
  const { list, loading } = useSelector(state => state.interactions);
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    dispatch(fetchInteractions());
  }, [dispatch]);

  const filteredList = list.filter(i =>
    i.hcp_name.toLowerCase().includes(search.toLowerCase()) ||
    i.topics_discussed.toLowerCase().includes(search.toLowerCase())
  );

  const totalInteractions = list.length;
  const positiveCount = list.filter(i => i.sentiment === 'positive').length;
  const thisMonthCount = list.filter(i => new Date(i.date).getMonth() === new Date().getMonth()).length;

  const handleDelete = (id) => {
    if (window.confirm('Are you sure?')) {
      dispatch(deleteInteraction(id));
    }
  };

  const handleEdit = (interaction) => {
    setEditing(interaction.id);
    setEditData({ ...interaction });
  };

  const handleSaveEdit = () => {
    dispatch(updateInteraction({ id: editing, updates: editData }));
    setEditing(null);
  };

  const sentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'positive': return 'green';
      case 'negative': return 'red';
      default: return 'gray';
    }
  };

  return (
    <div className="interactions-page">
      <div className="stats">
        <div className="stat-card">
          <h3>{totalInteractions}</h3>
          <p>Total Interactions</p>
        </div>
        <div className="stat-card">
          <h3>{positiveCount}</h3>
          <p>Positive Sentiment</p>
        </div>
        <div className="stat-card">
          <h3>{thisMonthCount}</h3>
          <p>This Month</p>
        </div>
      </div>
      <div className="search-bar">
        <input
          type="text"
          placeholder="Search interactions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="interactions-list">
        {filteredList.map(interaction => (
          <div key={interaction.id} className="interaction-row">
            <div className="row-header" onClick={() => setExpanded(expanded === interaction.id ? null : interaction.id)}>
              <div className="avatar">{interaction.hcp_name.charAt(0)}</div>
              <div className="hcp-info">
                <strong>{interaction.hcp_name}</strong>
                <span className={`badge ${sentimentColor(interaction.sentiment)}`}>{interaction.sentiment}</span>
              </div>
              <div className="interaction-info">
                <p>{new Date(interaction.date).toLocaleDateString()} · {interaction.interaction_type}</p>
                <p>{interaction.topics_discussed.substring(0, 50)}...</p>
                <span className="ai-summary">{interaction.ai_summary}</span>
              </div>
              <div className="actions">
                <button onClick={() => handleEdit(interaction)}>Edit</button>
                <button onClick={() => handleDelete(interaction.id)}>Delete</button>
              </div>
            </div>
            {expanded === interaction.id && (
              <div className="expanded-content">
                <p><strong>Outcomes:</strong> {interaction.outcomes}</p>
                <p><strong>Follow-ups:</strong> {interaction.follow_up_actions}</p>
                <p><strong>Attendees:</strong> {interaction.attendees}</p>
                <div className="badges">
                  {interaction.materials_shared.map((m, i) => <span key={i} className="badge blue">{m}</span>)}
                  {interaction.samples_distributed.map((s, i) => <span key={i} className="badge green">{s}</span>)}
                </div>
                <div className="suggested-followups">
                  {interaction.ai_suggested_followups.map((f, i) => <span key={i} className="badge green">{f}</span>)}
                </div>
              </div>
            )}
            {editing === interaction.id && (
              <div className="edit-modal">
                <textarea
                  value={editData.topics_discussed}
                  onChange={(e) => setEditData({ ...editData, topics_discussed: e.target.value })}
                  placeholder="Topics"
                />
                <textarea
                  value={editData.outcomes}
                  onChange={(e) => setEditData({ ...editData, outcomes: e.target.value })}
                  placeholder="Outcomes"
                />
                <textarea
                  value={editData.follow_up_actions}
                  onChange={(e) => setEditData({ ...editData, follow_up_actions: e.target.value })}
                  placeholder="Follow-ups"
                />
                <select
                  value={editData.sentiment}
                  onChange={(e) => setEditData({ ...editData, sentiment: e.target.value })}
                >
                  <option value="positive">Positive</option>
                  <option value="neutral">Neutral</option>
                  <option value="negative">Negative</option>
                </select>
                <button onClick={handleSaveEdit}>Save</button>
                <button onClick={() => setEditing(null)}>Cancel</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default InteractionsListPage;