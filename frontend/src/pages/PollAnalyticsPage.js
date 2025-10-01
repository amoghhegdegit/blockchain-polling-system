import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWeb3 } from '../contexts/Web3Context';
import { useDemoWallet } from '../contexts/DemoWalletContext';
import PollAnalytics from '../components/PollAnalytics';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { toast } from 'react-toastify';

const PollAnalyticsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { account, getPollById, getPollVotes } = useWeb3();
  const { demoAccount, getDemoPollById, getDemoPollVotes } = useDemoWallet();
  const [poll, setPoll] = useState(null);
  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadPollAnalytics();
  }, [id, account, demoAccount]);

  const loadPollAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);

      let pollData = null;
      let votesData = [];

      // Try to load from demo wallet first, then Web3
      if (demoAccount) {
        try {
          pollData = await getDemoPollById(parseInt(id));
          if (pollData) {
            votesData = await getDemoPollVotes(parseInt(id));
          }
        } catch (demoError) {
          console.log('Poll not found in demo wallet, trying Web3...');
        }
      }

      // If not found in demo wallet and Web3 is available, try Web3
      if (!pollData && account) {
        try {
          pollData = await getPollById(id);
          if (pollData) {
            votesData = await getPollVotes(id);
          }
        } catch (web3Error) {
          console.log('Poll not found in Web3');
        }
      }

      if (!pollData) {
        setError('Poll not found or you do not have permission to view its analytics.');
        return;
      }

      // Check if user owns the poll (for demo wallet)
      if (demoAccount && pollData.creator !== demoAccount.address) {
        setError('You can only view analytics for polls you created.');
        return;
      }

      // Check if user owns the poll (for Web3)
      if (account && pollData.creator !== account) {
        setError('You can only view analytics for polls you created.');
        return;
      }

      setPoll(pollData);
      setVotes(votesData);

    } catch (error) {
      console.error('Error loading poll analytics:', error);
      setError('Failed to load poll analytics. Please try again.');
      toast.error('Failed to load poll analytics');
    } finally {
      setLoading(false);
    }
  };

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
        <p style={{ color: '#6b7280', fontSize: '1rem' }}>Loading poll analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'transparent',
            border: '1px solid #d1d5db',
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            cursor: 'pointer',
            marginBottom: '2rem',
            color: '#374151'
          }}
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <div style={{
          background: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: '12px',
          padding: '2rem',
          textAlign: 'center'
        }}>
          <AlertCircle size={48} style={{ color: '#ef4444', margin: '0 auto 1rem' }} />
          <h2 style={{ color: '#dc2626', marginBottom: '1rem' }}>Analytics Unavailable</h2>
          <p style={{ color: '#7f1d1d', marginBottom: '1.5rem' }}>{error}</p>
          <button
            onClick={() => navigate('/my-polls')}
            style={{
              background: '#007bff',
              color: 'white',
              border: 'none',
              padding: '0.75rem 1.5rem',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            View My Polls
          </button>
        </div>
      </div>
    );
  }

  if (!poll) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <p>Poll not found.</p>
        <button
          onClick={() => navigate(-1)}
          style={{
            background: '#007bff',
            color: 'white',
            border: 'none',
            padding: '0.75rem 1.5rem',
            borderRadius: '6px',
            cursor: 'pointer',
            marginTop: '1rem'
          }}
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Back Button */}
      <div style={{ padding: '1rem 2rem', background: 'white', borderBottom: '1px solid #e5e7eb' }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'transparent',
            border: '1px solid #d1d5db',
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            cursor: 'pointer',
            color: '#374151',
            fontSize: '0.9rem'
          }}
        >
          <ArrowLeft size={16} />
          Back to Polls
        </button>
      </div>

      {/* Analytics Component */}
      <PollAnalytics poll={poll} votes={votes} />
    </div>
  );
};

export default PollAnalyticsPage;