"use client";

import { useEffect, useState } from "react";

export default function OwnerOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = () => {
    fetch("/api/owner/orders")
      .then((res) => res.json())
      .then((data) => {
        setOrders(data.orders || []);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId: string, status: string) => {
    const res = await fetch("/api/owner/orders/update-status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });

    const data = await res.json();
    if (data.success) fetchOrders();
  };

  if (loading) return <p className="p-6">Loading...</p>;

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Restaurant Orders</h1>

      {orders.map((order) => (
        <div
          key={order._id}
          className="p-4 bg-white border rounded shadow space-y-3"
        >
          <div className="flex justify-between">
            <div>
              <h2 className="font-semibold text-lg">
                Order #{order._id.slice(-6)}
              </h2>
              <p className="text-gray-600">
                Customer: {order.userId?.fullName || "User"}
              </p>
              <p className="text-gray-600">
                Date: {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>

            <span className="px-3 py-1 rounded text-white capitalize bg-blue-600">
              {order.status.replaceAll("_", " ")}
            </span>
          </div>

          <div className="border-t pt-2 space-y-2">
            {order.items.map((item: any, i: number) => (
              <div key={i} className="flex justify-between">
                <p>
                  {item.name} × {item.quantity}
                </p>
                <p>
                  ₹
                  {(item.price +
                    item.selectedAddons.reduce(
                      (a: number, b: any) => a + b.price,
                      0
                    )) *
                    item.quantity}
                </p>
              </div>
            ))}
          </div>

          <div className="flex justify-between border-t pt-2">
            <p className="font-bold">Total: ₹{order.total}</p>
          </div>

          {/* STATUS UPDATE BUTTONS */}
          <div className="flex gap-2 mt-3">
            {["pending", "preparing", "out_for_delivery", "delivered"].map(
              (status) => (
                <button
                  key={status}
                  onClick={() => updateStatus(order._id, status)}
                  className={`px-3 py-1 rounded text-white ${
                    order.status === status
                      ? "bg-green-600"
                      : "bg-gray-400"
                  }`}
                >
                  {status.replaceAll("_", " ")}
                </button>
              )
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
