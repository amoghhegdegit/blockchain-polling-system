# Decentralized Voting System (DApp)

A full-stack decentralized voting application built with React, Solidity, and Hardhat. This DApp allows users to create polls, vote on them, and view results in a transparent and decentralized manner using the Ethereum blockchain.

## 🚀 Features

### Core Voting Features
- **Create Polls**: Users can create polls with custom titles, descriptions, and multiple options
- **Vote on Polls**: Secure voting with one vote per address per poll
- **Real-time Results**: View live poll results and statistics
- **Poll Management**: Poll creators can end their polls early
- **Time-based Polls**: Polls automatically expire after a specified duration

### Advanced Features
- **📋 Poll Templates**: Quick poll creation with 15+ pre-built templates across categories:
  - Technology & Innovation
  - Business & Finance
  - Entertainment & Media
  - Health & Lifestyle
  - Education & Learning
  - Social & Community
  - Environment & Sustainability
- **🔍 Template Search & Filter**: Advanced template selector with search and category filtering
- **🔔 Real-time Notifications**: Comprehensive notification system for:
  - Poll creation confirmations
  - Vote casting acknowledgments
  - Poll ending notifications
  - Milestone achievements (10, 25, 50, 100+ votes)
  - Notification management panel with filtering

### Technical Features
- **MetaMask Integration**: Seamless wallet connection and transaction handling
- **Demo Mode**: Test the application without blockchain transactions
- **Responsive Design**: Modern, mobile-friendly user interface
- **Analytics Dashboard**: Detailed voting statistics and insights

## 🛠 Technology Stack

### Smart Contract
- **Solidity ^0.8.20**: Smart contract development
- **OpenZeppelin**: Security and standard implementations
- **Hardhat**: Development environment and testing framework

### Frontend
- **React 18**: User interface framework
- **React Router**: Client-side routing
- **Ethers.js v6**: Ethereum blockchain interaction
- **Tailwind CSS**: Styling and responsive design
- **React Toastify**: User notifications and toast messages
- **Lucide React**: Modern icon library for UI components
- **Context API**: State management for notifications and demo mode

### Development Tools
- **Hardhat Network**: Local blockchain for development
- **Chai**: Testing framework
- **ESLint**: Code linting

## 📋 Prerequisites

Before running this project, make sure you have:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MetaMask** browser extension
- **Git**

## 🔧 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd voting-dapp
```

### 2. Install Dependencies

#### Root Project Dependencies
```bash
npm install
```

#### Frontend Dependencies
```bash
cd frontend
npm install
cd ..
```

### 3. Environment Setup

Create a `.env` file in the root directory (optional for local development):
```env
PRIVATE_KEY=your_private_key_here
INFURA_PROJECT_ID=your_infura_project_id
ETHERSCAN_API_KEY=your_etherscan_api_key
```

## 🚀 Running the Application

### 1. Start Local Blockchain
Open a terminal and start the Hardhat local network:
```bash
npx hardhat node
```
This will start a local blockchain at `http://localhost:8545` with 20 test accounts, each loaded with 10,000 ETH.

### 2. Deploy Smart Contract
In a new terminal, deploy the contract to the local network:
```bash
npx hardhat run scripts/deploy.js --network localhost
```
This will:
- Deploy the VotingSystem contract
- Create sample polls for testing
- Save deployment information to `frontend/src/contracts/deployment.json`

### 3. Start Frontend Application
In a new terminal, start the React development server:
```bash
cd frontend
npm start
```
The application will be available at `http://localhost:3000`

### 4. Configure MetaMask

1. **Add Local Network to MetaMask:**
   - Network Name: `Hardhat Local`
   - RPC URL: `http://localhost:8545`
   - Chain ID: `31337`
   - Currency Symbol: `ETH`

2. **Import Test Account:**
   - Copy a private key from the Hardhat node output
   - Import it into MetaMask
   - You should see 10,000 ETH in the account

## 🧪 Testing

### Run Smart Contract Tests
```bash
npx hardhat test
```

### Test Coverage
```bash
npx hardhat coverage
```

## 📱 Using the Application

### 1. Connect Wallet
- Click "Connect Wallet" in the navigation bar
- Approve the connection in MetaMask
- Ensure you're connected to the Hardhat Local network

### 2. View Active Polls
- The home page displays all active polls
- See poll details, time remaining, and current results
- Click "Vote Now" to participate in a poll

### 3. Create a Poll

#### Option A: Use Poll Templates
- Navigate to "Create Poll"
- Click "Quick Start Templates" to browse 15+ pre-built templates
- Use search or filter by category to find the perfect template
- Click "Use Template" to auto-fill the form
- Customize as needed and submit

#### Option B: Create from Scratch
- Navigate to "Create Poll"
- Fill in the poll title, description, and options (2-10 options)
- Set the duration in minutes
- Submit the transaction and wait for confirmation

### 4. Vote on Polls
- Click on any active poll to view details
- Select your preferred option
- Submit your vote (requires gas fee)
- View updated results immediately

### 5. Manage Your Polls
- Visit "My Polls" to see polls you've created
- View detailed statistics and results
- End active polls early if needed

