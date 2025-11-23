"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function UserOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/user/orders")
      .then((res) => res.json())
      .then((data) => {
        setOrders(data.orders || []);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-6">Loading...</div>;

  if (orders.length === 0)
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-2">My Orders</h1>
        <p className="text-gray-600">You have no orders yet.</p>
      </div>
    );

  return (
    <div className="p-6 space-y-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold">My Orders</h1>

      {orders.map((order) => (
        <div
          key={order._id}
          className="p-4 bg-white border rounded shadow space-y-3"
        >
          {/* Header */}
          <div className="flex justify-between">
            <div>
              <h2 className="font-semibold text-lg">
                Order #{order._id.slice(-6)}
              </h2>
              <p className="text-gray-600">
                Restaurant: {order.restaurantId?.name}
              </p>
              <p className="text-gray-600">
                Date: {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>

            {/* Status */}
            <span
              className={`px-3 py-1 rounded text-white capitalize ${
                order.status === "pending"
                  ? "bg-orange-500"
                  : order.status === "preparing"
                  ? "bg-blue-500"
                  : order.status === "out_for_delivery"
                  ? "bg-purple-600"
                  : "bg-green-600"
              }`}
            >
              {order.status.replaceAll("_", " ")}
            </span>
          </div>

          {/* Items */}
          <div className="space-y-2 border-t pt-2">
            {order.items.map((item: any, i: number) => (
              <div key={i} className="flex justify-between">
                <div>
                  <p className="font-medium">
                    {item.name} × {item.quantity}
                  </p>

                  {/* Addons */}
                  {item.selectedAddons.length > 0 && (
                    <ul className="ml-4 text-sm text-gray-600">
                      {item.selectedAddons.map((ad: any, j: number) => (
                        <li key={j}>+ {ad.name} (₹{ad.price})</li>
                      ))}
                    </ul>
                  )}
                </div>

                <p className="font-semibold">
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

          {/* Total + View Button */}
          <div className="flex justify-between border-t pt-2">
            <p className="font-bold text-lg">Total: ₹{order.total}</p>

            <Link
              href={`/order-success/${order._id}`}
              className="text-blue-600 underline font-medium"
            >
              View Details
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
