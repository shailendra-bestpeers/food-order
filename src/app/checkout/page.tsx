"use client";

import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/redux/store";
import { clearCart } from "@/redux/slices/cartSlice";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CheckoutPage() {
  const cart = useSelector((state: RootState) => state.cart.items);
  const dispatch = useDispatch();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD"); // can extend later

  // calculate client-side total for UX only
  const clientTotal = cart.reduce((sum, item) => {
    const addonTotal = item.addons?.reduce((a, b) => a + b.price, 0) || 0;
    return sum + (item.price + addonTotal) * item.quantity;
  }, 0);

  async function placeOrder() {
    if (cart.length === 0) {
      alert("Cart is empty");
      return;
    }
    if (!address.trim()) {
      alert("Please enter delivery address");
      return;
    }

    setLoading(true);

    // Build payload using structure expected by server
    const payload = {
      items: cart.map((i: any) => ({
        id: i.id, // menu item id
        quantity: i.quantity,
        addons: i.addons || [],
      })),
      address,
      paymentMethod,
    };

    try {
      const res = await fetch("/api/order/place", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Failed to place order");
        setLoading(false);
        return;
      }

      // success: clear cart and redirect to order success
      dispatch(clearCart());
      router.push(`/order-success/${data.orderId}`);
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Checkout</h1>

      <div className="p-4 bg-white border rounded">
        <h2 className="font-semibold">Delivery Address</h2>
        <textarea
          className="w-full p-2 border rounded mt-2"
          rows={3}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Enter delivery address"
        />
      </div>

      <div className="p-4 bg-white border rounded">
        <h2 className="font-semibold">Payment</h2>
        <select
          className="w-full p-2 border rounded mt-2"
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
        >
          <option value="COD">Cash on Delivery</option>
          <option value="ONLINE">Online (placeholder)</option>
        </select>
      </div>

      <div className="p-4 bg-white border rounded">
        <h2 className="font-semibold">Order Summary</h2>
        <div className="mt-2">
          {cart.map((i) => (
            <div key={i.id} className="flex justify-between py-1">
              <div>
                {i.name} x {i.quantity}
                {i.addons?.length > 0 && (
                  <div className="text-sm text-gray-600">
                    {i.addons.map((a: any) => a.name).join(", ")}
                  </div>
                )}
              </div>
              <div>₹{(i.price + (i.addons?.reduce((a, b) => a + b.price, 0) || 0)) * i.quantity}</div>
            </div>
          ))}
        </div>

        <div className="mt-4 text-lg font-bold">Total: ₹{clientTotal}</div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={placeOrder}
          disabled={loading}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          {loading ? "Placing order..." : "Place Order"}
        </button>

        <a href="/cart" className="px-4 py-2 border rounded">
          Back to Cart
        </a>
      </div>
    </div>
  );
}
