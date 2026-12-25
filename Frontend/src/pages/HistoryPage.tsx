import { useAuth } from "../context/AuthContext"
import { type ShoppingHistoryRecord } from "../types/models"
import { useState, useEffect } from "react"

function HistoryPage() {

  const { token, isAuthenticated } = useAuth();

  const [history, setHistory] = useState<ShoppingHistoryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      setHistory([]);
      setIsLoading(false);
      return;
    }

    const fetchHistory = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const res = await fetch("http://localhost:3000/shopping-history", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          throw new Error("Failed to fetch shopping history");
        }

        const data: { history?: ShoppingHistoryRecord[] } = await res.json();
        setHistory(data.history ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch shopping history");
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, [isAuthenticated, token]);


  if (!isAuthenticated) {
    return <div>Please log in to view your shopping history.</div>;
  }

  if (isLoading) {
    return <div>Loading shopping history...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  if (history.length === 0) {
    return <div>No shopping history found.</div>;
  }

  return (
    <div>
      <h1>Shopping History</h1>
      {history.map((record) => (
        <div key={record._id}>
          <p>Date: {new Date(record.createdAt).toLocaleString()}</p>
          <p>Total: ${record.totalAmount}</p>
          <ul>
            {record.items.map((item, index) => (
              <li key={index}>
                {item.name} - {item.quantity} x ${item.priceAtPurchase}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default HistoryPage