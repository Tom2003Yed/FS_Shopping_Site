import { useState, useEffect } from "react"
import { type Product } from "../types/models"
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

function HomePage() {

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [cartMessage, setCartMessage] = useState<string | null>(null);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);

  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();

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
      {cartMessage && <p>{cartMessage}</p>}
      {products.map((product) => (
        <div key={product._id}>
          <h3>{product.name}</h3>
          <p>{product.price}</p>
          <button
            onClick={() => handleAddToCart(product._id)}
            disabled={!isAuthenticated || product.stock <= 0}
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