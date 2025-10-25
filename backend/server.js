const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./routes/auth');
const productsRoutes = require('./routes/products');
const ordersRoutes = require('./routes/orders');
const inventoryRoutes = require('./routes/inventory');
const analyticsRoutes = require('./routes/analytics');
const tablesRoutes = require('./routes/tables');
const customersRoutes = require('./routes/customers');
const aiRoutes = require('./routes/ai');

app.use('/api/auth', authRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/tables', tablesRoutes);
app.use('/api/customers', customersRoutes);
app.use('/api/ai', aiRoutes);

// Socket.io for real-time updates
io.on('connection', (socket) => {
  console.log('Client connected');

  socket.on('order_update', (data) => {
    io.emit('order_status_changed', data);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'POS Backend is running' });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = { io };
