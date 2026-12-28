import { useAuth } from "../context/AuthContext"
import { useCart } from "../context/CartContext"
import { useState } from "react";

function CartPage() {

  const { isAuthenticated, token, refreshWallet, user } = useAuth();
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
    return <div>Please log in to view your cart.</div>;
  }

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (items.length === 0) {
    return (
      <div>
        <p>Wallet balance: {user?.wallet_balance}</p>
        <div>Your cart is empty.</div>
        {checkoutError && <p>{checkoutError}</p>}
        {checkoutMessage && <p>{checkoutMessage}</p>}
      </div>
    );
  }

  return (
    <div>
      <p>Wallet balance: {user?.wallet_balance}</p>
      {items.map((item) => (
        <div key={item.productId._id}>
          <h3>{item.productId.name}</h3>
          <p>{item.productId.price}$</p>
          <p>Quantity: {item.quantity}</p>
          <button
            onClick={() => handleUpdateQuantity(item.productId._id, item.quantity - 1)}
            disabled={item.quantity <= 1 || isCheckingOut}
          >
            -
          </button>
          <button
            onClick={() => handleUpdateQuantity(item.productId._id, item.quantity + 1)}
            disabled={isCheckingOut}
          >
            +
          </button>
          <button
            onClick={() => removeItem(item.productId._id)}
            disabled={isCheckingOut}
          >
            Remove
          </button>
        </div>
      ))}
      <div>
        <p>Total items: {totalItems}</p>
        <p>Total price: {totalPrice}</p>
        <button
          onClick={() => clearCart()}
          disabled={isCheckingOut}
        >
          Clear cart
        </button>
      </div>
      <button
        onClick={handleCheckout}
        disabled={isCheckingOut || items.length === 0 || (user?.wallet_balance ?? 0) < totalPrice}
      >
        {isCheckingOut ? "Processing..." : "Checkout"}
      </button>

      {(user?.wallet_balance ?? 0) < totalPrice && (
        <p>Insufficient wallet balance.</p>
      )}

      {checkoutError && <p>{checkoutError}</p>}
      {checkoutMessage && <p>{checkoutMessage}</p>}
    </div>
  )
}

export default CartPage