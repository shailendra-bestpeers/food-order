import { useEffect, useState } from "react";

export default function OrderSuccess({ params }: { params: { id: string } }) {
  const [order, setOrder] = useState<any>(null);
  const id = params.id;

  useEffect(() => {
    fetch(`/api/order/${id}`)
      .then((res) => res.json())
      .then((data) => setOrder(data.order));
  }, [id]);

  if (!order) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold">Order Placed!</h1>
      <p className="mt-2">Order ID: <span className="font-mono">{order._id}</span></p>

      <div className="mt-4 p-4 bg-white border rounded">
        <h2 className="font-semibold">Summary</h2>
        <p>Restaurant: {order.restaurantId?.toString()}</p>
        <p>Total: ₹{order.total}</p>
        <p>Status: {order.status}</p>
      </div>

      <a href="/"
        className="inline-block mt-6 bg-blue-600 text-white px-4 py-2 rounded">
        Back to Home
      </a>
    </div>
  );
}