### 6. Notification System
- **Notification Bell**: Click the notification icon in the top navigation
- **Real-time Updates**: Receive notifications for:
  - Successful poll creation
  - Vote confirmations
  - Poll ending notifications
  - Milestone achievements (when your polls reach vote targets)
- **Notification Management**: 
  - Filter notifications (All, Unread, Read)
  - Mark individual notifications as read
  - Clear all notifications
  - Unread count badge for quick reference

## 🏗 Project Structure

```
voting-dapp/
├── contracts/
│   └── VotingSystem.sol          # Main smart contract
├── scripts/
│   └── deploy.js                 # Deployment script
├── test/
│   └── VotingSystem.test.js      # Contract tests
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       │   ├── Navbar.js              # Navigation component
│       │   ├── TemplateSelector.js    # Poll template selector
│       │   ├── NotificationPanel.js   # Notification management UI
│       │   ├── CategoryBadge.js       # Category display component
│       │   └── PollAnalytics.js       # Analytics dashboard
│       ├── contexts/
│       │   ├── Web3Context.js         # Web3 state management
│       │   ├── NotificationContext.js # Notification system
│       │   └── DemoWalletContext.js   # Demo mode functionality
│       ├── pages/
│       │   ├── Home.js                # Home page with active polls
│       │   ├── CreatePoll.js          # Poll creation with templates
│       │   ├── PollDetail.js          # Individual poll view
│       │   ├── MyPolls.js             # User's created polls
│       │   ├── Profile.js             # User profile and statistics
│       │   └── Analytics.js           # Voting analytics page
│       ├── contracts/
│       │   ├── VotingSystem.json      # Contract ABI
│       │   └── deployment.json        # Deployment info
│       └── App.js                     # Main app component
├── hardhat.config.js             # Hardhat configuration
└── package.json                  # Project dependencies
```

## 🔐 Smart Contract Details

### VotingSystem.sol

The main smart contract includes:

- **Poll Creation**: `createPoll(title, description, options, duration)`
- **Voting**: `vote(pollId, optionIndex)`
- **Poll Management**: `endPoll(pollId)`
- **Data Retrieval**: Various getter functions for polls and results

### Key Features:
- **Access Control**: Only poll creators or contract owner can end polls
- **Reentrancy Protection**: Uses OpenZeppelin's ReentrancyGuard
- **Event Logging**: Comprehensive event emission for frontend integration
- **Input Validation**: Robust validation for all user inputs

## 🔧 Configuration

### Hardhat Configuration
The `hardhat.config.js` file includes:
- Solidity compiler version 0.8.20
- Local network configuration
- Gas optimization settings

### Frontend Configuration
- React Router for navigation
- Ethers.js for blockchain interaction
- Tailwind CSS for styling
- Toast notifications for user feedback

## 🚨 Security Considerations

- **One Vote Per Address**: Each address can only vote once per poll
- **Time-based Expiration**: Polls automatically expire after the specified duration
- **Access Control**: Only authorized users can end polls
- **Input Validation**: All inputs are validated both on frontend and smart contract
- **Reentrancy Protection**: Smart contract uses OpenZeppelin's security patterns

## 🐛 Troubleshooting

### Common Issues:

1. **MetaMask Connection Issues**
   - Ensure MetaMask is installed and unlocked
   - Check that you're connected to the correct network (Hardhat Local)
   - Try refreshing the page and reconnecting

2. **Transaction Failures**
   - Ensure you have sufficient ETH for gas fees
   - Check that the poll is still active
   - Verify you haven't already voted on the poll

3. **Contract Not Found**
   - Ensure the Hardhat node is running
   - Verify the contract was deployed successfully
   - Check that `deployment.json` exists in `frontend/src/contracts/`

4. **Frontend Build Issues**
   - Clear node_modules and reinstall dependencies
   - Ensure all required files are present
   - Check for any missing imports or typos

## 📈 Future Enhancements

### Planned Features
- **IPFS Integration**: Store poll metadata on IPFS for true decentralization
- **Token-based Voting**: Implement weighted voting based on token holdings
- **Delegation**: Allow users to delegate their voting power
- **Multi-chain Support**: Deploy on multiple blockchain networks (Polygon, BSC, etc.)
- **Mobile App**: React Native mobile application
- **Real-time Vote Streaming**: WebSocket integration for live vote updates
- **Advanced Poll Types**: Ranked choice voting, quadratic voting
- **Social Features**: Poll sharing, comments, and discussions

### Recently Implemented ✅
- **Poll Templates**: 15+ pre-built templates across multiple categories
- **Advanced Template System**: Search and filter functionality
- **Real-time Notifications**: Comprehensive notification system
- **Demo Mode**: Test functionality without blockchain transactions
- **Enhanced Analytics**: Detailed voting statistics and insights
- **Modern UI Components**: Improved user experience with Lucide icons

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- OpenZeppelin for secure smart contract libraries
- Hardhat team for the excellent development framework
- React team for the powerful frontend framework
- Ethereum community for the decentralized infrastructure

---

**Happy Voting! 🗳️**

For questions or support, please open an issue in the repository.