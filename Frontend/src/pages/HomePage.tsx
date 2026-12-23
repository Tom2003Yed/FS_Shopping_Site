import { useState, useEffect } from "react"
import { type Product } from "../types/models"
import { useCart } from "../context/CartContext";

function HomePage() {

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <div>HomePage</div>
  )
}

export default HomePage