import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { Web3Provider } from './contexts/Web3Context';
import { ThemeProvider } from './contexts/ThemeContext';
import { DemoWalletProvider } from './contexts/DemoWalletContext';
import { NotificationProvider } from './contexts/NotificationContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import CreatePoll from './pages/CreatePoll';
import PollDetail from './pages/PollDetail';
import MyPolls from './pages/MyPolls';
import Analytics from './pages/Analytics';
import PollAnalyticsPage from './pages/PollAnalyticsPage';
import Profile from './pages/Profile';

function App() {
  return (
    <ThemeProvider>
      <DemoWalletProvider>
        <NotificationProvider>
          <Web3Provider>
          <Router>
        <div className="App">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/create" element={<CreatePoll />} />
              <Route path="/poll/:id" element={<PollDetail />} />
              <Route path="/my-polls" element={<MyPolls />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/poll/:id/analytics" element={<PollAnalyticsPage />} />
              <Route path="/profile" element={<Profile />} />
            </Routes>
          </main>
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </div>
          </Router>
          </Web3Provider>
        </NotificationProvider>
      </DemoWalletProvider>
    </ThemeProvider>
  );
}

export default App;