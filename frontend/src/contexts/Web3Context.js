import React, { createContext, useContext, useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { toast } from 'react-toastify';

// Import contract ABI (you'll need to update this path after compilation)
import VotingSystemABI from '../contracts/VotingSystem.json';

const Web3Context = createContext();

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};

export const Web3Provider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [chainId, setChainId] = useState(null);

  // Contract address - update this after deployment
  const CONTRACT_ADDRESS = process.env.REACT_APP_CONTRACT_ADDRESS || '0x5FbDB2315678afecb367f032d93F642f64180aa3';

  // Check if MetaMask is installed
  const isMetaMaskInstalled = () => {
    return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined';
  };

  // Connect to MetaMask
  const connectWallet = async () => {
    if (!isMetaMaskInstalled()) {
      toast.error('MetaMask is not installed. Please install MetaMask to continue.');
      return;
    }

    setIsConnecting(true);
    try {
      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (accounts.length === 0) {
        toast.error('No accounts found. Please make sure MetaMask is unlocked.');
        return;
      }

      // Create provider and signer
      const web3Provider = new ethers.providers.Web3Provider(window.ethereum);
      const web3Signer = web3Provider.getSigner();
      const network = await web3Provider.getNetwork();

      // Create contract instance
      const votingContract = new ethers.Contract(
        CONTRACT_ADDRESS,
        VotingSystemABI.abi || VotingSystemABI,
        web3Signer
      );

      setAccount(accounts[0]);
      setProvider(web3Provider);
      setSigner(web3Signer);
      setContract(votingContract);
      setChainId(network.chainId);

      toast.success('Wallet connected successfully!');
    } catch (error) {
      console.error('Error connecting wallet:', error);
      toast.error('Failed to connect wallet. Please try again.');
    } finally {
      setIsConnecting(false);
    }
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setContract(null);
    setChainId(null);
    toast.info('Wallet disconnected');
  };

  // Switch to correct network
  const switchNetwork = async (targetChainId) => {
    if (!isMetaMaskInstalled()) return;

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: ethers.utils.hexValue(targetChainId) }],
      });
    } catch (error) {
      if (error.code === 4902) {
        // Network not added to MetaMask
        toast.error('Please add the network to MetaMask manually.');
      } else {
        console.error('Error switching network:', error);
        toast.error('Failed to switch network.');
      }
    }
  };

  // Format address for display
  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // Get network name
  const getNetworkName = (chainId) => {
    const networks = {
      1: 'Ethereum Mainnet',
      3: 'Ropsten Testnet',
      4: 'Rinkeby Testnet',
      5: 'Goerli Testnet',
      11155111: 'Sepolia Testnet',
      31337: 'Localhost',
      1337: 'Localhost',
    };
    return networks[chainId] || `Chain ID: ${chainId}`;
  };

  // Contract interaction helpers
  const createPoll = async (title, description, options, duration, category = 0, tags = [], isPrivate = false) => {
    if (!contract) throw new Error('Contract not initialized');
    
    try {
      const tx = await contract.createPoll(title, description, options, duration, category, tags, isPrivate);
      await tx.wait();
      return tx;
    } catch (error) {
      console.error('Error creating poll:', error);
      throw error;
    }
  };

  const vote = async (pollId, optionIndex) => {
    if (!contract) throw new Error('Contract not initialized');
    
    try {
      const tx = await contract.vote(pollId, optionIndex);
      await tx.wait();
      return tx;
    } catch (error) {
      console.error('Error voting:', error);
      throw error;
    }
  };

  const getPoll = async (pollId) => {
    if (!contract) throw new Error('Contract not initialized');
    
    try {
      return await contract.getPoll(pollId);
    } catch (error) {
      console.error('Error getting poll:', error);
      throw error;
    }
  };

  const getActivePolls = async () => {
    if (!contract) throw new Error('Contract not initialized');
    
    try {
      return await contract.getActivePolls();
    } catch (error) {
      console.error('Error getting active polls:', error);
      throw error;
    }
  };

  const getUserPolls = async (userAddress) => {
    if (!contract) throw new Error('Contract not initialized');
    
    try {
      return await contract.getUserPolls(userAddress);
    } catch (error) {
      console.error('Error getting user polls:', error);
      throw error;
    }
  };

  const hasUserVoted = async (pollId, userAddress) => {
    if (!contract) throw new Error('Contract not initialized');
    
    try {
      return await contract.hasUserVoted(pollId, userAddress);
    } catch (error) {
      console.error('Error checking if user voted:', error);
      throw error;
    }
  };

  const endPoll = async (pollId) => {
    if (!contract) throw new Error('Contract not initialized');
    
    try {
      const tx = await contract.endPoll(pollId);
      await tx.wait();
      return tx;
    } catch (error) {
      console.error('Error ending poll:', error);
      throw error;
    }
  };

  // Enhanced features
  const getPollsByCategory = async (category) => {
    if (!contract) throw new Error('Contract not initialized');
    
    try {
      return await contract.getPollsByCategory(category);
    } catch (error) {
      console.error('Error getting polls by category:', error);
      throw error;
    }
  };

  const getPollsByTag = async (tag) => {
    if (!contract) throw new Error('Contract not initialized');
    
    try {
      return await contract.getPollsByTag(tag);
    } catch (error) {
      console.error('Error getting polls by tag:', error);
      throw error;
    }
  };

  const getUserVotingHistory = async (userAddress) => {
    if (!contract) throw new Error('Contract not initialized');
    
    try {
      return await contract.getUserVotingHistory(userAddress);
    } catch (error) {
      console.error('Error getting user voting history:', error);
      throw error;
    }
  };

  const addVoterToPrivatePoll = async (pollId, voterAddress) => {
    if (!contract) throw new Error('Contract not initialized');
    
    try {
      const tx = await contract.addVoterToPrivatePoll(pollId, voterAddress);
      await tx.wait();
      return tx;
    } catch (error) {
      console.error('Error adding voter to private poll:', error);
      throw error;
    }
  };

  const sharePoll = async (pollId) => {
    if (!contract) throw new Error('Contract not initialized');
    
    try {
      const tx = await contract.sharePoll(pollId);
      await tx.wait();
      return tx;
    } catch (error) {
      console.error('Error sharing poll:', error);
      throw error;
    }
  };

  // Category constants
  const POLL_CATEGORIES = {
    0: 'General',
    1: 'Technology',
    2: 'Politics',
    3: 'Entertainment',
    4: 'Sports',
    5: 'Education',
    6: 'Health',
    7: 'Business',
    8: 'Environment',
    9: 'Other'
  };

  // Listen for account changes
  useEffect(() => {
    if (isMetaMaskInstalled()) {
      const handleAccountsChanged = (accounts) => {
        if (accounts.length === 0) {
          disconnectWallet();
        } else if (accounts[0] !== account) {
          setAccount(accounts[0]);
        }
      };

      const handleChainChanged = (chainId) => {
        setChainId(parseInt(chainId, 16));
        // Reload the page to reset the dapp state
        window.location.reload();
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      };
    }
  }, [account]);

  // Auto-connect if previously connected
  useEffect(() => {
    const autoConnect = async () => {
      if (isMetaMaskInstalled()) {
        try {
          const accounts = await window.ethereum.request({
            method: 'eth_accounts',
          });
          if (accounts.length > 0) {
            await connectWallet();
          }
        } catch (error) {
          console.error('Error auto-connecting:', error);
        }
      }
    };

    autoConnect();
  }, []);

  const value = {
    account,
    provider,
    signer,
    contract,
    chainId,
    isConnecting,
    isMetaMaskInstalled,
    connectWallet,
    disconnectWallet,
    switchNetwork,
    formatAddress,
    getNetworkName,
    // Contract methods
    createPoll,
    vote,
    getPoll,
    getActivePolls,
    getUserPolls,
    hasUserVoted,
    endPoll,
    // Enhanced features
    getPollsByCategory,
    getPollsByTag,
    getUserVotingHistory,
    addVoterToPrivatePoll,
    sharePoll,
    POLL_CATEGORIES,
  };

  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>;
};