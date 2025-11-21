"use client";

import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/redux/store";
import {
  increaseQty,
  decreaseQty,
  removeFromCart,
} from "@/redux/slices/cartSlice";

export default function CartPage() {
  const dispatch = useDispatch();
  const items = useSelector((state: RootState) => state.cart.items);

  // Calculate total price
  const total = items.reduce((sum, item) => {
    const addonTotal = item.addons.reduce((a, b) => a + b.price, 0);
    return sum + (item.price + addonTotal) * item.quantity;
  }, 0);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Your Cart</h1>

      {items.length === 0 && <p>Your cart is empty</p>}

      {items.map((item) => (
        <div
          key={item.id}
          className="p-4 bg-white border rounded flex justify-between items-start"
        >
          <div>
            <h2 className="text-xl font-semibold">{item.name}</h2>
            <p>₹{item.price}</p>

            {item.addons.length > 0 && (
              <ul className="text-sm text-gray-600 mt-1">
                {item.addons.map((ad, i) => (
                  <li key={i}>+ {ad.name} (₹{ad.price})</li>
                ))}
              </ul>
            )}

            {/* Quantity Controls */}
            <div className="flex items-center gap-3 mt-3">
              <button
                onClick={() => dispatch(decreaseQty(item.id))}
                className="bg-gray-200 px-3 py-1 rounded"
              >
                -
              </button>

              <span>{item.quantity}</span>

              <button
                onClick={() => dispatch(increaseQty(item.id))}
                className="bg-gray-200 px-3 py-1 rounded"
              >
                +
              </button>
            </div>
          </div>

          <div className="text-right">
            <button
              onClick={() => dispatch(removeFromCart(item.id))}
              className="text-red-600 font-semibold"
            >
              Remove
            </button>
          </div>
        </div>
      ))}

      {/* TOTAL SECTION */}
      {items.length > 0 && (
        <>
          <h2 className="text-xl font-bold">Total: ₹{total}</h2>

          <a
            href="/checkout"
            className="inline-block bg-green-600 text-white px-4 py-2 rounded"
          >
            Proceed to Checkout
          </a>
        </>
      )}
    </div>
  );
}
