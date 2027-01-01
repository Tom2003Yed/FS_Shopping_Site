import { useAuth } from "../context/AuthContext"
import { type ShoppingHistoryRecord } from "../types/models"
import { useState, useEffect } from "react"

function HistoryPage() {

  const { token, isAuthenticated, handleUnauthorized } = useAuth();

  const [history, setHistory] = useState<ShoppingHistoryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !token) {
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

        if (res.status === 401) {
          handleUnauthorized();
          throw new Error("Session expired. Please log in again.");
        }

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
  }, [isAuthenticated, token, handleUnauthorized]);

  const visibleHistory = isAuthenticated && token ? history : [];

  if (!isAuthenticated) {
    return <div className="mx-auto max-w-4xl p-6 text-sm text-slate-600">Please log in to view your shopping history.</div>;
  }

  if (isLoading) {
    return <div className="mx-auto max-w-4xl p-6 text-sm text-slate-500">Loading shopping history...</div>;
  }

  if (error) {
    return <div className="mx-auto max-w-4xl p-6 text-sm text-rose-700">{error}</div>;
  }

  if (visibleHistory.length === 0) {
    return <div className="mx-auto max-w-4xl p-6 text-sm text-slate-600">No shopping history found.</div>;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-6 text-slate-800">
      <h1 className="text-xl font-semibold text-slate-900">Shopping History</h1>
      <div className="space-y-4">
        {visibleHistory.map((record) => (
          <div key={record._id} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 text-sm">
              <p className="text-slate-600">Date: {new Date(record.createdAt).toLocaleString()}</p>
              <p className="font-medium text-slate-900">Total: ${record.totalAmount}</p>
            </div>
            <ul className="space-y-1.5 text-sm text-slate-700">
              {record.items.map((item, index) => (
                <li key={index} className="rounded-lg bg-slate-50 px-3 py-1.5">
                  {item.name} - {item.quantity} x ${item.priceAtPurchase}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export default HistoryPage;