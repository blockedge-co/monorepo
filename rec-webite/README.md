# TVER Token Website by BlockEdge

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)

## 🌱 Overview

TVER Token Website เป็นแพลตฟอร์มสำหรับ **Thailand Voluntary Emission Reduction (TVER) Token** ที่พัฒนาโดย BlockEdge เพื่อสนับสนุนเป้าหมาย Net Zero Carbon และเปิดใช้งานการซื้อขายพลังงานหมุนเวียนข้ามพรมแดน

### ✨ Key Features

- 🔗 **Blockchain Integration**: เชื่อมต่อกับ MetaMask และ Web3 wallets
- 📊 **Real-time Dashboard**: แสดงข้อมูลราคา TVER Token แบบเรียลไทม์
- 💰 **Trading Platform**: ซื้อขาย TVER Token ผ่านแพลตฟอร์ม
- 🎯 **Token Management**: ตรวจสอบยอดคงเหลือและจัดการ TVER Token
- 🔄 **Redeem System**: แลก TVER Token เป็น Thailand Voluntary Emission Reduction Certificate
- 📱 **Responsive Design**: รองรับการใช้งานบนทุกอุปกรณ์
- 🌙 **Dark/Light Theme**: สลับธีมได้ตามความต้องการ

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 15.2.4 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **State Management**: React Context API
- **Charts**: Recharts
- **Icons**: Lucide React

### Web3 Integration
- **Wallet Connection**: MetaMask
- **Blockchain**: Ethereum Compatible Networks

### Development Tools
- **Package Manager**: pnpm
- **Linting**: ESLint
- **Type Checking**: TypeScript

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- pnpm
- MetaMask browser extension

### Installation

1. **Clone the repository**
   ```bash
   git clone git@github.com:blockedge-co/tver-webite.git
cd tver-webite
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Run development server**
   ```bash
   pnpm dev
   ```

4. **Open in browser**
   ```
   http://localhost:3000
   ```

### Build for Production

```bash
# Build the application
pnpm build

# Start production server
pnpm start
```

## 📁 Project Structure

```
tver-webite/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard page
│   ├── buy-sell/          # Trading page
│   ├── wallet/            # Wallet management
│   ├── redeem/            # TVER redemption
│   ├── check/             # Balance checker
│   ├── whitepaper/        # Whitepaper page
│   └── architecture/      # Architecture documentation
├── components/            # Reusable React components
│   ├── ui/               # shadcn/ui components
│   └── wallet/           # Wallet-specific components
├── contexts/             # React Context providers
├── hooks/                # Custom React hooks
├── lib/                  # Utility functions
├── types/                # TypeScript type definitions
└── public/               # Static assets
```

## 🔧 Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server |
| `pnpm build` | Build for production |
| `pnpm start` | Start production server |
| `pnpm lint` | Run ESLint |

## 🌐 Pages & Features

### 🏠 Home Page
- แสดงข้อมูลภาพรวม TVER Token
- กราฟราคาแบบเรียลไทม์
- สถิติตลาด (Market Cap, Token Price, Max Supply)

### 📊 Dashboard
- ข้อมูลโปรเจกต์ที่ tokenized
- สถิติการ retire TVER
- ยอดคงเหลือในกระเป๋า

### 💱 Buy/Sell
- ซื้อขาย TVER Token
- แสดงราคาปัจจุบัน
- ประวัติการทำธุรกรรม

### 👛 Wallet
- เชื่อมต่อ MetaMask
- ตรวจสอบยอดคงเหลือ
- โอน TVER Token

### 🎯 Redeem
- แลก TVER Token เป็น Certificate
- ตรวจสอบสถานะการแลก

### 🔍 Check Balance
- ตรวจสอบยอดคงเหลือด้วย wallet address
- ไม่ต้องเชื่อมต่อ wallet

## 🔗 Web3 Integration

### Wallet Connection
```typescript
// ใช้ WalletContext สำหรับจัดการ wallet
const { walletAddress, isConnected, connectWallet, disconnectWallet } = useWallet()
```

### API Endpoints
- `/api/price` - ราคา TVER Token ปัจจุบัน
- `/api/tokens` - ข้อมูล token ทั้งหมด
- `/api/redeem` - การแลก TVER Token

## 🎨 UI Components

โปรเจกต์ใช้ **shadcn/ui** components:
- Button, Card, Dialog, Dropdown Menu
- Form, Input, Select, Tabs
- Toast, Tooltip, Navigation Menu
- และอื่นๆ อีกมากมาย

## 🔒 Security Best Practices

- ✅ ไม่เก็บ private keys ในโค้ด
- ✅ ใช้ environment variables สำหรับ sensitive data
- ✅ Validate input data ทุกครั้ง
- ✅ ใช้ HTTPS สำหรับ API calls
- ✅ Secure wallet connection patterns

## 🚀 Deployment

### Cloudflare Pages (Recommended)
1. Connect GitHub repository
2. Set build command: `pnpm build`
3. Set output directory: `out`
4. Deploy automatically on push

### Vercel
1. Import project from GitHub
2. Configure build settings
3. Deploy with zero configuration

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is proprietary software owned by BlockEdge.

## 📞 Support

สำหรับการสนับสนุนและข้อสงสัย:
- 📧 Email: support@blockedge.co
- 🌐 Website: [blockedge.co](https://blockedge.co)

---

**Built with ❤️ by BlockEdge Team**
