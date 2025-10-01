import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../contexts/Web3Context';
import { Link } from 'react-router-dom';

const MyPolls = () => {
  const { contract, account, loading } = useWeb3();
  const [myPolls, setMyPolls] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (contract && account) {
      loadMyPolls();
    }
  }, [contract, account]);

  const loadMyPolls = async () => {
    try {
      setIsLoading(true);
      const pollIds = await contract.getUserPolls(account);
      const polls = [];

      for (let i = 0; i < pollIds.length; i++) {
        const pollId = pollIds[i];
        const poll = await contract.polls(pollId);
        const options = await contract.getPollOptions(pollId);
        const voteCounts = await contract.getPollResults(pollId);
        
        polls.push({
          id: pollId.toString(),
          title: poll.title,
          description: poll.description,
          options: options,
          voteCounts: voteCounts.map(count => count.toString()),
          endTime: new Date(Number(poll.endTime) * 1000),
          isActive: poll.isActive,
          totalVotes: poll.totalVotes.toString()
        });
      }

      setMyPolls(polls);
    } catch (error) {
      console.error('Error loading my polls:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTimeRemaining = (endTime) => {
    const now = new Date();
    const timeLeft = endTime - now;
    
    if (timeLeft <= 0) {
      return 'Ended';
    }
    
    const hours = Math.floor(timeLeft / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m remaining`;
    }
    return `${minutes}m remaining`;
  };

  const getWinningOption = (poll) => {
    if (poll.totalVotes === '0') return 'No votes yet';
    
    let maxVotes = 0;
    let winningIndex = 0;
    
    poll.voteCounts.forEach((count, index) => {
      if (parseInt(count) > maxVotes) {
        maxVotes = parseInt(count);
        winningIndex = index;
      }
    });
    
    return poll.options[winningIndex];
  };

  if (loading || !account) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">My Polls</h1>
          {!account ? (
            <p className="text-gray-600">Please connect your wallet to view your polls.</p>
          ) : (
            <p className="text-gray-600">Loading...</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Polls</h1>
        <Link
          to="/create"
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Create New Poll
        </Link>
      </div>

      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your polls...</p>
        </div>
      ) : myPolls.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No polls created yet</h3>
          <p className="text-gray-600 mb-6">Create your first poll to get started!</p>
          <Link
            to="/create"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create Your First Poll
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {myPolls.map((poll) => (
            <div key={poll.id} className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-semibold text-gray-900 flex-1">{poll.title}</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  poll.isActive 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {poll.isActive ? 'Active' : 'Ended'}
                </span>
              </div>
              
              <p className="text-gray-600 mb-4 line-clamp-2">{poll.description}</p>
              
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Votes:</span>
                  <span className="font-medium">{poll.totalVotes}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Leading Option:</span>
                  <span className="font-medium text-blue-600">{getWinningOption(poll)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Status:</span>
                  <span className={`font-medium ${
                    poll.isActive ? 'text-green-600' : 'text-gray-600'
                  }`}>
                    {poll.isActive ? formatTimeRemaining(poll.endTime) : 'Ended'}
                  </span>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Link
                  to={`/poll/${poll.id}`}
                  className="flex-1 text-center bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  View Details
                </Link>
                <Link
                  to={`/poll/${poll.id}/analytics`}
                  className="flex-1 text-center bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors"
                >
                  Analytics
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyPolls;