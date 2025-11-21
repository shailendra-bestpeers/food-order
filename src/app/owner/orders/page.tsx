"use client";

import { useEffect, useState } from "react";

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function loadOrders() {
    const res = await fetch("/api/owner/orders");
    const data = await res.json();
    setOrders(data.orders || []);
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function updateStatus(orderId: string, status: string) {
    const res = await fetch("/api/owner/orders/update-status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });

    const data = await res.json();
    if (data.success) loadOrders();
  }

  function nextStatus(current: string) {
    if (current === "pending") return "preparing";
    if (current === "preparing") return "out_for_delivery";
    if (current === "out_for_delivery") return "delivered";
    return null;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Orders</h1>

      {orders.length === 0 && <p>No orders yet.</p>}

      {orders.map((order) => (
        <div key={order._id} className="p-4 bg-white border rounded space-y-2">
          <p className="font-semibold">Order ID: {order._id}</p>
          <p>User: {order.userId}</p>
          <p>Total: ₹{order.total}</p>
          <p>Status: 
            <span className="font-bold text-blue-600"> {order.status}</span>
          </p>

          <div className="pl-4 space-y-2">
            {order.items.map((item: any, i: number) => (
              <div key={i} className="border-l pl-3">
                <p>
                  <b>{item.menuItemId?.name}</b> x {item.quantity} — ₹{item.price}
                </p>
                {item.selectedAddons.length > 0 && (
                  <ul className="ml-4 text-sm text-gray-600">
                    {item.selectedAddons.map((ad: any, j: number) => (
                      <li key={j}>
                        + {ad.name} (₹{ad.price})
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          {nextStatus(order.status) && (
            <button
              onClick={() => updateStatus(order._id, nextStatus(order.status)!)}
              className="bg-blue-600 text-white px-4 py-1 rounded"
            >
              Mark as {nextStatus(order.status)}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
