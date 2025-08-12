import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import http from 'http';
import { Server as IOServer } from 'socket.io';
import mongoose from 'mongoose';
import cors from 'cors';
import ordersRouter from './routes/orders.js';
import authRouter from './routes/auth.js';

const app = express();
const server = http.createServer(app);
const io = new IOServer(server, {
  cors: { origin: '*' } // in production, set allowed origin(s)
});

// make io available to routes via app.locals
app.locals.io = io;

app.use(cors());
app.use(express.json());

// routes
app.use('/api/auth', authRouter);
app.use('/api/orders', ordersRouter);

// basic health
app.get('/', (req, res) => res.send('Restaurant backend running'));

// connect mongoose
const MONGO_URI = process.env.MONGO_URI;
mongoose.connect(MONGO_URI, {
  // mongoose v7 defaults are fine; you can set options if needed
})
.then(() => {
  console.log('MongoDB connected');
})
.catch(err => {
  console.error('MongoDB connection error:', err);
});

// socket.io connection
io.on('connection', socket => {
  console.log('Socket connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('Socket disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server listening on ${PORT}`));
