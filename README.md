# 🤖 AI-Powered POS & Business Intelligence Platform

A comprehensive Point of Sale (POS) system with AI-driven business insights for restaurants, retail shops, and various business types. Built with Next.js, React, Node.js, and PostgreSQL.

## ✨ Features

### 🏪 Core POS Features
- **Fast Billing Interface**: Touch-friendly UI with category/variant support
- **Multi-Payment Support**: Cash, Card, UPI, Wallet payments
- **Receipt Management**: Custom receipts with logo, QR codes, and footer
- **Discounts & Coupons**: Flexible discount system with promo codes
- **Offline Mode**: Offline billing with automatic cloud sync
- **Split Billing**: Split payments across multiple methods

### 🍽️ Restaurant Mode
- **Table Management**: Visual table layout with real-time status
- **Order Tracking**: Dine-in, takeaway, and delivery management
- **Kitchen Display**: Multi-printer setup for kitchen/bar
- **Menu Builder**: Customizable menu with add-ons and variants
- **QR Digital Menu**: Customer-facing digital menu via QR code
- **Waiter Reports**: Staff and table-wise sales summaries

### 🛒 Retail Mode
- **Barcode Scanning**: Quick product lookup via barcode
- **Inventory Management**: Batch tracking, expiry alerts, low-stock notifications
- **Purchase Management**: Supplier management and purchase orders
- **GST Billing**: Tax-compliant invoice generation
- **Returns & Refunds**: Easy returns processing with stock restoration
- **Loyalty Rewards**: Customer loyalty points system

### 🧠 AI Business Assistant
- **Real-time Dashboard**: Sales analytics with beautiful charts
- **Demand Forecasting**: AI-powered sales predictions
- **Trend Analysis**: Identify patterns and peak hours
- **Smart Restock Suggestions**: AI-driven inventory recommendations
- **Performance Insights**: Product performance analytics
- **Business Intelligence**: Actionable insights for growth

## 🏗️ Architecture

```
├── frontend/               # Next.js React application
│   ├── app/               # Next.js app directory
│   ├── components/        # React components
│   ├── lib/              # API client and utilities
│   └── styles/           # Global styles
├── backend/               # Node.js Express server
│   ├── routes/           # API endpoints
│   ├── middleware/       # Express middleware
│   └── utils/            # Helper functions
└── mobile/               # React Native app (structure ready)
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 14+
- Git

### Installation

1. **Clone the repository**:
```bash
git clone <repository-url>
cd ai-pos-platform
```

2. **Setup Backend**:
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run dev
```

3. **Setup Frontend**:
```bash
cd frontend
npm install
npm run dev
```

4. **Access the application**:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## 📊 Database Schema

The platform includes comprehensive database tables:
- **users**: User authentication and roles
- **businesses**: Business profiles and settings
- **products**: Product catalog with variants
- **orders**: Order management and tracking
- **inventory_batches**: Batch and expiry tracking
- **tables**: Restaurant table management
- **customers**: Customer loyalty and analytics
- **ai_insights**: AI-generated business insights

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **UI Library**: React 18
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **Real-time**: Socket.io Client

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: pg (node-postgres)
- **Authentication**: JWT + bcryptjs
- **Real-time**: Socket.io
- **Scheduling**: node-cron

## 📱 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new business
- `POST /api/auth/login` - User login

### Products
- `GET /api/products` - Get all products
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `GET /api/products/low-stock` - Get low stock items

### Orders
- `GET /api/orders` - Get orders
- `POST /api/orders` - Create order
- `PUT /api/orders/:id/status` - Update order status
- `POST /api/orders/:id/refund` - Process refund

### Analytics
- `GET /api/analytics/dashboard` - Dashboard statistics
- `GET /api/analytics/sales-trend` - Sales trend data

### AI Insights
- `GET /api/ai/insights` - Get AI-generated insights
- `GET /api/ai/restock-suggestions` - Smart restock recommendations

## 🔐 Environment Variables

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### Backend (.env)
```env
DATABASE_URL=postgresql://user:password@localhost:5432/pos_db
JWT_SECRET=your-secret-key-here
PORT=3001
NODE_ENV=development
```

## 🚀 Deployment

### Deploy to Vercel (Frontend)
```bash
vercel deploy --prod
```

### Deploy Backend
- Use Railway, Render, or AWS
- Set up PostgreSQL database
- Configure environment variables
- Deploy Node.js application

## 🎨 UI Components

- **Dashboard**: Analytics overview with charts
- **POS Interface**: Fast billing with cart management
- **Product Management**: CRUD operations for products
- **Order Tracking**: Real-time order status updates
- **Table Layout**: Visual restaurant table management
- **Customer Portal**: Loyalty points and history
- **AI Insights**: Smart business recommendations

## 🔄 Real-time Features

The platform uses Socket.io for real-time updates:
- Order status changes broadcast to all connected clients
- Kitchen display updates automatically
- Table status synchronization
- Inventory alerts

## 📈 AI Capabilities

The AI assistant analyzes:
- Historical sales data
- Seasonal trends
- Product performance
- Peak business hours
- Customer behavior
- Inventory turnover

And provides:
- Revenue forecasting
- Demand predictions
- Restock recommendations
- Performance alerts
- Business optimization tips

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and feature requests, please use the GitHub issues page.

---

Built with ❤️ using AI-powered development