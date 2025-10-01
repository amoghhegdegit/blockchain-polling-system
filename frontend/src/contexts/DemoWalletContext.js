import React, { createContext, useContext, useState } from 'react';
import { toast } from 'react-toastify';

const DemoWalletContext = createContext();

export const useDemoWallet = () => {
  const context = useContext(DemoWalletContext);
  if (!context) {
    throw new Error('useDemoWallet must be used within a DemoWalletProvider');
  }
  return context;
};

export const DemoWalletProvider = ({ children }) => {
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [demoAccount, setDemoAccount] = useState(null);
  const [demoPolls, setDemoPolls] = useState([]);
  const [demoVotes, setDemoVotes] = useState({});

  // Demo accounts with different balances and profiles
  const demoAccounts = [
    {
      address: '0x1234567890123456789012345678901234567890',
      name: 'Demo User 1',
      balance: '10.5 ETH',
      avatar: '👤'
    },
    {
      address: '0x2345678901234567890123456789012345678901',
      name: 'Demo User 2', 
      balance: '25.2 ETH',
      avatar: '🧑‍💼'
    },
    {
      address: '0x3456789012345678901234567890123456789012',
      name: 'Demo User 3',
      balance: '5.8 ETH',
      avatar: '👩‍💻'
    }
  ];

  // Sample demo polls
  const samplePolls = [
    {
      id: 1,
      title: 'Favorite Programming Language',
      description: 'What is your favorite programming language for web development?',
      options: ['JavaScript', 'Python', 'TypeScript', 'Go'],
      votes: [45, 32, 28, 15],
      totalVotes: 120,
      creator: '0x1234567890123456789012345678901234567890',
      category: 'business',
      tags: ['programming', 'web-dev'],
      isActive: true,
      endTime: Date.now() + 86400000, // 24 hours from now
      createdAt: Date.now() - 3600000 // 1 hour ago
    },
    {
      id: 2,
      title: 'Best Coffee Shop Location',
      description: 'Where should we open our next coffee shop?',
      options: ['Downtown', 'University District', 'Shopping Mall', 'Residential Area'],
      votes: [23, 18, 12, 7],
      totalVotes: 60,
      creator: '0x2345678901234567890123456789012345678901',
      category: 'food',
      tags: ['coffee', 'location'],
      isActive: true,
      endTime: Date.now() + 172800000, // 48 hours from now
      createdAt: Date.now() - 7200000 // 2 hours ago
    },
    {
      id: 3,
      title: 'Team Building Activity',
      description: 'What activity should we do for our next team building event?',
      options: ['Escape Room', 'Bowling', 'Hiking', 'Cooking Class'],
      votes: [15, 22, 8, 12],
      totalVotes: 57,
      creator: '0x3456789012345678901234567890123456789012',
      category: 'community',
      tags: ['team', 'activity'],
      isActive: true,
      endTime: Date.now() + 259200000, // 72 hours from now
      createdAt: Date.now() - 1800000 // 30 minutes ago
    }
  ];

  // Connect to demo wallet
  const connectDemoWallet = (accountIndex = 0) => {
    const selectedAccount = demoAccounts[accountIndex];
    setDemoAccount(selectedAccount);
    setIsDemoMode(true);
    setDemoPolls(samplePolls);
    toast.success(`Connected to ${selectedAccount.name}!`);
  };

  // Disconnect demo wallet
  const disconnectDemoWallet = () => {
    setDemoAccount(null);
    setIsDemoMode(false);
    setDemoPolls([]);
    setDemoVotes({});
    toast.info('Demo wallet disconnected');
  };

  // Switch demo account
  const switchDemoAccount = (accountIndex) => {
    const selectedAccount = demoAccounts[accountIndex];
    setDemoAccount(selectedAccount);
    toast.success(`Switched to ${selectedAccount.name}!`);
  };

  // Create demo poll
  const createDemoPoll = async (title, description, options, duration, category = 'general', tags = []) => {
    if (!isDemoMode || !demoAccount) {
      throw new Error('Demo wallet not connected');
    }

    const newPoll = {
      id: demoPolls.length + 1,
      title,
      description,
      options,
      votes: new Array(options.length).fill(0),
      totalVotes: 0,
      creator: demoAccount.address,
      category,
      tags,
      isActive: true,
      endTime: Date.now() + (duration * 1000),
      createdAt: Date.now()
    };

    setDemoPolls(prev => [...prev, newPoll]);
    toast.success('Demo poll created successfully!');
    return { hash: `demo_tx_${Date.now()}` };
  };

  // Vote on demo poll
  const voteDemoPoll = async (pollId, optionIndex) => {
    if (!isDemoMode || !demoAccount) {
      throw new Error('Demo wallet not connected');
    }

    const voteKey = `${pollId}_${demoAccount.address}`;
    if (demoVotes[voteKey]) {
      throw new Error('You have already voted on this poll');
    }

    setDemoPolls(prev => prev.map(poll => {
      if (poll.id === pollId) {
        const newVotes = [...poll.votes];
        newVotes[optionIndex] += 1;
        return {
          ...poll,
          votes: newVotes,
          totalVotes: poll.totalVotes + 1
        };
      }
      return poll;
    }));

    setDemoVotes(prev => ({
      ...prev,
      [voteKey]: optionIndex
    }));

    toast.success('Vote cast successfully!');
    return { hash: `demo_vote_${Date.now()}` };
  };

  // Get demo poll by ID
  const getDemoPoll = (pollId) => {
    return demoPolls.find(poll => poll.id === parseInt(pollId));
  };

  // Get user's vote for a poll
  const getUserVote = (pollId) => {
    if (!demoAccount) return null;
    const voteKey = `${pollId}_${demoAccount.address}`;
    return demoVotes[voteKey];
  };

  // Format address for display
  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // Get user's voting history
  const getDemoVotingHistory = () => {
    if (!demoAccount) return [];
    
    const userVotes = [];
    Object.keys(demoVotes).forEach(voteKey => {
      const [pollId, voterAddress] = voteKey.split('_');
      if (voterAddress === demoAccount.address) {
        const poll = demoPolls.find(p => p.id.toString() === pollId);
        if (poll) {
          userVotes.push({
            pollId: poll.id,
            pollTitle: poll.title,
            selectedOption: poll.options[demoVotes[voteKey]],
            timestamp: Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000, // Random time in last 7 days
            category: poll.category || 'general'
          });
        }
      }
    });
    
    // Sort by timestamp (newest first)
    return userVotes.sort((a, b) => b.timestamp - a.timestamp);
  };

  // Get polls created by the user
  const getDemoUserPolls = () => {
    if (!demoAccount) return [];
    
    return demoPolls.filter(poll => poll.creator === demoAccount.address);
  };

  const value = {
    // Demo wallet state
    isDemoMode,
    demoAccount,
    demoAccounts,
    demoPolls,
    demoVotes,
    
    // Demo wallet functions
    connectDemoWallet,
    disconnectDemoWallet,
    switchDemoAccount,
    createDemoPoll,
    voteDemoPoll,
    getDemoPoll,
    getUserVote,
    formatAddress,
    getDemoVotingHistory,
    getDemoUserPolls,
    
    // Utility functions
    isConnected: isDemoMode && !!demoAccount,
    account: demoAccount?.address || null,
    networkName: 'Demo Network'
  };

  return (
    <DemoWalletContext.Provider value={value}>
      {children}
    </DemoWalletContext.Provider>
  );
};