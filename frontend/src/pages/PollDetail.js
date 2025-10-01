import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWeb3 } from '../contexts/Web3Context';
import { useDemoWallet } from '../contexts/DemoWalletContext';
import { useNotifications } from '../contexts/NotificationContext';
import CategoryBadge from '../components/CategoryBadge';
import { toast } from 'react-toastify';
import { Clock, Users, User, CheckCircle, XCircle, BarChart3, Share2, Copy, Twitter, Facebook } from 'lucide-react';

const PollDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { account, getPoll, vote, hasUserVoted, endPoll, formatAddress } = useWeb3();
  const { isDemoMode, demoPolls, voteDemoPoll, getDemoPoll } = useDemoWallet();
  const { notifyVoteCast, notifyMilestone, notifyPollEnded } = useNotifications();
  
  const [poll, setPoll] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [userHasVoted, setUserHasVoted] = useState(false);
  const [ending, setEnding] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);

  useEffect(() => {
    loadPoll();
  }, [id, account, isDemoMode, demoPolls]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showShareMenu && !event.target.closest('.share-menu-container')) {
        setShowShareMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showShareMenu]);

  const loadPoll = async () => {
    try {
      setLoading(true);
      
      if (!account && !isDemoMode) {
        toast.error('Please connect your wallet or use demo mode');
        navigate('/');
        return;
      }

      if (isDemoMode) {
        const pollData = getDemoPoll(id);
        if (!pollData) {
          toast.error('Poll not found');
          navigate('/');
          return;
        }
        
        setPoll(pollData);
        setUserHasVoted(pollData.hasVoted || false);
      } else {
        const pollData = await getPoll(id);
        const hasVoted = await hasUserVoted(id, account);
        
        setPoll({
          id: pollData.id.toString(),
          title: pollData.title,
          description: pollData.description,
          options: pollData.options,
          votes: pollData.votes.map(v => v.toString()),
          creator: pollData.creator,
          startTime: new Date(pollData.startTime.toNumber() * 1000),
          endTime: new Date(pollData.endTime.toNumber() * 1000),
          isActive: pollData.isActive,
          totalVotes: pollData.totalVotes.toString()
        });
        
        setUserHasVoted(hasVoted);
      }
    } catch (error) {
      console.error('Error loading poll:', error);
      toast.error('Failed to load poll');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async () => {
    if (selectedOption === null) {
      toast.error('Please select an option');
      return;
    }

    setVoting(true);
    try {
      if (isDemoMode) {
        await voteDemoPoll(id, selectedOption);
      } else {
        await vote(id, selectedOption);
      }
      toast.success('Vote cast successfully!');
      notifyVoteCast(poll.title, poll.options[selectedOption]);
      await loadPoll(); // Reload poll data
      
      // Check for milestone notifications
      const newTotalVotes = parseInt(poll.totalVotes) + 1;
      const milestones = [10, 25, 50, 100, 250, 500, 1000];
      if (milestones.includes(newTotalVotes)) {
        notifyMilestone(poll.title, newTotalVotes);
      }
    } catch (error) {
      console.error('Error voting:', error);
      if (error.message.includes('user rejected')) {
        toast.error('Transaction was rejected');
      } else if (error.message.includes('already voted')) {
        toast.error('You have already voted on this poll');
      } else {
        toast.error('Failed to cast vote. Please try again.');
      }
    } finally {
      setVoting(false);
    }
  };

  const handleEndPoll = async () => {
    setEnding(true);
    try {
      await endPoll(id);
      toast.success('Poll ended successfully!');
      notifyPollEnded(poll.title);
      await loadPoll();
    } catch (error) {
      console.error('Error ending poll:', error);
      if (error.message.includes('user rejected')) {
        toast.error('Transaction was rejected');
      } else {
        toast.error('Failed to end poll. Please try again.');
      }
    } finally {
      setEnding(false);
    }
  };

  const formatTimeRemaining = (endTime) => {
    const now = new Date();
    const timeLeft = endTime - now;
    
    if (timeLeft <= 0) return 'Ended';
    
    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const getOptionPercentage = (votes, totalVotes) => {
    if (totalVotes === '0') return 0;
    return ((parseInt(votes) / parseInt(totalVotes)) * 100).toFixed(1);
  };

  const handleCopyLink = () => {
    const pollUrl = `${window.location.origin}/poll/${id}`;
    navigator.clipboard.writeText(pollUrl).then(() => {
      toast.success('Poll link copied to clipboard!');
      setShowShareMenu(false);
    }).catch(() => {
      toast.error('Failed to copy link');
    });
  };

  const handleShareTwitter = () => {
    const pollUrl = `${window.location.origin}/poll/${id}`;
    const text = `Check out this poll: "${poll?.title}" - Vote now on VoteChain!`;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(pollUrl)}`;
    window.open(twitterUrl, '_blank');
    setShowShareMenu(false);
  };

  const handleShareFacebook = () => {
    const pollUrl = `${window.location.origin}/poll/${id}`;
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pollUrl)}`;
    window.open(facebookUrl, '_blank');
    setShowShareMenu(false);
  };

  const isCreator = poll && account && poll.creator.toLowerCase() === account.toLowerCase();
  const isPollActive = poll && poll.isActive && new Date() <= poll.endTime;
  const canVote = isPollActive && !userHasVoted;
  const timeRemaining = poll ? formatTimeRemaining(poll.endTime) : '';

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <div className="loading" style={{ width: '40px', height: '40px', margin: '0 auto 1rem' }}></div>
        <p>Loading poll...</p>
      </div>
    );
  }

  if (!poll) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <div className="card">
          <h2>Poll Not Found</h2>
          <p>The poll you're looking for doesn't exist or has been removed.</p>
          <button onClick={() => navigate('/')} className="btn btn-primary">
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <button 
          onClick={() => navigate('/')} 
          className="btn btn-secondary mb-3"
          style={{ marginBottom: '1rem' }}
        >
          ← Back to Polls
        </button>

        <div className="card">
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div style={{ flex: 1, marginRight: '1rem' }}>
                <h1 style={{ margin: 0, marginBottom: '0.5rem' }}>{poll.title}</h1>
                <CategoryBadge categoryId={poll.category} size="sm" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {isCreator && (
                  <button
                    onClick={() => navigate(`/poll/${poll.id}/analytics`)}
                    style={{
                      background: '#10b981',
                      color: 'white',
                      border: 'none',
                      padding: '0.5rem',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      fontSize: '0.9rem'
                    }}
                  >
                    <BarChart3 size={16} />
                    Analytics
                  </button>
                )}
                <div className="share-menu-container" style={{ position: 'relative' }}>
                  <button
                    onClick={() => setShowShareMenu(!showShareMenu)}
                    style={{
                      background: '#007bff',
                      color: 'white',
                      border: 'none',
                      padding: '0.5rem',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      fontSize: '0.9rem'
                    }}
                  >
                    <Share2 size={16} />
                    Share
                  </button>
                  
                  {showShareMenu && (
                    <div style={{
                      position: 'absolute',
                      top: '100%',
                      right: 0,
                      background: 'white',
                      border: '1px solid #ddd',
                      borderRadius: '6px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                      zIndex: 1000,
                      minWidth: '150px',
                      marginTop: '0.25rem'
                    }}>
                      <button
                        onClick={handleCopyLink}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: 'none',
                          background: 'transparent',
                          textAlign: 'left',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          fontSize: '0.9rem'
                        }}
                      >
                        <Copy size={14} />
                        Copy Link
                      </button>
                      <button
                        onClick={handleShareTwitter}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: 'none',
                          background: 'transparent',
                          textAlign: 'left',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          fontSize: '0.9rem'
                        }}
                      >
                        <Twitter size={14} />
                        Share on Twitter
                      </button>
                      <button
                        onClick={handleShareFacebook}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: 'none',
                          background: 'transparent',
                          textAlign: 'left',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          fontSize: '0.9rem'
                        }}
                      >
                        <Facebook size={14} />
                        Share on Facebook
                      </button>
                    </div>
                  )}
                </div>
                <span className={`badge ${isPollActive ? 'badge-success' : 'badge-danger'}`}>
                  {isPollActive ? 'Active' : 'Ended'}
                </span>
              </div>
            </div>
            
            <p style={{ color: '#666', fontSize: '1.1rem', marginBottom: '1.5rem' }}>
              {poll.description}
            </p>

            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <User size={16} />
                <span>Creator: {formatAddress(poll.creator)}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Users size={16} />
                <span>{poll.totalVotes} total votes</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Clock size={16} />
                <span>{timeRemaining === 'Ended' ? 'Poll ended' : `${timeRemaining} remaining`}</span>
              </div>
            </div>

            {userHasVoted && (
              <div style={{ 
                background: '#d4edda', 
                color: '#155724', 
                padding: '0.75rem', 
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '1rem'
              }}>
                <CheckCircle size={16} />
                You have already voted on this poll
              </div>
            )}
          </div>

          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BarChart3 size={20} />
              Poll Options
            </h3>
            
            <div style={{ display: 'grid', gap: '1rem' }}>
              {poll.options.map((option, index) => {
                const votes = poll.votes[index];
                const percentage = getOptionPercentage(votes, poll.totalVotes);
                const isSelected = selectedOption === index;
                
                return (
                  <div
                    key={index}
                    onClick={() => canVote && setSelectedOption(index)}
                    style={{
                      border: `2px solid ${isSelected ? '#667eea' : '#e9ecef'}`,
                      borderRadius: '8px',
                      padding: '1rem',
                      cursor: canVote ? 'pointer' : 'default',
                      background: isSelected ? '#f8f9ff' : 'white',
                      transition: 'all 0.2s ease',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                  >
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      height: '100%',
                      width: `${percentage}%`,
                      background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
                      transition: 'width 0.3s ease'
                    }} />
                    
                    <div style={{ position: 'relative', zIndex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: '600', fontSize: '1.1rem' }}>{option}</span>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontWeight: '600' }}>{votes} votes</div>
                          <div style={{ fontSize: '0.9rem', color: '#666' }}>{percentage}%</div>
                        </div>
                      </div>
                      
                      {canVote && (
                        <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#667eea' }}>
                          {isSelected ? 'Selected' : 'Click to select'}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            {canVote && (
              <button
                onClick={handleVote}
                disabled={voting || selectedOption === null}
                className="btn btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                {voting ? (
                  <>
                    <div className="loading"></div>
                    Casting Vote...
                  </>
                ) : (
                  <>
                    <CheckCircle size={16} />
                    Cast Vote
                  </>
                )}
              </button>
            )}
            
            {isCreator && isPollActive && (
              <button
                onClick={handleEndPoll}
                disabled={ending}
                className="btn btn-danger"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                {ending ? (
                  <>
                    <div className="loading"></div>
                    Ending Poll...
                  </>
                ) : (
                  <>
                    <XCircle size={16} />
                    End Poll
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PollDetail;