"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function OwnerMenuList() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    fetch("/api/owner/menu/list")
      .then((res) => res.json())
      .then((data) => {
        setItems(data.items || []);
        setLoading(false);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const deleteItem = async (id: string) => {
    const confirm = window.confirm("Delete this item?");
    if (!confirm) return;

    await fetch("/api/owner/menu/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    load();
  };

  if (loading) return <p className="p-6">Loading...</p>;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Menu Items</h1>

      <Link
        href="/owner/menu/add"
        className="inline-block bg-blue-600 text-white px-4 py-2 rounded"
      >
        + Add New Item
      </Link>

      <div className="space-y-4 mt-4">
        {items.map((item) => (
          <div
            key={item._id}
            className="p-4 border bg-white rounded flex gap-4"
          >
            <img
              src={item.image}
              className="w-24 h-24 object-cover rounded"
            />

            <div className="flex-1">
              <h2 className="text-xl font-semibold">{item.name}</h2>
              <p className="text-gray-600">{item.description}</p>
              <p className="font-bold text-green-600">
                ₹{item.price} — {item.type}
              </p>

              <p className="text-sm text-gray-500 mt-1">
                Category: {item.categoryId?.name}  
                <br />
                Subcategory: {item.subcategoryId?.name}
              </p>

              {item.addons.length > 0 && (
                <ul className="text-sm text-gray-700 mt-1">
                  {item.addons.map((ad: any) => (
                    <li key={ad._id}>• {ad.name} (₹{ad.price})</li>
                  ))}
                </ul>
              )}

              <div className="mt-3 flex gap-3">
                <Link
                  href={`/owner/menu/edit/${item._id}`}
                  className="px-3 py-1 rounded bg-yellow-500 text-white"
                >
                  Edit
                </Link>

                <button
                  onClick={() => deleteItem(item._id)}
                  className="px-3 py-1 rounded bg-red-600 text-white"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}

        {items.length === 0 && (
          <p className="text-gray-600">No menu items added yet.</p>
        )}
      </div>
    </div>
  );
}
