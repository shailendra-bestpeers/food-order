"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { addToCart, clearCart } from "@/redux/slices/cartSlice";
import { useRouter } from "next/navigation";

export default function UserOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const dispatch = useDispatch();
  const router = useRouter();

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
        <h1 className="text-2xl font-bold">My Orders</h1>
        <p className="mt-2 text-gray-600">You have no orders yet.</p>
      </div>
    );

  // ⭐ REORDER FUNCTION
  const handleReorder = (order: any) => {
    // STEP 1: CLEAR CART
    dispatch(clearCart());

    // STEP 2: ADD ALL ITEMS TO CART AGAIN
    order.items.forEach((item: any) => {
      dispatch(
        addToCart({
          id: item.menuItemId._id,
          name: item.menuItemId.name,
          price: item.price,
          image: item.menuItemId.image || "",
          quantity: item.quantity,

          addons: item.selectedAddons.map((ad: any) => ({
            addonId: ad.addonId || ad._id,
            name: ad.name,
            price: ad.price,
          })),
        })
      );
    });

    // STEP 3: REDIRECT TO CART
    router.push("/cart");
  };

  return (
    <div className="p-6 space-y-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold">My Orders</h1>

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
                Restaurant: {order.restaurantId?.name}
              </p>
              <p className="text-gray-600">
                Date: {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded text-white ${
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

          {/* ITEMS */}
          <div className="space-y-2 border-t pt-2">
            {order.items.map((item: any, i: number) => (
              <div key={i} className="flex justify-between">
                <div>
                  <p className="font-medium">
                    {item.menuItemId?.name} × {item.quantity}
                  </p>

                  {item.selectedAddons.length > 0 && (
                    <ul className="ml-4 text-sm text-gray-600">
                      {item.selectedAddons.map((ad: any, j: number) => (
                        <li key={j}>+ {ad.name} (₹{ad.price})</li>
                      ))}
                    </ul>
                  )}
                </div>

                <p>
                  ₹
                  {item.price * item.quantity +
                    item.selectedAddons.reduce(
                      (a: number, b: any) => a + b.price,
                      0
                    ) *
                      item.quantity}
                </p>
              </div>
            ))}
          </div>

          {/* TOTAL + VIEW DETAILS + REORDER */}
          <div className="flex justify-between items-center pt-2 border-t">
            <p className="font-bold">Total: ₹{order.total}</p>

            <div className="flex gap-4 items-center">
              <Link
                href={`/order-success/${order._id}`}
                className="text-blue-600 underline"
              >
                View Details
              </Link>

              <button
                onClick={() => handleReorder(order)}
                className="text-green-600 underline font-medium"
              >
                Order Again
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
