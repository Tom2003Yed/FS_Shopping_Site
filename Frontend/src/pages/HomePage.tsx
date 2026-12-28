import { useState, useEffect } from "react"
import { type Product } from "../types/models"
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function HomePage() {

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [cartMessage, setCartMessage] = useState<string | null>(null);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);

  const { isAuthenticated, user } = useAuth();
  const { addItem } = useCart();

  useEffect(() => {
    const fetchProducts = async () => {
      setError(null);
      try {
        const res = await fetch('http://localhost:3000/products');
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to fetch products');
        }
        setProducts(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch products');
      } finally {
        setIsLoading(false);
      }
    }
    fetchProducts();
  }, [])

  const handleAddToCart = async (productId: string) => {
    setCartMessage(null);
    setAddedProductId(null);
    if (!isAuthenticated) {
      setCartMessage("Please log in to add items to your cart.");
      return;
    }
    try {
      await addItem(productId);
      setAddedProductId(productId);
      setTimeout(() => setAddedProductId(null), 2000);
    } catch (err) {
      setCartMessage(err instanceof Error ? err.message : "Failed to add item to cart.");
    }
  };

  if (isLoading) {
    return <div className="mx-auto max-w-5xl p-6 text-sm text-slate-500">Loading...</div>
  }

  if (error) {
    return <div className="mx-auto max-w-5xl p-6 text-sm text-rose-700">{error}</div>
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5 p-6 text-slate-800">
      {user && <p className="text-sm text-slate-600">Welcome, {user.email}</p>}
      {cartMessage && <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700">{cartMessage}</p>}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <div key={product._id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div>
              <h3 className="text-base font-medium text-slate-900">{product.name}</h3>
              <p className="mt-1 text-sm text-slate-600">{product.price}$</p>
            </div>
            <button
              onClick={() => handleAddToCart(product._id)}
              disabled={!isAuthenticated || product.stock <= 0}
              className="mt-4 rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-medium text-slate-50 transition hover:bg-slate-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-rose-50 disabled:text-rose-700 disabled:opacity-80"
            >
              {product.stock <= 0
                ? "Out of stock"
                : addedProductId === product._id
                  ? "Added!"
                  : "Add to cart"}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default HomePage