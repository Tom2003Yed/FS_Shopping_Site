import express, { Express, Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv'
import { checkPostgresConnection, usersPool } from './postgres';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import cors from 'cors';

dotenv.config();

const PORT = process.env.PORT || 3000;
const app: Express = express();

app.use(express.json());

app.use(cors({
    origin: 'http://localhost:5173',
}));



const mongoUri = process.env.MONGO_URI;
if (!mongoUri) {
    throw new Error('MONGO_URI is missing!');
}

const JWT = process.env.JWT_SECRET;
if (!JWT) {
    throw new Error('JWT_SECRET is missing!');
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



const cartSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true },
    userEmail: String,
    items: [
        {
            productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
            quantity: { type: Number, required: true, min: 1 }
        }
    ]
}, {
    timestamps: true
});

const CartModel = mongoose.model('Cart', cartSchema);



const shoppingHistorySchema = new mongoose.Schema({
    userId: { type: String, required: true },
    userEmail: String,
    items: [
        {
            productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
            name: { type: String, required: true },
            priceAtPurchase: { type: Number, required: true },
            quantity: { type: Number, required: true, min: 1 }
        }
    ],
    totalAmount: { type: Number, required: true }
}, {
    timestamps: true
});

const ShoppingHistoryModel = mongoose.model('shoppingHistory', shoppingHistorySchema);



interface JwtPayload {
    userId: string;
    role: string;
}

declare global {
    namespace Express {
        interface Request {
            user?: JwtPayload;
        }
    }
}



const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.split(' ')[1]
        : null;

    if (!token) {
        return res.status(401).json({ message: 'Access token is missing' });
    };

    try {
        const decoded = jwt.verify(token, JWT) as JwtPayload;
        req.user = decoded;
        next();
    } catch (err) {
        console.error('Error in authenticateToken function', err);
        return res.status(401).json({ message: 'Invalid or expired token' });
    };
};

const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
    }
    next();
};







app.post('/products/group', authenticateToken, requireAdmin, async (req, res) => {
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

app.post('/products', authenticateToken, requireAdmin, async (req, res) => {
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

app.patch('/products/group', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { filter, update } = req.body;

        if (!filter || !update) {
            return res.status(400).json({ message: 'Both filter and update are required' });
        }

        const updateProducts = await ProductModel.updateMany(
            filter,
            { $set: update },
            { runValidators: true }
        );
        res.json({
            matchedCount: updateProducts.matchedCount,
            modifiedCount: updateProducts.modifiedCount
        });
    } catch (err: any) {
        if (err.name === 'ValidationError' || err.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid update data' });
        }
        console.error('Error Updating many products in - PATCH/products/group:', err);
        res.status(500).json({ message: 'Failed to update many products' });
    }
})

app.patch('/products/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid ID format' });
        }

        const updatedProduct = await ProductModel.findByIdAndUpdate(
            id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!updatedProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json(updatedProduct);
    } catch (err: any) {
        if (err.name === 'ValidationError' || err.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid update data' });
        }
        console.error('Error Updating one product in - PATCH/products/:id:', err);
        res.status(500).json({ message: 'Failed to update one product' });
    }
})

app.delete('/products/group', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { filter } = req.body;
        if (!filter || !Object.keys(filter).length) {
            return res.status(400).json({ message: 'Filter is required' });
        }

        const deleteProducts = await ProductModel.deleteMany(filter);
        res.json({ message: 'Products deleted successfully', deleteProducts });
    } catch (err) {
        console.error('Error deleting many products in - DELETE/products/group:', err);
        res.status(500).json({ message: 'Failed to delete many products' });
    }
})

app.delete('/products/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid ID format' });
        }

        const deleteProduct = await ProductModel.findByIdAndDelete(id);

        if (!deleteProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({ message: 'Product deleted successfully', deleteProduct });
    } catch (err) {
        console.error('Error deleting one product in - DELETE/products/:id:', err);
        res.status(500).json({ message: 'Failed to delete one product' });
    }
})

app.get('/products/category/:category', async (req, res) => {
    try {
        const { category } = req.params;
        const foundProducts = await ProductModel.find({ category });

        if (foundProducts.length === 0) {
            return res.json({ message: 'No products in this category. check your category name or spelling' });
        }

        res.json(foundProducts);
    } catch (err) {
        console.error('Error fetching products by category in - GET/products/category/:category:', err);
        res.status(500).json({ message: 'Failed to fetch products by category' });
    }
})

app.get('/products/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid ID format' });
        }

        const foundProduct = await ProductModel.findById(id); // ProductModel.findOne({_id: id}) ...אותו דבר...

        if (!foundProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json(foundProduct);
    } catch (err) {
        console.error('Error fetching one product in - GET/products/:id:', err);
        res.status(500).json({ message: 'Failed to fetch one product' });
    }
})

