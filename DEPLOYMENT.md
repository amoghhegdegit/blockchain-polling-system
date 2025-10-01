# Deployment Guide

## 🚀 GitHub Upload

### 1. Initialize Git Repository
```bash
git init
git add .
git commit -m "Initial commit: Decentralized Voting System with Templates and Notifications"
```

### 2. Create GitHub Repository
1. Go to [GitHub](https://github.com) and create a new repository
2. Name it: `decentralized-voting-system` or similar
3. Don't initialize with README (we already have one)

### 3. Connect and Push
```bash
git remote add origin https://github.com/yourusername/decentralized-voting-system.git
git branch -M main
git push -u origin main
```

## 🌐 Production Deployment

### Frontend Deployment (Vercel/Netlify)

#### Vercel Deployment
1. Install Vercel CLI: `npm i -g vercel`
2. In the frontend directory: `vercel`
3. Follow the prompts
4. Set build command: `npm run build`
5. Set output directory: `build`

#### Netlify Deployment
1. Build the frontend: `cd frontend && npm run build`
2. Drag the `build` folder to Netlify
3. Or connect GitHub repository for automatic deployments

### Smart Contract Deployment

#### Testnet Deployment (Sepolia)
1. Get Sepolia ETH from faucet
2. Update `.env` with your private key and Infura project ID
3. Deploy: `npx hardhat run scripts/deploy.js --network sepolia`

#### Mainnet Deployment
1. Ensure sufficient ETH for gas fees
2. Update `.env` with mainnet configuration
3. Deploy: `npx hardhat run scripts/deploy.js --network mainnet`

## 📋 Pre-deployment Checklist

- [ ] All tests passing: `npx hardhat test`
- [ ] Frontend builds successfully: `cd frontend && npm run build`
- [ ] Environment variables configured
- [ ] Smart contract verified on Etherscan
- [ ] README.md updated with live demo links
- [ ] Security audit completed (for mainnet)

## 🔧 Environment Configuration

### Frontend Environment Variables
Create `frontend/.env`:
```env
REACT_APP_NETWORK_NAME=Sepolia
REACT_APP_NETWORK_ID=11155111
REACT_APP_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
```

### Backend Environment Variables
Create `.env` in root:
```env
PRIVATE_KEY=your_private_key_here
INFURA_PROJECT_ID=your_infura_project_id
ETHERSCAN_API_KEY=your_etherscan_api_key
```

## 🎯 Post-deployment

1. Update README with live demo links
2. Test all functionality on deployed version
3. Monitor for any issues
4. Set up analytics (optional)
5. Share with community!

## 📊 Monitoring

- Monitor gas usage and optimize if needed
- Track user engagement and poll creation
- Monitor for any smart contract issues
- Keep dependencies updated

---

**Happy Deploying! 🚀**