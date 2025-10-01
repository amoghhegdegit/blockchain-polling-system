import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../contexts/Web3Context';
import { useDemoWallet } from '../contexts/DemoWalletContext';
import { Link } from 'react-router-dom';
import { User, Vote, BarChart3, Calendar, Trophy, TrendingUp, Clock, Target, Award, Activity } from 'lucide-react';
import CategoryBadge from '../components/CategoryBadge';
import { getCategoryById, getAllCategories } from '../config/pollCategories';
import { toast } from 'react-toastify';

const Profile = () => {
  const { account, getUserVotingHistory, getUserPolls } = useWeb3();
  const { demoAccount, getDemoVotingHistory, getDemoUserPolls } = useDemoWallet();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState({
    votingHistory: [],
    createdPolls: [],
    stats: {
      totalVotes: 0,
      totalPollsCreated: 0,
      totalVotesReceived: 0,
      joinDate: null,
      favoriteCategory: null,
      streak: 0,
      rank: 'Newcomer'
    }
  });

  const currentAccount = account || demoAccount?.address;

  useEffect(() => {
    if (currentAccount) {
      loadProfileData();
    }
  }, [currentAccount]);

  const loadProfileData = async () => {
    try {
      setLoading(true);
      
      let votingHistory = [];
      let createdPolls = [];

      // Load data from demo wallet or Web3
      if (demoAccount) {
        votingHistory = await getDemoVotingHistory();
        createdPolls = await getDemoUserPolls();
      } else if (account) {
        votingHistory = await getUserVotingHistory(account);
        createdPolls = await getUserPolls(account);
      }

      // Calculate statistics
      const stats = calculateUserStats(votingHistory, createdPolls);
      
      setProfileData({
        votingHistory,
        createdPolls,
        stats
      });

    } catch (error) {
      console.error('Error loading profile data:', error);
      toast.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const calculateUserStats = (votingHistory, createdPolls) => {
    const totalVotes = votingHistory.length;
    const totalPollsCreated = createdPolls.length;
    const totalVotesReceived = createdPolls.reduce((sum, poll) => sum + parseInt(poll.totalVotes || 0), 0);
    
    // Calculate favorite category
    const categoryCount = {};
    votingHistory.forEach(vote => {
      const category = vote.category || 'general';
      categoryCount[category] = (categoryCount[category] || 0) + 1;
    });
    
    const favoriteCategory = Object.keys(categoryCount).length > 0 
      ? Object.keys(categoryCount).reduce((a, b) => categoryCount[a] > categoryCount[b] ? a : b)
      : 'general';

    // Calculate voting streak (simplified)
    const streak = Math.min(totalVotes, 7); // Max 7 day streak for demo

    // Determine rank based on activity
    let rank = 'Newcomer';
    if (totalVotes >= 50 && totalPollsCreated >= 10) rank = 'Expert';
    else if (totalVotes >= 20 && totalPollsCreated >= 5) rank = 'Advanced';
    else if (totalVotes >= 10 || totalPollsCreated >= 2) rank = 'Active';

    // Simulate join date
    const joinDate = new Date();
    joinDate.setDate(joinDate.getDate() - Math.max(totalVotes * 2, 30));

    return {
      totalVotes,
      totalPollsCreated,
      totalVotesReceived,
      joinDate,
      favoriteCategory,
      streak,
      rank
    };
  };

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTimeAgo = (timestamp) => {
    const now = Date.now();
    const diff = now - (typeof timestamp === 'string' ? parseInt(timestamp) * 1000 : timestamp);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));

    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    return 'Just now';
  };

  const getRankColor = (rank) => {
    switch (rank) {
      case 'Expert': return '#8b5cf6';
      case 'Advanced': return '#10b981';
      case 'Active': return '#3b82f6';
      default: return '#6b7280';
    }
  };

  const getRankIcon = (rank) => {
    switch (rank) {
      case 'Expert': return Trophy;
      case 'Advanced': return Award;
      case 'Active': return Target;
      default: return User;
    }
  };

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

  if (!currentAccount) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '3rem',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}>
          <User size={64} style={{ color: '#6b7280', margin: '0 auto 1.5rem' }} />
          <h2 style={{ marginBottom: '1rem', color: '#111827' }}>Profile Access Required</h2>
          <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
            Please connect your wallet or use demo mode to view your profile.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '50vh',
        flexDirection: 'column',
        gap: '1rem'
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '4px solid #f3f4f6',
          borderTop: '4px solid #007bff',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        <p style={{ color: '#6b7280', fontSize: '1rem' }}>Loading profile...</p>
      </div>
    );
  }

  const RankIcon = getRankIcon(profileData.stats.rank);

  return (
    <div style={{ padding: '2rem', background: '#f9fafb', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Profile Header */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '2rem',
          marginBottom: '2rem',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '2rem',
              fontWeight: 'bold'
            }}>
              {currentAccount.slice(2, 4).toUpperCase()}
            </div>
            <div style={{ flex: 1 }}>
              <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2rem', fontWeight: 'bold' }}>
                {formatAddress(currentAccount)}
              </h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  background: getRankColor(profileData.stats.rank),
                  color: 'white',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '20px',
                  fontSize: '0.875rem',
                  fontWeight: '500'
                }}>
                  <RankIcon size={14} />
                  {profileData.stats.rank}
                </div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  Member since {formatDate(profileData.stats.joinDate)}
                </div>
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                Favorite category: <CategoryBadge categoryId={profileData.stats.favoriteCategory} size="xs" />
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '1rem' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#007bff' }}>
                {profileData.stats.totalVotes}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Votes Cast</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#10b981' }}>
                {profileData.stats.totalPollsCreated}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Polls Created</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f59e0b' }}>
                {profileData.stats.totalVotesReceived}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Votes Received</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#8b5cf6' }}>
                {profileData.stats.streak}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Day Streak</div>
            </div>
          </div>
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
            id="voting-history"
            label="Voting History"
            icon={Vote}
            isActive={activeTab === 'voting-history'}
            onClick={setActiveTab}
          />
          <TabButton
            id="my-polls"
            label="My Polls"
            icon={Activity}
            isActive={activeTab === 'my-polls'}
            onClick={setActiveTab}
          />
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gap: '2rem' }}>
            {/* Detailed Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
              <StatCard
                title="Total Votes Cast"
                value={profileData.stats.totalVotes}
                subtitle="Across all polls"
                icon={Vote}
                color="#007bff"
              />
              <StatCard
                title="Polls Created"
                value={profileData.stats.totalPollsCreated}
                subtitle="Total polls authored"
                icon={BarChart3}
                color="#10b981"
              />
              <StatCard
                title="Votes Received"
                value={profileData.stats.totalVotesReceived}
                subtitle="On your polls"
                icon={TrendingUp}
                color="#f59e0b"
              />
              <StatCard
                title="Current Streak"
                value={`${profileData.stats.streak} days`}
                subtitle="Consecutive voting days"
                icon={Clock}
                color="#8b5cf6"
              />
            </div>

            {/* Activity Summary */}
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.125rem', fontWeight: '600' }}>
                Recent Activity
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {profileData.votingHistory.slice(0, 5).map((vote, index) => (
                  <div key={index} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '0.75rem',
                    background: '#f9fafb',
                    borderRadius: '8px'
                  }}>
                    <Vote size={16} style={{ color: '#007bff' }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827' }}>
                        Voted on "{vote.pollTitle || 'Poll'}"
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                        {formatTimeAgo(vote.timestamp)}
                      </div>
                    </div>
                    <CategoryBadge categoryId={vote.category || 'general'} size="xs" />
                  </div>
                ))}
                {profileData.votingHistory.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
                    No voting activity yet. Start by voting on some polls!
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'voting-history' && (
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '1.5rem',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
          }}>
            <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.125rem', fontWeight: '600' }}>
              Complete Voting History
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {profileData.votingHistory.map((vote, index) => (
                <div key={index} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  transition: 'all 0.2s ease'
                }}>
                  <Vote size={18} style={{ color: '#007bff' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: '500', color: '#111827', marginBottom: '0.25rem' }}>
                      {vote.pollTitle || 'Poll'}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                      Voted: {vote.selectedOption || 'Option'} • {formatTimeAgo(vote.timestamp)}
                    </div>
                  </div>
                  <CategoryBadge categoryId={vote.category || 'general'} size="sm" />
                  <Link
                    to={`/poll/${vote.pollId}`}
                    style={{
                      padding: '0.5rem 1rem',
                      background: '#f3f4f6',
                      color: '#374151',
                      textDecoration: 'none',
                      borderRadius: '6px',
                      fontSize: '0.875rem',
                      transition: 'background-color 0.2s ease'
                    }}
                  >
                    View Poll
                  </Link>
                </div>
              ))}
              {profileData.votingHistory.length === 0 && (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
                  <Vote size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                  <h4 style={{ marginBottom: '0.5rem' }}>No votes yet</h4>
                  <p>Start participating by voting on polls!</p>
                  <Link
                    to="/"
                    style={{
                      display: 'inline-block',
                      marginTop: '1rem',
                      padding: '0.75rem 1.5rem',
                      background: '#007bff',
                      color: 'white',
                      textDecoration: 'none',
                      borderRadius: '8px'
                    }}
                  >
                    Browse Polls
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'my-polls' && (
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '1.5rem',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: '600' }}>
                My Created Polls
              </h3>
              <Link
                to="/create"
                style={{
                  padding: '0.5rem 1rem',
                  background: '#007bff',
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '6px',
                  fontSize: '0.875rem'
                }}
              >
                Create New Poll
              </Link>
            </div>
            <div style={{ display: 'grid', gap: '1rem' }}>
              {profileData.createdPolls.map((poll, index) => (
                <div key={index} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}>
                  <BarChart3 size={18} style={{ color: '#10b981' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: '500', color: '#111827', marginBottom: '0.25rem' }}>
                      {poll.title}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                      {poll.totalVotes || 0} votes • Created {formatTimeAgo(poll.createdAt)}
                    </div>
                  </div>
                  <CategoryBadge categoryId={poll.category || 'general'} size="sm" />
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Link
                      to={`/poll/${poll.id}`}
                      style={{
                        padding: '0.5rem 1rem',
                        background: '#f3f4f6',
                        color: '#374151',
                        textDecoration: 'none',
                        borderRadius: '6px',
                        fontSize: '0.875rem'
                      }}
                    >
                      View
                    </Link>
                    <Link
                      to={`/poll/${poll.id}/analytics`}
                      style={{
                        padding: '0.5rem 1rem',
                        background: '#10b981',
                        color: 'white',
                        textDecoration: 'none',
                        borderRadius: '6px',
                        fontSize: '0.875rem'
                      }}
                    >
                      Analytics
                    </Link>
                  </div>
                </div>
              ))}
              {profileData.createdPolls.length === 0 && (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
                  <BarChart3 size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                  <h4 style={{ marginBottom: '0.5rem' }}>No polls created yet</h4>
                  <p>Create your first poll to get started!</p>
                  <Link
                    to="/create"
                    style={{
                      display: 'inline-block',
                      marginTop: '1rem',
                      padding: '0.75rem 1.5rem',
                      background: '#007bff',
                      color: 'white',
                      textDecoration: 'none',
                      borderRadius: '8px'
                    }}
                  >
                    Create Poll
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;