import React, { useState, useEffect } from 'react';
import { BarChart3, PieChart, TrendingUp, Users, Clock, Calendar, Download, Eye } from 'lucide-react';

const PollAnalytics = ({ poll, votes = [] }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [timeRange, setTimeRange] = useState('all');

  // Calculate analytics data
  const totalVotes = votes.length;
  const uniqueVoters = new Set(votes.map(vote => vote.voter)).size;
  
  // Vote distribution by option
  const voteDistribution = poll.options.map((option, index) => ({
    option: option,
    votes: votes.filter(vote => vote.optionIndex === index).length,
    percentage: totalVotes > 0 ? ((votes.filter(vote => vote.optionIndex === index).length / totalVotes) * 100).toFixed(1) : 0
  }));

  // Votes over time (simulated data for demo)
  const votesOverTime = generateVotesOverTime(votes);

  // Voter demographics (simulated for demo)
  const voterDemographics = {
    byCategory: [
      { category: 'New Voters', count: Math.floor(uniqueVoters * 0.3), color: '#3b82f6' },
      { category: 'Regular Voters', count: Math.floor(uniqueVoters * 0.5), color: '#10b981' },
      { category: 'Power Voters', count: Math.floor(uniqueVoters * 0.2), color: '#f59e0b' }
    ],
    engagement: {
      averageTimeToVote: '2.3 minutes',
      returnVoters: Math.floor(uniqueVoters * 0.35),
      shareRate: '12%'
    }
  };

  function generateVotesOverTime(votes) {
    const now = new Date();
    const timePoints = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dayVotes = Math.floor(Math.random() * (totalVotes / 7)) + 1;
      timePoints.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        votes: dayVotes,
        cumulative: timePoints.reduce((sum, point) => sum + point.votes, 0) + dayVotes
      });
    }
    
    return timePoints;
  }

  const TabButton = ({ id, label, icon: Icon, isActive, onClick }) => (
    <button
      onClick={() => onClick(id)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.75rem 1rem',
        border: 'none',
        borderRadius: '8px',
        background: isActive ? '#007bff' : 'transparent',
        color: isActive ? 'white' : '#666',
        cursor: 'pointer',
        fontSize: '0.9rem',
        fontWeight: '500',
        transition: 'all 0.2s ease'
      }}
    >
      <Icon size={16} />
      {label}
    </button>
  );

  const StatCard = ({ title, value, subtitle, icon: Icon, color = '#007bff' }) => (
    <div style={{
      background: 'white',
      border: '1px solid #e5e7eb',
      borderRadius: '12px',
      padding: '1.5rem',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
        <h3 style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280', fontWeight: '500' }}>{title}</h3>
        <Icon size={20} style={{ color }} />
      </div>
      <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827', marginBottom: '0.25rem' }}>
        {value}
      </div>
      {subtitle && (
        <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>{subtitle}</div>
      )}
    </div>
  );

  const BarChart = ({ data, title }) => (
    <div style={{
      background: 'white',
      border: '1px solid #e5e7eb',
      borderRadius: '12px',
      padding: '1.5rem',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
    }}>
      <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.125rem', fontWeight: '600' }}>{title}</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {data.map((item, index) => (
          <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ minWidth: '120px', fontSize: '0.875rem', color: '#374151' }}>
              {item.option.length > 15 ? `${item.option.substring(0, 15)}...` : item.option}
            </div>
            <div style={{ flex: 1, position: 'relative' }}>
              <div style={{
                width: '100%',
                height: '24px',
                background: '#f3f4f6',
                borderRadius: '12px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${item.percentage}%`,
                  height: '100%',
                  background: `hsl(${index * 60}, 70%, 50%)`,
                  borderRadius: '12px',
                  transition: 'width 0.5s ease'
                }} />
              </div>
            </div>
            <div style={{ minWidth: '60px', textAlign: 'right', fontSize: '0.875rem', fontWeight: '600' }}>
              {item.votes} ({item.percentage}%)
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const LineChart = ({ data, title }) => (
    <div style={{
      background: 'white',
      border: '1px solid #e5e7eb',
      borderRadius: '12px',
      padding: '1.5rem',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
    }}>
      <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.125rem', fontWeight: '600' }}>{title}</h3>
      <div style={{ height: '200px', display: 'flex', alignItems: 'end', gap: '0.5rem', padding: '1rem 0' }}>
        {data.map((point, index) => (
          <div key={index} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{
              width: '100%',
              height: `${(point.votes / Math.max(...data.map(d => d.votes))) * 150}px`,
              background: '#007bff',
              borderRadius: '4px 4px 0 0',
              marginBottom: '0.5rem',
              transition: 'height 0.5s ease'
            }} />
            <div style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center' }}>
              {point.date}
            </div>
            <div style={{ fontSize: '0.75rem', fontWeight: '600', color: '#374151' }}>
              {point.votes}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const PieChartComponent = ({ data, title }) => (
    <div style={{
      background: 'white',
      border: '1px solid #e5e7eb',
      borderRadius: '12px',
      padding: '1.5rem',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
    }}>
      <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.125rem', fontWeight: '600' }}>{title}</h3>
      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
        <div style={{ position: 'relative', width: '120px', height: '120px' }}>
          {/* Simplified pie chart representation */}
          <div style={{
            width: '120px',
            height: '120px',
            borderRadius: '50%',
            background: `conic-gradient(${data.map((item, index) => 
              `${item.color} ${index === 0 ? 0 : data.slice(0, index).reduce((sum, d) => sum + d.count, 0) / data.reduce((sum, d) => sum + d.count, 0) * 360}deg ${data.slice(0, index + 1).reduce((sum, d) => sum + d.count, 0) / data.reduce((sum, d) => sum + d.count, 0) * 360}deg`
            ).join(', ')})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.875rem',
              fontWeight: '600'
            }}>
              {data.reduce((sum, d) => sum + d.count, 0)}
            </div>
          </div>
        </div>
        <div style={{ flex: 1 }}>
          {data.map((item, index) => (
            <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <div style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                background: item.color
              }} />
              <span style={{ fontSize: '0.875rem', color: '#374151' }}>{item.category}</span>
              <span style={{ fontSize: '0.875rem', fontWeight: '600', marginLeft: 'auto' }}>{item.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ padding: '2rem', background: '#f9fafb', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827', marginBottom: '0.5rem' }}>
            Poll Analytics
          </h1>
          <p style={{ color: '#6b7280', fontSize: '1rem' }}>
            Detailed insights and statistics for "{poll.title}"
          </p>
        </div>

        {/* Navigation Tabs */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          marginBottom: '2rem',
          background: 'white',
          padding: '0.5rem',
          borderRadius: '12px',
          border: '1px solid #e5e7eb'
        }}>
          <TabButton
            id="overview"
            label="Overview"
            icon={BarChart3}
            isActive={activeTab === 'overview'}
            onClick={setActiveTab}
          />
          <TabButton
            id="trends"
            label="Trends"
            icon={TrendingUp}
            isActive={activeTab === 'trends'}
            onClick={setActiveTab}
          />
          <TabButton
            id="demographics"
            label="Demographics"
            icon={Users}
            isActive={activeTab === 'demographics'}
            onClick={setActiveTab}
          />
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gap: '2rem' }}>
            {/* Key Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
              <StatCard
                title="Total Votes"
                value={totalVotes}
                subtitle="All time"
                icon={Users}
                color="#007bff"
              />
              <StatCard
                title="Unique Voters"
                value={uniqueVoters}
                subtitle={`${((uniqueVoters / totalVotes) * 100 || 0).toFixed(1)}% participation rate`}
                icon={Eye}
                color="#10b981"
              />
              <StatCard
                title="Poll Age"
                value={`${Math.floor((new Date() - new Date(poll.createdAt)) / (1000 * 60 * 60 * 24))}d`}
                subtitle="Days active"
                icon={Clock}
                color="#f59e0b"
              />
              <StatCard
                title="Engagement"
                value="High"
                subtitle={`${voterDemographics.engagement.shareRate} share rate`}
                icon={TrendingUp}
                color="#8b5cf6"
              />
            </div>

            {/* Vote Distribution */}
            <BarChart data={voteDistribution} title="Vote Distribution by Option" />
          </div>
        )}

        {/* Trends Tab */}
        {activeTab === 'trends' && (
          <div style={{ display: 'grid', gap: '2rem' }}>
            <LineChart data={votesOverTime} title="Votes Over Time" />
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              <div style={{
                background: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '1.5rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.125rem', fontWeight: '600' }}>Peak Voting Hours</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {['2:00 PM - 3:00 PM', '7:00 PM - 8:00 PM', '11:00 AM - 12:00 PM'].map((time, index) => (
                    <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.875rem', color: '#374151' }}>{time}</span>
                      <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#007bff' }}>
                        {Math.floor(Math.random() * 20) + 10} votes
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{
                background: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '1.5rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.125rem', fontWeight: '600' }}>Voting Velocity</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.875rem', color: '#374151' }}>Average per hour</span>
                    <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#10b981' }}>
                      {(totalVotes / 24).toFixed(1)} votes
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.875rem', color: '#374151' }}>Peak hour</span>
                    <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#f59e0b' }}>
                      {Math.floor(totalVotes * 0.3)} votes
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.875rem', color: '#374151' }}>Trend</span>
                    <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#007bff' }}>
                      ↗ Increasing
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Demographics Tab */}
        {activeTab === 'demographics' && (
          <div style={{ display: 'grid', gap: '2rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              <PieChartComponent data={voterDemographics.byCategory} title="Voter Categories" />
              
              <div style={{
                background: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '1.5rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.125rem', fontWeight: '600' }}>Engagement Metrics</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                      Average Time to Vote
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827' }}>
                      {voterDemographics.engagement.averageTimeToVote}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                      Return Voters
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827' }}>
                      {voterDemographics.engagement.returnVoters}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                      Share Rate
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827' }}>
                      {voterDemographics.engagement.shareRate}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Demographics */}
            <div style={{
              background: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '12px',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.125rem', fontWeight: '600' }}>Voting Patterns</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#007bff', marginBottom: '0.5rem' }}>
                    {Math.floor(Math.random() * 30) + 10}%
                  </div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Mobile Voters</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981', marginBottom: '0.5rem' }}>
                    {Math.floor(Math.random() * 40) + 50}%
                  </div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Desktop Voters</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b', marginBottom: '0.5rem' }}>
                    {Math.floor(Math.random() * 20) + 20}%
                  </div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Tablet Voters</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Export Button */}
        <div style={{ marginTop: '2rem', textAlign: 'center' }}>
          <button style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: '#007bff',
            color: 'white',
            border: 'none',
            padding: '0.75rem 1.5rem',
            borderRadius: '8px',
            fontSize: '0.9rem',
            fontWeight: '500',
            cursor: 'pointer',
            transition: 'background-color 0.2s ease'
          }}>
            <Download size={16} />
            Export Analytics Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default PollAnalytics;