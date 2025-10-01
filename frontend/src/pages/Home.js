import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useWeb3 } from '../contexts/Web3Context';
import { useDemoWallet } from '../contexts/DemoWalletContext';
import { toast } from 'react-toastify';
import { Clock, Users, TrendingUp, Plus } from 'lucide-react';
import SearchAndFilter from '../components/SearchAndFilter';
import CategoryFilter from '../components/CategoryFilter';
import CategoryBadge from '../components/CategoryBadge';

const Home = () => {
  const { 
    account, 
    getActivePolls, 
    getPoll, 
    getPollsByCategory, 
    getPollsByTag, 
    POLL_CATEGORIES 
  } = useWeb3();
  const { isDemoMode, demoPolls } = useDemoWallet();
  const [polls, setPolls] = useState([]);
  const [filteredPolls, setFilteredPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedTag, setSelectedTag] = useState('');

  useEffect(() => {
    loadActivePolls();
  }, [account, isDemoMode, demoPolls]);

  const loadActivePolls = async () => {
    try {
      setLoading(true);
      
      // Handle demo mode
      if (isDemoMode) {
        setPolls(demoPolls);
        setFilteredPolls(demoPolls);
        setLoading(false);
        return;
      }
      
      if (!account) {
        setPolls([]);
        return;
      }

      const activePollIds = await getActivePolls();
      const pollsData = await Promise.all(
        activePollIds.map(async (id) => {
          const poll = await getPoll(id.toString());
          return {
            id: poll.id.toString(),
            title: poll.title,
            description: poll.description,
            options: poll.options,
            votes: poll.votes.map(v => v.toString()),
            creator: poll.creator,
            startTime: new Date(poll.startTime.toNumber() * 1000),
            endTime: new Date(poll.endTime.toNumber() * 1000),
            isActive: poll.isActive,
            totalVotes: poll.totalVotes.toString(),
            category: poll.category ? poll.category.toString() : '0',
            tags: poll.tags || [],
            isPrivate: poll.isPrivate || false
          };
        })
      );

      setPolls(pollsData);
      setFilteredPolls(pollsData);
    } catch (error) {
      console.error('Error loading polls:', error);
      toast.error('Failed to load polls');
    } finally {
      setLoading(false);
    }
  };

  // Filter polls based on search term, category, and tag
  useEffect(() => {
    let filtered = [...polls];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(poll => 
        poll.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        poll.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply category filter
    if (selectedCategory) {
      filtered = filtered.filter(poll => poll.category === selectedCategory);
    }

    // Apply tag filter
    if (selectedTag) {
      filtered = filtered.filter(poll => 
        poll.tags.some(tag => tag.toLowerCase().includes(selectedTag.toLowerCase()))
      );
    }

    setFilteredPolls(filtered);
  }, [polls, searchTerm, selectedCategory, selectedTag]);

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleCategoryFilter = async (category) => {
    setSelectedCategory(category);
    
    if (category !== 'all') {
      try {
        setLoading(true);
        const categoryPollIds = await getPollsByCategory(parseInt(category));
        const categoryPolls = await Promise.all(
          categoryPollIds.map(async (id) => {
            const poll = await getPoll(id.toString());
            return {
              id: poll.id.toString(),
              title: poll.title,
              description: poll.description,
              options: poll.options,
              votes: poll.votes.map(v => v.toString()),
              creator: poll.creator,
              startTime: new Date(poll.startTime.toNumber() * 1000),
              endTime: new Date(poll.endTime.toNumber() * 1000),
              isActive: poll.isActive,
              totalVotes: poll.totalVotes.toString(),
              category: poll.category ? poll.category.toString() : '0',
              tags: poll.tags || [],
              isPrivate: poll.isPrivate || false
            };
          })
        );
        setPolls(categoryPolls);
      } catch (error) {
        console.error('Error loading category polls:', error);
        toast.error('Failed to load category polls');
      } finally {
        setLoading(false);
      }
    } else {
      loadActivePolls();
    }
  };

  const handleTagFilter = async (tag) => {
    setSelectedTag(tag);
    
    if (tag) {
      try {
        setLoading(true);
        const tagPollIds = await getPollsByTag(tag);
        const tagPolls = await Promise.all(
          tagPollIds.map(async (id) => {
            const poll = await getPoll(id.toString());
            return {
              id: poll.id.toString(),
              title: poll.title,
              description: poll.description,
              options: poll.options,
              votes: poll.votes.map(v => v.toString()),
              creator: poll.creator,
              startTime: new Date(poll.startTime.toNumber() * 1000),
              endTime: new Date(poll.endTime.toNumber() * 1000),
              isActive: poll.isActive,
              totalVotes: poll.totalVotes.toString(),
              category: poll.category ? poll.category.toString() : '0',
              tags: poll.tags || [],
              isPrivate: poll.isPrivate || false
            };
          })
        );
        setPolls(tagPolls);
      } catch (error) {
        console.error('Error loading tag polls:', error);
        toast.error('Failed to load tag polls');
      } finally {
        setLoading(false);
      }
    } else {
      loadActivePolls();
    }
  };

  const formatTimeRemaining = (endTime) => {
    const now = new Date();
    const timeLeft = endTime - now;
    
    if (timeLeft <= 0) return 'Ended';
    
    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `${days}d ${hours}h left`;
    if (hours > 0) return `${hours}h ${minutes}m left`;
    return `${minutes}m left`;
  };

  const getWinningOption = (poll) => {
    if (poll.totalVotes === '0') return null;
    
    let maxVotes = 0;
    let winningIndex = 0;
    
    poll.votes.forEach((votes, index) => {
      const voteCount = parseInt(votes);
      if (voteCount > maxVotes) {
        maxVotes = voteCount;
        winningIndex = index;
      }
    });
    
    return {
      option: poll.options[winningIndex],
      votes: maxVotes,
      percentage: ((maxVotes / parseInt(poll.totalVotes)) * 100).toFixed(1)
    };
  };

  if (!account) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <h1 style={{ marginBottom: '1rem', color: '#333' }}>Welcome to VoteChain</h1>
          <p style={{ fontSize: '1.1rem', color: '#666', marginBottom: '2rem' }}>
            A decentralized voting platform built on blockchain technology. 
            Create polls, vote transparently, and see results in real-time.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ textAlign: 'center', padding: '1rem' }}>
              <TrendingUp size={48} style={{ color: '#667eea', marginBottom: '0.5rem' }} />
              <h3>Transparent</h3>
              <p style={{ color: '#666' }}>All votes are recorded on the blockchain</p>
            </div>
            <div style={{ textAlign: 'center', padding: '1rem' }}>
              <Users size={48} style={{ color: '#667eea', marginBottom: '0.5rem' }} />
              <h3>Decentralized</h3>
              <p style={{ color: '#666' }}>No central authority controls the voting</p>
            </div>
            <div style={{ textAlign: 'center', padding: '1rem' }}>
              <Clock size={48} style={{ color: '#667eea', marginBottom: '0.5rem' }} />
              <h3>Real-time</h3>
              <p style={{ color: '#666' }}>See results update instantly</p>
            </div>
          </div>
          <p style={{ marginTop: '2rem', color: '#666' }}>
            Connect your wallet to start participating in polls!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <CategoryFilter
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />
      
      <SearchAndFilter
        onSearch={handleSearch}
        onCategoryFilter={handleCategoryFilter}
        onTagFilter={handleTagFilter}
        categories={POLL_CATEGORIES}
        selectedCategory={selectedCategory}
        selectedTag={selectedTag}
      />
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Active Polls</h1>
        <Link to="/create" className="btn btn-primary" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Plus size={20} />
          Create New Poll
        </Link>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <div className="loading" style={{ width: '40px', height: '40px', margin: '0 auto 1rem' }}></div>
          <p>Loading polls...</p>
        </div>
      ) : polls.length === 0 ? (
        <div className="card text-center" style={{ padding: '4rem 2rem' }}>
          <h2 style={{ marginBottom: '1rem', color: '#666' }}>No Active Polls</h2>
          <p style={{ marginBottom: '2rem', color: '#666' }}>
            Be the first to create a poll and start the conversation!
          </p>
          <Link to="/create" className="btn btn-primary" style={{ textDecoration: 'none' }}>
            Create First Poll
          </Link>
        </div>
      ) : (
        <div className="grid grid-2">
          {filteredPolls.map((poll) => {
            const winningOption = getWinningOption(poll);
            const timeRemaining = formatTimeRemaining(poll.endTime);
            
            return (
              <div key={poll.id} className="card">
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <h3 style={{ margin: 0, flex: 1 }}>{poll.title}</h3>
                    <CategoryBadge categoryId={poll.category} size="xs" />
                  </div>
                  <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '0.5rem' }}>{poll.description}</p>
                  {poll.tags && poll.tags.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                      {poll.tags.map((tag, index) => (
                        <span key={index} style={{
                          padding: '2px 6px',
                          background: '#007bff',
                          color: 'white',
                          borderRadius: '8px',
                          fontSize: '0.7rem'
                        }}>
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.9rem', color: '#666' }}>
                      <Users size={16} />
                      {poll.totalVotes} votes
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.9rem', color: '#666' }}>
                      <Clock size={16} />
                      {timeRemaining}
                    </span>
                  </div>
                  <span className={`badge ${timeRemaining === 'Ended' ? 'badge-danger' : 'badge-success'}`}>
                    {timeRemaining === 'Ended' ? 'Ended' : 'Active'}
                  </span>
                </div>

                {winningOption && (
                  <div style={{ marginBottom: '1rem', padding: '0.75rem', background: '#f8f9fa', borderRadius: '8px' }}>
                    <div style={{ fontSize: '0.8rem', color: '#666', marginBottom: '0.25rem' }}>Leading Option:</div>
                    <div style={{ fontWeight: '600' }}>{winningOption.option}</div>
                    <div style={{ fontSize: '0.9rem', color: '#666' }}>
                      {winningOption.votes} votes ({winningOption.percentage}%)
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <Link 
                    to={`/poll/${poll.id}`} 
                    className="btn btn-primary" 
                    style={{ textDecoration: 'none', flex: 1, textAlign: 'center' }}
                  >
                    View Details
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Home;