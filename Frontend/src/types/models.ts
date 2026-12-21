export type UserRole = 'user' | 'admin';

export interface User {
    id: string;
    email: string;
    role: UserRole;
    wallet_balance: number;
}

export interface Product {
    _id: string;
    name: string;
    category: string;
    price: number;
    stock: number;
    imageUrl: string;
}

export interface CartItem {
    productId: Product | string;
    quantity: number;
}

export interface Cart {
    userId: string;
    items: CartItem[];
}

export interface ShoppingHistoryItem {
    productId: Product | string;
    name: string;
    priceAtPurchase: number;
    quantity: number;
}

export interface ShoppingHistoryRecord {
    _id: string;
    userId: string;
    items: ShoppingHistoryItem[];
    totalAmount: number;
    createdAt: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}

export interface WalletResponse {
    userId: string;
    wallet_balance: number;
}

export interface CheckoutResponse {
    totalAmount: number;
    remainingBalance: number;
}