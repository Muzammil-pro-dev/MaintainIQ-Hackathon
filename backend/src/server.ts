import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();
import assetRoutes from './routes/assetRoutes';
import aiRoutes from './routes/aiRoutes';
import publicRoutes from './routes/publicRoutes';
import technicianRoutes from './routes/technicianRoutes';


const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use('/api/ai', aiRoutes);
app.use('/api/assets', assetRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/technician', technicianRoutes);

// Database Connection
mongoose.connect(process.env.MONGO_URI || '')
    .then(() => console.log('MongoDB connected successfully.'))
    .catch((err) => console.error('Database connection error:', err));

// Basic Route for testing
app.get('/', (req, res) => {
    res.send('MaintainIQ API Backend running smoothly.');
});

// Server Listen
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});