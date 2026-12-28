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
    return <div>Loading...</div>
  }

  if (error) {
    return <div>{error}</div>
  }

  return (
    <div>
      {user && <p>Welcome, {user.email}</p>}
      {cartMessage && <p>{cartMessage}</p>}
      {products.map((product) => (
        <div key={product._id}>
          <h3>{product.name}</h3>
          <p>{product.price}$</p>
          <button
            onClick={() => handleAddToCart(product._id)}
            disabled={!isAuthenticated || product.stock <= 0}
            className="bg-cyan-500 px-3 py-1 text-black disabled:cursor-not-allowed disabled:bg-red-900 disabled:text-red-200 disabled:opacity-70"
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
  )
}

export default HomePage