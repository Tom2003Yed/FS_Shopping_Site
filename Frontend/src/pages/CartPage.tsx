import { useAuth } from "../context/AuthContext"
import { useCart } from "../context/CartContext"

function CartPage() {

  const { isAuthenticated } = useAuth();
  const { items, isLoading, totalItems, totalPrice, updateQuantity, removeItem, clearCart } = useCart();

  if (!isAuthenticated) {
    return <div>Please log in to view your cart.</div>;
  }

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (items.length === 0) {
    return <div>Your cart is empty.</div>;
  }
  return (
    <div>
      {items.map((item) => (
        <div key={item.productId._id}>
          <h3>{item.productId.name}</h3>
          <p>{item.productId.price}</p>
          <p>Qty: {item.quantity}</p>
          <button
            onClick={() => updateQuantity(item.productId._id, item.quantity - 1)}
            disabled={item.quantity <= 1}
          >
            -
          </button>
          <button
            onClick={() => updateQuantity(item.productId._id, item.quantity + 1)}
          >
            +
          </button>
          <button onClick={() => removeItem(item.productId._id)}>Remove</button>
        </div>
      ))}
      <div>
        <p>Total items: {totalItems}</p>
        <p>Total price: {totalPrice}</p>
        <button onClick={() => clearCart()}>Clear cart</button>
      </div>
    </div>
  )
}

export default CartPage