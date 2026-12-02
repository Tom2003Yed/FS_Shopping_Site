import express, { Express } from 'express'
import mongoose from 'mongoose';
import dotenv from 'dotenv'

dotenv.config();

const PORT = process.env.PORT || 3000;
const app: Express = express();

app.use(express.json());

const mongoUri = process.env.MONGO_URI;
if (!mongoUri) {
    throw new Error('MONGO_URI is missing!');
}

const connectDB = async (uri: string): Promise<void> => {
    await mongoose.connect(uri);
    console.log('Connected to mongoose');
}

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    stock: { type: Number, required: true },
    imageUrl: { type: String, required: true }
}, {
    timestamps: true
})

const ProductModel = mongoose.model('Product', productSchema);

app.get('/check', (req, res) => {
    res.status(200).json({ ok: true, message: 'Server is working!' });
})

const startServer = async (): Promise<void> => {
    try {
        await connectDB(mongoUri);

        app.listen(PORT, () => {
            console.log(`Server is Running on port ${PORT}`);
        })
    } catch (err) {
        console.log('Failed to start server:', err);
        throw err;
    }
}

startServer();