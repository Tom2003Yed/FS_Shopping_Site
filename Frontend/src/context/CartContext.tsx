import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { Product } from '../types/models';
import { useAuth } from './AuthContext';

export interface CartItem {
    productId: Product;
    quantity: number;
}

interface CartContextType {
    items: CartItem[];
    isLoading: boolean;
    totalItems: number;
    totalPrice: number;
    fetchCart: () => Promise<void>;
    addItem: (productId: string, quantity?: number) => Promise<void>;
    updateQuantity: (productId: string, quantity: number) => Promise<void>;
    removeItem: (productId: string) => Promise<void>;
    clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
    const { token, isAuthenticated, handleUnauthorized } = useAuth();
    const [items, setItems] = useState<CartItem[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    function throwIfUnauthorized(res: Response, onUnauthorized: () => void) {
        if (res.status === 401) {
            onUnauthorized();
            throw new Error('Session expired. Please log in again.');
        }
    }

    const fetchCart = useCallback(async () => {
        if (!token || !isAuthenticated) {
            setItems([]);
            return;
        }

        setIsLoading(true);
        try {
            const res = await fetch('http://localhost:3000/cart', {
                headers: { Authorization: `Bearer ${token}` },
            });
            throwIfUnauthorized(res, handleUnauthorized);
            const data = await res.json(); // data = cart
            if (!res.ok) {
                throw new Error(data.message || 'Failed to fetch cart');
            }
            setItems(Array.isArray(data.items) ? data.items : []);
        } catch (err) {
            console.error('Fetch cart failed:', err);
        } finally {
            setIsLoading(false);
        }
    }, [token, isAuthenticated, handleUnauthorized]);

    useEffect(() => {
        fetchCart();
    }, [fetchCart]);

    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = items.reduce(
        (sum, item) => sum + item.productId.price * item.quantity, 0
    );

    const addItem = useCallback(
        async (productId: string, quantity = 1) => {
            if (!token) return;
            setIsLoading(true);
            try {
                const res = await fetch('http://localhost:3000/cart/items', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ productId, quantity }),
                });
                throwIfUnauthorized(res, handleUnauthorized);
                const data = await res.json();
                if (!res.ok) {
                    throw new Error(data.message || 'Failed to add item');
                }
                setItems(Array.isArray(data.cart?.items) ? data.cart.items : []);
            } finally {
                setIsLoading(false);
            }
        },
        [token, handleUnauthorized]
    );

    const updateQuantity = useCallback(
        async (productId: string, quantity: number) => {
            if (!token) return;
            setIsLoading(true);
            try {
                const res = await fetch(`http://localhost:3000/cart/items/${productId}`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ quantity }),
                });
                throwIfUnauthorized(res, handleUnauthorized);
                const data = await res.json();
                if (!res.ok) {
                    throw new Error(data.message || 'Failed to update quantity');
                }
                setItems(Array.isArray(data.cart?.items) ? data.cart.items : []);
            } finally {
                setIsLoading(false);
            }
        },
        [token, handleUnauthorized]
    );

    const removeItem = useCallback(
        async (productId: string) => {
            if (!token) return;
            setIsLoading(true);
            try {
                const res = await fetch(`http://localhost:3000/cart/items/${productId}`, {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${token}` },
                });
                throwIfUnauthorized(res, handleUnauthorized);
                const data = await res.json();
                if (!res.ok) {
                    throw new Error(data.message || 'Failed to remove item');
                }
                setItems(Array.isArray(data.cart?.items) ? data.cart.items : []);
            } finally {
                setIsLoading(false);
            }
        },
        [token, handleUnauthorized]
    );

    const clearCart = useCallback(async () => {
        if (!token) return;
        setIsLoading(true);
        try {
            const res = await fetch('http://localhost:3000/cart', {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });
            throwIfUnauthorized(res, handleUnauthorized);
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || 'Failed to clear cart');
            }
            setItems(Array.isArray(data.cart?.items) ? data.cart.items : []);
        } finally {
            setIsLoading(false);
        }
    }, [token, handleUnauthorized]);

    return (
        <CartContext.Provider
            value={{
                items,
                isLoading,
                totalItems,
                totalPrice,
                fetchCart,
                addItem,
                updateQuantity,
                removeItem,
                clearCart,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
}