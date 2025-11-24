"use client";

import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/redux/store";
import {
  increaseQty,
  decreaseQty,
  removeFromCart,
} from "@/redux/slices/cartSlice";
import Image from "next/image";

export default function CartPage() {
  const dispatch = useDispatch();
  const items = useSelector((state: RootState) => state.cart.items);

  // Calculate totals
  const total = items.reduce((sum, item) => {
    const addonsTotal = item.addons.reduce((a, b) => a + b.price, 0);
    return sum + (item.price + addonsTotal) * item.quantity;
  }, 0);

  return (
    <div className="p-6 space-y-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold">Your Cart</h1>

      {/* Empty Cart */}
      {items.length === 0 && (
        <div className="text-center mt-20">
          <p className="text-gray-600 text-lg">Your cart is empty</p>
          <a
            href="/"
            className="mt-4 inline-block bg-blue-600 text-white px-4 py-2 rounded"
          >
            Browse Restaurants
          </a>
        </div>
      )}

      {/* Cart Items */}
      {items.map((item) => {
        const addonsPrice = item.addons.reduce((a, b) => a + b.price, 0);
        const itemTotal = (item.price + addonsPrice) * item.quantity;

        return (
          <div
            key={item.id}
            className="p-4 bg-white border rounded shadow-sm flex gap-4"
          >
            {/* Item Image */}
            <Image
              src={item.image}
              alt={item.name}
              width={100}
              height={100}
              className="rounded object-cover"
            />

            <div className="flex-1">
              <div className="flex justify-between">
                <h2 className="text-lg font-semibold">{item.name}</h2>
                <button
                  onClick={() => dispatch(removeFromCart(item.id))}
                  className="text-red-600 text-sm"
                >
                  Remove
                </button>
              </div>

              <p className="text-gray-600 text-sm">₹{item.price}</p>

              {/* Addons List */}
              {item.addons.length > 0 && (
                <ul className="text-sm mt-1 text-gray-700">
                  {item.addons.map((ad, i) => (
                    <li key={i}>+ {ad.name} (₹{ad.price})</li>
                  ))}
                </ul>
              )}

              {/* Quantity Controls */}
              <div className="flex items-center gap-3 mt-3">
                <button
                  onClick={() => dispatch(decreaseQty(item.id))}
                  className="bg-gray-200 w-8 h-8 flex items-center justify-center rounded"
                >
                  -
                </button>

                <span className="font-medium">{item.quantity}</span>

                <button
                  onClick={() => dispatch(increaseQty(item.id))}
                  className="bg-gray-200 w-8 h-8 flex items-center justify-center rounded"
                >
                  +
                </button>
              </div>
            </div>

            {/* Item Total */}
            <div className="text-right font-semibold text-gray-800">
              ₹{itemTotal}
            </div>
          </div>
        );
      })}

      {/* TOTAL SECTION */}
      {items.length > 0 && (
        <div className="p-4 bg-white border rounded shadow-sm space-y-3">
          <div className="flex justify-between">
            <span className="text-lg font-semibold">Total</span>
            <span className="text-lg font-bold">₹{total}</span>
          </div>

          <a
            href="/checkout"
            className="block text-center bg-green-600 text-white py-2 rounded font-medium"
          >
            Proceed to Checkout
          </a>
        </div>
      )}
    </div>
  );
}
