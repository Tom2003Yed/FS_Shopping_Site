import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom';
import type { Product } from '../types/models';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

type Category = "milk" | "meat" | "vegetables" | "fruits";

type CategoryPageProps = {
    category: Category;
};

function BackToHomeLink() {
    return (
        <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-slate-900"
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
            >
                <path d="M19 12H5" />
                <path d="M12 19l-7-7 7-7" />
            </svg>
            <span>BACK</span>
        </Link>
    );
}

function CategoryPage({ category }: CategoryPageProps) {
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [cartMessage, setCartMessage] = useState<string | null>(null);
    const [pendingProductId, setPendingProductId] = useState<string | null>(null);

    const { isAuthenticated, user } = useAuth();
    const { items, addItem, updateQuantity, removeItem } = useCart();

    const handleAddToCart = async (productId: string) => {
        setCartMessage(null);
        if (!isAuthenticated) {
            setCartMessage("Please log in to add items to your cart.");
            return;
        }
        setPendingProductId(productId);
        try {
            await addItem(productId, 1);
        } catch (err) {
            setCartMessage(err instanceof Error ? err.message : "Failed to add item to cart.");
        } finally {
            setPendingProductId(null);
        }
    };

    const handleChangeQuantity = async (productId: string, nextQuantity: number) => {
        setCartMessage(null);
        setPendingProductId(productId);
        try {
            if (nextQuantity <= 0) {
                await removeItem(productId);
            } else {
                await updateQuantity(productId, nextQuantity);
            }
        } catch (err) {
            setCartMessage(err instanceof Error ? err.message : "Failed to update quantity.");
        } finally {
            setPendingProductId(null);
        }
    };

    useEffect(() => {
        const fetchProducts = async () => {
            setError(null);
            try {
                const res = await fetch(`http://localhost:3000/products/category/${category}`);
                const data = await res.json();
                if (!res.ok) throw new Error(data.message || "Failed to fetch products");
                setProducts(Array.isArray(data) ? data : []);
            } catch (err) {
                setError(err instanceof Error ? err.message : "Failed to fetch products");
            } finally {
                setIsLoading(false);
            }
        };
        fetchProducts();
    }, [category]);

    if (isLoading) {
        return (
            <div className="mx-auto max-w-5xl space-y-4 p-6 text-sm text-slate-500">
                <BackToHomeLink />
                <div>Loading...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="mx-auto max-w-5xl space-y-4 p-6 text-sm text-rose-700">
                <BackToHomeLink />
                <div>{error}</div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-5xl space-y-5 p-6 text-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <BackToHomeLink />
                {user && <p className="text-sm text-slate-600">Welcome, {user.email}</p>}
            </div>
            {cartMessage && <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700">{cartMessage}</p>}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                    <div key={product._id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div>
                            {product.imageUrl && <img src={product.imageUrl} alt={product.name} className="mb-3 h-40 w-full rounded-lg object-cover" />}
                            <h3 className="text-base font-medium text-slate-900">{product.name}</h3>
                            <p className="mt-1 text-sm text-slate-600">{product.price}$</p>
                        </div>
                        {(() => {
                            const cartItem = items.find((item) => item.productId?._id === product._id);
                            const isBusy = pendingProductId === product._id;

                            if (!cartItem) {
                                return (
                                    <button
                                        type="button"
                                        onClick={() => handleAddToCart(product._id)}
                                        disabled={!isAuthenticated || product.stock <= 0 || isBusy}
                                        className="mt-4 rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-medium text-slate-50 transition hover:bg-slate-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-rose-50 disabled:text-rose-700 disabled:opacity-80"
                                    >
                                        {product.stock <= 0 ? "Out of stock" : "Add to cart"}
                                    </button>
                                );
                            }

                            return (
                                <div className="mt-4 flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => handleChangeQuantity(product._id, cartItem.quantity - 1)}
                                        disabled={isBusy}
                                        className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        -
                                    </button>
                                    <input
                                        type="number"
                                        min={0}
                                        max={product.stock}
                                        key={cartItem.quantity}
                                        defaultValue={cartItem.quantity}
                                        disabled={isBusy}
                                        onBlur={(e) => {
                                            const parsed = Number(e.target.value);
                                            if (Number.isNaN(parsed)) return;
                                            const clamped = Math.min(Math.max(0, Math.trunc(parsed)), product.stock);
                                            handleChangeQuantity(product._id, clamped); // clamped = requested-quantity
                                        }}
                                        className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-center text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleChangeQuantity(product._id, cartItem.quantity + 1)}
                                        disabled={isBusy || cartItem.quantity >= product.stock}
                                        className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        +
                                    </button>
                                </div>
                            );
                        })()}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default CategoryPage