import { useAuth } from "../context/AuthContext"
import { useCart } from "../context/CartContext"
import { useState } from "react";

function CartPage() {

  const { isAuthenticated, token, refreshWallet, user, handleUnauthorized } = useAuth();
  const { items, isLoading, totalItems, totalPrice, updateQuantity, removeItem, clearCart, fetchCart } = useCart();

  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const handleCheckout = async () => {
    if (isCheckingOut) return;
    setCheckoutMessage(null);
    setCheckoutError(null);
    setIsCheckingOut(true);

    try {
      const res = await fetch("http://localhost:3000/cart/checkout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.status === 401) {
        handleUnauthorized();
        throw new Error("Session expired. Please log in again.");
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Checkout failed");
      }
      setCheckoutMessage(data.message || "Order completed!");
      await Promise.all([fetchCart(), refreshWallet()]);
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleUpdateQuantity = async (productId: string, quantity: number) => {
    setCheckoutError(null);
    setCheckoutMessage(null);
    try {
      await updateQuantity(productId, quantity);
    } catch (err) {
      setCheckoutError(
        err instanceof Error ? err.message : "Failed to update quantity"
      );
    }
  };

  if (!isAuthenticated) {
    return <div className="mx-auto max-w-4xl p-6 text-sm text-slate-600">Please log in to view your cart.</div>;
  }

  if (isLoading) {
    return <div className="mx-auto max-w-4xl p-6 text-sm text-slate-500">Loading...</div>;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 p-6 text-slate-800">
        <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm">Wallet balance: {user?.wallet_balance}</p>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">Your cart is empty.</div>
        {checkoutError && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700">{checkoutError}</p>}
        {checkoutMessage && <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700">{checkoutMessage}</p>}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-6 text-slate-800">
      <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm">Wallet balance: {user?.wallet_balance}</p>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.productId._id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div>
              <h3 className="text-base font-medium text-slate-900">{item.productId.name}</h3>
              <p className="text-sm text-slate-600">{item.productId.price}$</p>
              <p className="text-sm text-slate-500">Quantity: {item.quantity}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleUpdateQuantity(item.productId._id, item.quantity - 1)}
                disabled={item.quantity <= 1 || isCheckingOut}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                -
              </button>
              <button
                onClick={() => handleUpdateQuantity(item.productId._id, item.quantity + 1)}
                disabled={isCheckingOut}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                +
              </button>
              <button
                onClick={() => removeItem(item.productId._id)}
                disabled={isCheckingOut}
                className="rounded-lg border border-rose-200 bg-rose-50/70 px-3 py-1.5 text-sm font-medium text-rose-700 transition hover:bg-rose-100/80 active:scale-[1.03] active:bg-rose-200/80 active:text-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="space-y-1 text-sm text-slate-700">
          <p>Total items: {totalItems}</p>
          <p className="font-medium text-slate-900">Total price: {totalPrice}</p>
        </div>
        <button
          onClick={() => clearCart()}
          disabled={isCheckingOut}
          className="rounded-lg border border-rose-200 bg-rose-50/70 px-3.5 py-1.5 text-sm font-medium text-rose-700 transition hover:bg-rose-100/80 active:scale-[1.03] active:bg-rose-200/80 active:text-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Clear cart
        </button>
      </div>
      <button
        onClick={handleCheckout}
        disabled={isCheckingOut || items.length === 0 || (user?.wallet_balance ?? 0) < totalPrice}
        className="w-full rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-50 transition hover:bg-slate-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
      >
        {isCheckingOut ? "Processing..." : "Checkout"}
      </button>

      {(user?.wallet_balance ?? 0) < totalPrice && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700">Insufficient wallet balance.</p>
      )}

      {checkoutError && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700">{checkoutError}</p>}
      {checkoutMessage && <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700">{checkoutMessage}</p>}
    </div>
  )
}

export default CartPage;