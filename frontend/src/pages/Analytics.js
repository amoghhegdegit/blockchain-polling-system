import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../contexts/Web3Context';
import { toast } from 'react-toastify';
import { BarChart3, TrendingUp, Users, Clock, Vote, Eye } from 'lucide-react';

const Analytics = () => {
  const { account, getUserVotingHistory, getUserPolls, getActivePolls, POLL_CATEGORIES } = useWeb3();
  const [votingHistory, setVotingHistory] = useState([]);
  const [userPolls, setUserPolls] = useState([]);
  const [allPolls, setAllPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState({
    totalVotes: 0,
    totalPollsCreated: 0,
    mostActiveCategory: '',
    averageParticipation: 0,
    recentActivity: []
  });

  useEffect(() => {
    if (account) {
      loadAnalyticsData();
    }
  }, [account]);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      
      // Load voting history
      const history = await getUserVotingHistory(account);
      setVotingHistory(history);

      // Load user's polls
      const polls = await getUserPolls(account);
      setUserPolls(polls);

      // Load all active polls for comparison
      const activePolls = await getActivePolls();
      setAllPolls(activePolls);

      // Calculate analytics
      calculateAnalytics(history, polls, activePolls);
      
    } catch (error) {
      console.error('Error loading analytics:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const calculateAnalytics = (history, polls, activePolls) => {
    // Calculate category distribution
    const categoryCount = {};
    history.forEach(vote => {
      const category = POLL_CATEGORIES[vote.category] || 'Unknown';
      categoryCount[category] = (categoryCount[category] || 0) + 1;
    });

    const mostActiveCategory = Object.keys(categoryCount).reduce((a, b) => 
      categoryCount[a] > categoryCount[b] ? a : b, 'None'
    );

    // Calculate average participation for user's polls
    const totalVotesOnUserPolls = polls.reduce((sum, poll) => sum + parseInt(poll.totalVotes), 0);
    const averageParticipation = polls.length > 0 ? Math.round(totalVotesOnUserPolls / polls.length) : 0;

    // Recent activity (last 5 votes)
    const recentActivity = history.slice(-5).reverse();

    setAnalytics({
      totalVotes: history.length,
      totalPollsCreated: polls.length,
      mostActiveCategory,
      averageParticipation,
      recentActivity
    });
  };

  const formatTimeAgo = (timestamp) => {
    const now = Date.now();
    const diff = now - parseInt(timestamp) * 1000;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));

    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    return 'Just now';
  };

  if (!account) {
    return (
      <div className="container">
        <div className="text-center" style={{ padding: '2rem' }}>
          <h2>Analytics Dashboard</h2>
          <p>Please connect your wallet to view your voting analytics.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container">
        <div className="text-center" style={{ padding: '2rem' }}>
          <h2>Loading Analytics...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BarChart3 size={32} />
          Analytics Dashboard
        </h1>
        <p style={{ color: '#666' }}>Your voting activity and poll performance insights</p>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-4" style={{ marginBottom: '2rem' }}>
        <div className="card text-center">
          <div style={{ fontSize: '2rem', color: '#007bff', marginBottom: '0.5rem' }}>
            <Vote size={32} style={{ margin: '0 auto' }} />
          </div>
          <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.5rem' }}>{analytics.totalVotes}</h3>
          <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>Total Votes Cast</p>
        </div>

        <div className="card text-center">
          <div style={{ fontSize: '2rem', color: '#28a745', marginBottom: '0.5rem' }}>
            <BarChart3 size={32} style={{ margin: '0 auto' }} />
          </div>
          <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.5rem' }}>{analytics.totalPollsCreated}</h3>
          <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>Polls Created</p>
        </div>

        <div className="card text-center">
          <div style={{ fontSize: '2rem', color: '#ffc107', marginBottom: '0.5rem' }}>
            <TrendingUp size={32} style={{ margin: '0 auto' }} />
          </div>
          <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.5rem' }}>{analytics.averageParticipation}</h3>
          <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>Avg. Votes per Poll</p>
        </div>

        <div className="card text-center">
          <div style={{ fontSize: '2rem', color: '#6f42c1', marginBottom: '0.5rem' }}>
            <Users size={32} style={{ margin: '0 auto' }} />
          </div>
          <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.2rem' }}>{analytics.mostActiveCategory}</h3>
          <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>Most Active Category</p>
        </div>
      </div>

      <div className="grid grid-2">
        {/* Recent Activity */}
        <div className="card">
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={20} />
            Recent Voting Activity
          </h3>
          {analytics.recentActivity.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {analytics.recentActivity.map((activity, index) => (
                <div key={index} style={{
                  padding: '0.75rem',
                  background: '#f8f9fa',
                  borderRadius: '8px',
                  borderLeft: '3px solid #007bff'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <p style={{ margin: '0 0 0.25rem 0', fontWeight: '500' }}>
                        Voted on: {activity.pollTitle || `Poll #${activity.pollId}`}
                      </p>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#666' }}>
                        Choice: {activity.optionText || `Option ${activity.optionIndex}`}
                      </p>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: '#666' }}>
                      {formatTimeAgo(activity.timestamp)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>
              No recent voting activity
            </p>
          )}
        </div>

        {/* Poll Performance */}
        <div className="card">
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Eye size={20} />
            Your Poll Performance
          </h3>
          {userPolls.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {userPolls.slice(0, 5).map((poll) => (
                <div key={poll.id} style={{
                  padding: '0.75rem',
                  background: '#f8f9fa',
                  borderRadius: '8px',
                  borderLeft: '3px solid #28a745'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: '0 0 0.25rem 0', fontWeight: '500' }}>
                        {poll.title}
                      </p>
                      <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem', color: '#666' }}>
                        <span>{poll.totalVotes} votes</span>
                        <span>{POLL_CATEGORIES[poll.category]}</span>
                      </div>
                    </div>
                    <span style={{
                      padding: '2px 8px',
                      background: poll.totalVotes > analytics.averageParticipation ? '#d4edda' : '#f8d7da',
                      color: poll.totalVotes > analytics.averageParticipation ? '#155724' : '#721c24',
                      borderRadius: '12px',
                      fontSize: '0.75rem'
                    }}>
                      {poll.totalVotes > analytics.averageParticipation ? 'Above Avg' : 'Below Avg'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>
              You haven't created any polls yet
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;