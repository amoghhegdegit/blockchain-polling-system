import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useWeb3 } from '../contexts/Web3Context';
import { useTheme } from '../contexts/ThemeContext';
import { useDemoWallet } from '../contexts/DemoWalletContext';
import NotificationBell from './NotificationBell';
import NotificationPanel from './NotificationPanel';
import { Wallet, LogOut, Plus, Home, Vote, BarChart3, FileText, Moon, Sun, User } from 'lucide-react';

const Navbar = () => {
  const { account, connectWallet, disconnectWallet, formatAddress, network } = useWeb3();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const { 
    isDemoMode, 
    demoAccount, 
    demoAccounts, 
    connectDemoWallet, 
    disconnectDemoWallet, 
    switchDemoAccount 
  } = useDemoWallet();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      padding: '1rem 0',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      position: 'sticky',
      top: 0,
      zIndex: 1000
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <Link 
            to="/" 
            style={{ 
              textDecoration: 'none', 
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '1.5rem',
              fontWeight: 'bold'
            }}
          >
            <Vote size={28} />
            VoteChain
          </Link>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <Link
              to="/"
              style={{
                textDecoration: 'none',
                color: isActive('/') ? '#fff' : 'rgba(255,255,255,0.8)',
                padding: '0.5rem 1rem',
                borderRadius: '6px',
                background: isActive('/') ? 'rgba(255,255,255,0.2)' : 'transparent',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.95rem'
              }}
            >
              <Home size={16} />
              Home
            </Link>
            
            {(account || isDemoMode) && (
              <>
                <Link
                  to="/create"
                  style={{
                    textDecoration: 'none',
                    color: isActive('/create') ? '#fff' : 'rgba(255,255,255,0.8)',
                    padding: '0.5rem 1rem',
                    borderRadius: '6px',
                    background: isActive('/create') ? 'rgba(255,255,255,0.2)' : 'transparent',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.95rem'
                  }}
                >
                  <Plus size={16} />
                  Create Poll
                </Link>
                
                <Link
                  to="/my-polls"
                  style={{
                    textDecoration: 'none',
                    color: isActive('/my-polls') ? '#fff' : 'rgba(255,255,255,0.8)',
                    padding: '0.5rem 1rem',
                    borderRadius: '6px',
                    background: isActive('/my-polls') ? 'rgba(255,255,255,0.2)' : 'transparent',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.95rem'
                  }}
                >
                  <FileText size={16} />
                  My Polls
                </Link>
                
                <Link
                  to="/analytics"
                  style={{
                    textDecoration: 'none',
                    color: isActive('/analytics') ? '#fff' : 'rgba(255,255,255,0.8)',
                    padding: '0.5rem 1rem',
                    borderRadius: '6px',
                    background: isActive('/analytics') ? 'rgba(255,255,255,0.2)' : 'transparent',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.95rem'
                  }}
                >
                  <BarChart3 size={16} />
                  Analytics
                </Link>
                
                <Link
                  to="/profile"
                  style={{
                    textDecoration: 'none',
                    color: isActive('/profile') ? '#fff' : 'rgba(255,255,255,0.8)',
                    padding: '0.5rem 1rem',
                    borderRadius: '6px',
                    background: isActive('/profile') ? 'rgba(255,255,255,0.2)' : 'transparent',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.95rem'
                  }}
                >
                  <User size={16} />
                  Profile
                </Link>
              </>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Notification Panel */}
          {((network && account) || isDemoMode) && (
            <div style={{
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '6px',
              padding: '0.25rem'
            }}>
              <NotificationPanel />
            </div>
          )}
          
          <button
            onClick={toggleDarkMode}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: 'white',
              padding: '0.5rem',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background 0.2s ease'
            }}
            onMouseOver={(e) => e.target.style.background = 'rgba(255,255,255,0.3)'}
            onMouseOut={(e) => e.target.style.background = 'rgba(255,255,255,0.2)'}
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          
          {((network && account) || isDemoMode) && (
            <div style={{
              background: 'rgba(255,255,255,0.2)',
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <div style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: isDemoMode ? '#8b5cf6' : (network === 'localhost' ? '#10b981' : '#f59e0b')
              }} />
              {isDemoMode ? 'Demo Network' : (network === 'localhost' ? 'Local' : network)}
            </div>
          )}

          {(account || isDemoMode) ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{
                background: 'rgba(255,255,255,0.2)',
                padding: '0.5rem 1rem',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.9rem'
              }}>
                {isDemoMode ? (
                  <>
                    <span style={{ fontSize: '1rem' }}>{demoAccount?.avatar}</span>
                    {demoAccount?.name}
                  </>
                ) : (
                  <>
                    <Wallet size={16} />
                    {formatAddress(account)}
                  </>
                )}
              </div>
              
              <button
                onClick={isDemoMode ? disconnectDemoWallet : disconnectWallet}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: 'none',
                  color: 'white',
                  padding: '0.5rem 1rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.9rem',
                  transition: 'background 0.2s ease'
                }}
                onMouseOver={(e) => e.target.style.background = 'rgba(255,255,255,0.3)'}
                onMouseOut={(e) => e.target.style.background = 'rgba(255,255,255,0.2)'}
              >
                <LogOut size={16} />
                Disconnect
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button
                onClick={connectWallet}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: '2px solid rgba(255,255,255,0.3)',
                  color: 'white',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '1rem',
                  fontWeight: '600',
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={(e) => {
                  e.target.style.background = 'rgba(255,255,255,0.3)';
                  e.target.style.borderColor = 'rgba(255,255,255,0.5)';
                }}
                onMouseOut={(e) => {
                  e.target.style.background = 'rgba(255,255,255,0.2)';
                  e.target.style.borderColor = 'rgba(255,255,255,0.3)';
                }}
              >
                <Wallet size={18} />
                Connect Wallet
              </button>
              
              <button
                onClick={() => connectDemoWallet(0)}
                style={{
                  background: 'rgba(139,92,246,0.3)',
                  border: '2px solid rgba(139,92,246,0.5)',
                  color: 'white',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '1rem',
                  fontWeight: '600',
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={(e) => {
                  e.target.style.background = 'rgba(139,92,246,0.5)';
                  e.target.style.borderColor = 'rgba(139,92,246,0.7)';
                }}
                onMouseOut={(e) => {
                  e.target.style.background = 'rgba(139,92,246,0.3)';
                  e.target.style.borderColor = 'rgba(139,92,246,0.5)';
                }}
                title="Try the demo without MetaMask"
              >
                🎮 Demo Wallet
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;