app.get('/products', async (req, res) => {
    try {
        const products = await ProductModel.find();
        res.json(products);
    } catch (err) {
        console.error('Error fetching products in - GET/products:', err);
        res.status(500).json({ message: 'Failed to fetch products' });
    }
})







app.post('/auth/register', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'email and password are required' });
        };

        const existingUser = await usersPool.query(
            'SELECT id FROM users WHERE email = $1',
            [email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({ message: 'User with this email already exists' });
        };

        const passwordHash = await bcrypt.hash(password, 10);

        const createdUser = await usersPool.query(
            `INSERT INTO users (email, password_hash)
     VALUES ($1, $2)
     RETURNING id, email, role, wallet_balance, created_at`,
            [email, passwordHash]
        );
        return res.status(201).json({
            message: 'User registered successfully',
            user: createdUser.rows[0]
        });
    } catch (err) {
        console.error('Error in - POST/auth/register:', err);
        res.status(500).json({ message: 'Failed to register user' });
    };
})

app.post('/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        };

        const result = await usersPool.query(
            'SELECT id, email, password_hash, role, wallet_balance FROM users WHERE email = $1',
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ message: 'Invalid email or password' });
        };

        const user = result.rows[0];

        const passwordMatch = await bcrypt.compare(password, user.password_hash);

        if (!passwordMatch) {
            return res.status(401).json({ message: 'Incorrect password' });
        };

        const token = jwt.sign(
            { userId: user.id, role: user.role },
            JWT,
            { expiresIn: '1d' }
        );

        const { password_hash, ...safeUser } = user; // named "safeUser" only to separate "password_hash"

        res.json({
            message: 'Login successful',
            token,
            user: safeUser
        });
    } catch (err) {
        console.error('Error in - POST/auth/login', err);
        res.status(500).json({ message: 'Failed to login user' });
    };
})







app.get('/wallet', authenticateToken, async (req, res) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        };

        const result = await usersPool.query(
            'SELECT id, wallet_balance FROM users WHERE id = $1',
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        };

        res.json({
            userId: result.rows[0].id,
            wallet_balance: Number(result.rows[0].wallet_balance)
        });
    } catch (err) {
        console.error('Error fetching wallet in - GET/wallet:', err);
        res.status(500).json({ message: 'Failed to fetch wallet balance' });
    }
})

app.post('/wallet/deposit', authenticateToken, async (req, res) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const result = await usersPool.query(
            `UPDATE users
            SET wallet_balance = wallet_balance + 100
            WHERE id = $1
            RETURNING id, wallet_balance`,
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({
            userId: result.rows[0].id,
            wallet_balance: Number(result.rows[0].wallet_balance)
        });
    } catch (err) {
        console.error('Error depositing to wallet in - POST/wallet/deposit:', err);
        res.status(500).json({ message: 'Failed to deposit to wallet' });
    }
})







app.get('/cart', authenticateToken, async (req, res) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const cart = await CartModel.findOne({ userId }).populate('items.productId');

        if (!cart) {
            return res.json({ userId, items: [] });
        }

        res.json(cart);
    } catch (err) {
        console.error('Error fetching cart in - GET/cart:', err);
        res.status(500).json({ message: 'Failed to fetch cart' });
    }
});

app.post('/cart/items', authenticateToken, async (req, res) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const { productId, quantity = 1 } = req.body;

        if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({ message: 'Valid productId is required' });
        }

        if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({ message: 'Quantity must be an integer of at least 1' });
        }

        const product = await ProductModel.findById(productId);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        let cart = await CartModel.findOne({ userId });

        const existingItem = cart?.items.find(
            (item) => item.productId.toString() === productId
        );

        const newQuantity = existingItem ? existingItem.quantity + quantity : quantity;

        if (newQuantity > product.stock) {
            return res.status(400).json({ message: 'Requested quantity exceeds available stock' });
        }

        const { rows } = await usersPool.query(
            'SELECT email FROM users WHERE id = $1',
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const userEmail = rows[0].email;

        if (!cart) {
            cart = new CartModel({ userId, userEmail, items: [] });
        }

        if (existingItem) {
            existingItem.quantity = newQuantity;
        } else {
            cart.items.push({ productId, quantity }); // new item
        }

        await cart.save();
        await cart.populate('items.productId');

        res.json({
            message: 'Success',
            cart
        });
    } catch (err) {
        console.error('Error adding item in - POST /cart/items:', err);
        res.status(500).json({ message: 'Failed to add item to cart' });
    }
});

