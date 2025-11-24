"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((res) => res.json())
      .then((data) => setOrder(data.order));
  }, [id]);

  if (!order) return <p className="p-6">Loading...</p>;

  return (
    <div className="p-6 max-w-xl mx-auto text-center space-y-4">
      <h1 className="text-3xl font-bold text-green-600">Order Placed!</h1>
      <p className="text-gray-700">
        Your order <b>#{order._id.slice(-6)}</b> has been successfully placed.
      </p>

      <div className="p-4 border rounded bg-white shadow-sm text-left space-y-2">
        <h2 className="text-lg font-semibold">Order Summary</h2>

        <p><b>Restaurant:</b> {order.restaurantId?.name}</p>

        <p><b>Status:</b> {order.status.replaceAll("_", " ")}</p>

        <h3 className="font-semibold mt-2">Items:</h3>
        {order.items.map((item: any, i: number) => (
          <div key={i} className="flex justify-between text-sm">
            <p>
              {item.name} × {item.quantity}
            </p>
            <p>
              ₹
              {(item.price +
                item.selectedAddons.reduce((a: number, b: any) => a + b.price, 0)) *
                item.quantity}
            </p>
          </div>
        ))}

        <div className="flex justify-between border-t pt-2 mt-2 text-lg font-bold">
          <span>Total:</span>
          <span>₹{order.total}</span>
        </div>
      </div>

      <a
        href="/orders"
        className="inline-block mt-4 bg-blue-600 text-white px-4 py-2 rounded"
      >
        View My Orders
      </a>
    </div>
  );
}
