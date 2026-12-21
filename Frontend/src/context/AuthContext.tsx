import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { User } from '../types/models';

interface AuthContextType {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isAdmin: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string) => Promise<void>;
    logout: () => void;
    refreshWallet: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    useEffect(() => {
        const savedToken = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');

        if (!savedToken || !savedUser) {
            setIsLoading(false);
            return;
        }

        try {
            const parsedUser = JSON.parse(savedUser) as User;
            setToken(savedToken);
            setUser(parsedUser);

            fetch('http://localhost:3000/wallet', {
                headers: { Authorization: `Bearer ${savedToken}` },
            })
                .then((res) => (res.ok ? res.json() : null))
                .then((data) => {
                    if (data && typeof data.wallet_balance === 'number') {
                        const syncedUser: User = {
                            ...parsedUser,
                            wallet_balance: data.wallet_balance,
                        };
                        localStorage.setItem('user', JSON.stringify(syncedUser));
                        setUser(syncedUser);
                    }
                })
                .catch((err) => console.error('Wallet sync failed:', err))
                .finally(() => setIsLoading(false));
        } catch {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setToken(null);
            setUser(null);
            setIsLoading(false);
        }
    }, []);

    const login = async (email: string, password: string) => {
        const res = await fetch('http://localhost:3000/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });

        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || 'Login failed');
        }

        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setToken(data.token);
        setUser(data.user);
    };

    const register = async (email: string, password: string) => {
        const res = await fetch('http://localhost:3000/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });

        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || 'Registration failed');
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
    };

    const refreshWallet = async () => {
        if (!token || !user) return;

        const res = await fetch('http://localhost:3000/wallet', {
            headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || 'Failed to refresh wallet');
        }

        const updatedUser: User = { ...user, wallet_balance: data.wallet_balance };

        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
    };

    const isAuthenticated = Boolean(token && user); // as long as the two of them are true = "isAuthenticated" is true
    const isAdmin = user?.role === 'admin';

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isAuthenticated,
                isAdmin,
                isLoading,
                login,
                register,
                logout,
                refreshWallet,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');
    return context;
}