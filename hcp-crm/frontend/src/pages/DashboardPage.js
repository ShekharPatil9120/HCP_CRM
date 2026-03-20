import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchInteractions } from '../store/slices/interactionSlice';
import { fetchHCPs } from '../store/slices/hcpSlice';

const DashboardPage = () => {
  const dispatch = useDispatch();
  const { list: interactions } = useSelector(state => state.interactions);
  const { list: hcps } = useSelector(state => state.hcps);

  useEffect(() => {
    dispatch(fetchInteractions());
    dispatch(fetchHCPs());
  }, [dispatch]);

  const totalInteractions = interactions.length;
  const hcpsManaged = hcps.length;
  const thisMonth = interactions.filter(i => new Date(i.date).getMonth() === new Date().getMonth()).length;

  const sentimentData = {
    positive: interactions.filter(i => i.sentiment === 'positive').length,
    neutral: interactions.filter(i => i.sentiment === 'neutral').length,
    negative: interactions.filter(i => i.sentiment === 'negative').length,
  };

  const recentInteractions = interactions.slice(0, 5);

  const tools = [
    { name: 'log_interaction', desc: 'Log new HCP interaction from natural language' },
    { name: 'edit_interaction', desc: 'Update existing interaction fields' },
    { name: 'get_hcp_history', desc: 'Retrieve HCP interaction history' },
    { name: 'suggest_follow_ups', desc: 'Generate follow-up action suggestions' },
    { name: 'analyze_sentiment', desc: 'Analyze text sentiment with confidence' },
  ];

  return (
    <div className="dashboard">
      <div className="kpi-cards">
        <div className="kpi-card">
          <h2>{totalInteractions}</h2>
          <p>Total Interactions</p>
        </div>
        <div className="kpi-card">
          <h2>{hcpsManaged}</h2>
          <p>HCPs Managed</p>
        </div>
        <div className="kpi-card">
          <h2>{thisMonth}</h2>
          <p>This Month</p>
        </div>
      </div>
      <div className="sentiment-chart">
        <h3>Sentiment Breakdown</h3>
        <div className="bars">
          <div className="bar positive" style={{ width: `${(sentimentData.positive / totalInteractions) * 100}%` }}>
            Positive: {sentimentData.positive}
          </div>
          <div className="bar neutral" style={{ width: `${(sentimentData.neutral / totalInteractions) * 100}%` }}>
            Neutral: {sentimentData.neutral}
          </div>
          <div className="bar negative" style={{ width: `${(sentimentData.negative / totalInteractions) * 100}%` }}>
            Negative: {sentimentData.negative}
          </div>
        </div>
      </div>
      <div className="recent-feed">
        <h3>Recent Interactions</h3>
        {recentInteractions.map(i => (
          <div key={i.id} className="feed-item">
            <p>{i.hcp_name} - {i.interaction_type} - {new Date(i.date).toLocaleDateString()}</p>
            <p>{i.ai_summary}</p>
          </div>
        ))}
      </div>
      <div className="tools-card">
        <h3>LangGraph Agent Tools</h3>
        {tools.map(tool => (
          <div key={tool.name} className="tool-item">
            <strong>{tool.name}</strong>: {tool.desc}
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardPage;