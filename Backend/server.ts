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

app.get('/products', async (req, res) => {
    try {
        const products = await ProductModel.find();
        res.json(products);
    } catch (err) {
        console.error('Error fetching products in - GET/products:', err);
        res.status(500).json({ message: 'Failed to fetch products' });
    }
})

app.post('/products', async (req, res) => {
    try {
        const product = req.body;
        const newProduct = await ProductModel.create({
            name: product.name,
            category: product.category,
            price: product.price,
            stock: product.stock,
            imageUrl: product.imageUrl
        })
        res.json(newProduct);
    } catch (err) {
        console.error('Error creating product in - POST/products:', err)
        res.status(400).json({ message: 'Failed to create product' })
    }
})

app.post('/products/group', async (req, res) => {
    try {
        const products = req.body;
        if (!Array.isArray(products) || products.length === 0) {
            return res.status(400).json({ message: 'Expected a non-empty array of products!' });
        }
        const createdProducts = await ProductModel.insertMany(products);
        res.json({ newProducts: createdProducts, message: 'Success' });
    } catch (err) {
        console.error('Error creating product in - POST/products/group:', err)
        res.status(400).json({ message: 'Failed to create products' })
    }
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