app.patch('/cart/items/:productId', authenticateToken, async (req, res) => {
    try {
        const { productId } = req.params;
        if (typeof productId !== 'string' || !mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({ message: 'Valid productId is required' });
        }

        const { quantity } = req.body;

        if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({ message: 'Quantity must be an integer of at least 1' });
        }

        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const existingProduct = await ProductModel.findById(productId);
        if (!existingProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }

        const userCart = await CartModel.findOne({ userId });
        if (!userCart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        const foundItem = userCart.items.find(
            (item) => item.productId.toString() === productId
        );
        if (!foundItem) {
            return res.status(404).json({ message: 'Item not found in cart' });
        }

        if (quantity > foundItem.quantity && quantity > existingProduct.stock) {
            return res.status(400).json({ message: 'Requested quantity exceeds available stock' });
        }

        foundItem.quantity = quantity;

        await userCart.save();
        await userCart.populate('items.productId');

        res.json({
            message: 'Item quantity updated',
            cart: userCart,
        });
    } catch (err) {
        console.error('Error updating item in - PATCH /cart/items/:productId:', err);
        res.status(500).json({ message: 'Failed to update item on cart' });
    }
})

app.delete('/cart/items/:productId', authenticateToken, async (req, res) => {
    try {
        const { productId } = req.params;
        if (typeof productId !== 'string' || !mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({ message: 'Valid productId is required' });
        }

        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const userCart = await CartModel.findOne({ userId });
        if (!userCart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        const itemExists = userCart.items.some(
            (item) => item.productId.toString() === productId
        );
        if (!itemExists) {
            return res.status(404).json({ message: 'Item not found in cart' });
        }

        userCart.items = userCart.items.filter(
            (item) => item.productId.toString() !== productId
        ) as typeof userCart.items; // from cartSchema

        await userCart.save();
        await userCart.populate('items.productId');

        res.json({
            message: 'Item removed from cart successfully',
            cart: userCart,
        });
    } catch (err) {
        console.error('Error removing item in - DELETE /cart/items/:productId:', err);
        res.status(500).json({ message: 'Failed to remove item from cart' });
    }
});

app.delete('/cart', authenticateToken, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const userCart = await CartModel.findOne({ userId });
        if (!userCart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        userCart.items.splice(0);

        await userCart.save();

        res.json({
            message: 'Cart cleared successfully',
            cart: userCart
        })
    } catch (err) {
        console.error('Error removing itemsin cart in - DELETE /cart:', err);
        res.status(500).json({ message: 'Failed to empty cart' });
    }
})

app.post('/cart/checkout', authenticateToken, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const cart = await CartModel.findOne({ userId }).populate('items.productId');
        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ message: 'Cart is empty' });
        }

        let totalAmount = 0;
        for (const item of cart.items) {
            const product = item.productId as any;
            if (!product) {
                return res.status(404).json({ message: 'Product not found' });
            }
            if (item.quantity > product.stock) {
                return res.status(400).json({ message: 'Requested quantity exceeds available stock' });
            }

            totalAmount += product.price * item.quantity;
        }

        const userResult = await usersPool.query(
            'SELECT id,email, wallet_balance FROM users WHERE id = $1',
            [userId]
        );
        if (userResult.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const currentBalance = Number(userResult.rows[0].wallet_balance);
        if (currentBalance < totalAmount) {
            return res.status(400).json({ message: 'Insufficient wallet balance' });
        }

        const updatedWallet = await usersPool.query(
            `UPDATE users
            SET wallet_balance = wallet_balance - $2
            WHERE id = $1
            RETURNING id, wallet_balance`,
            [userId, totalAmount]
        );

        for (const item of cart.items) {
            const product = item.productId as any;
            await ProductModel.findByIdAndUpdate(
                product._id,
                { $inc: { stock: -item.quantity } }
            );
        } // (Updating products collection)

        const historyItems = cart.items.map((item) => {
            const product = item.productId as any;
            return {
                productId: product._id,
                name: product.name,
                priceAtPurchase: product.price,
                quantity: item.quantity
            }
        })

        cart.items.splice(0); // emptying the cart
        await cart.save();

        await ShoppingHistoryModel.create({
            userId,
            userEmail: userResult.rows[0].email,
            items: historyItems,
            totalAmount
        });

        res.json({
            message: 'Checkout completed successfully',
            totalAmount,
            remainingBalance: Number(updatedWallet.rows[0].wallet_balance)
        });
    } catch (err) {
        console.error('Error checking out cart in - POST /cart/checkout:', err);
        res.status(500).json({ message: 'Failed to checkout cart' });
    }
})







app.get('/shopping-history', authenticateToken, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const history = await ShoppingHistoryModel.find({ userId }).sort({ createdAt: -1 });
        res.json({ history });
    } catch (err) {
        console.error('Error fetching shopping history in - GET /shopping-history:', err);
        res.status(500).json({ message: 'Failed to fetch shopping history' });
    }
})



const startServer = async (): Promise<void> => {
    try {
        await checkPostgresConnection();
        await connectDB(mongoUri);

        app.listen(PORT, () => {
            setTimeout(() => {
                console.log(`Server is Running on port ${PORT}`);
            }, 700);
        })
    } catch (err) {
        console.log('Failed to start server:', err);
        throw err;
    }
}

startServer();