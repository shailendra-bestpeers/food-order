"use client";

import { useEffect, useState } from "react";

export default function AddonsPage() {
  const [addons, setAddons] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadAddons() {
    const res = await fetch("/api/owner/addons");
    const data = await res.json();
    setAddons(data.addons);
  }

  useEffect(() => {
    loadAddons();
  }, []);

  async function handleSubmit(e: any) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/owner/addons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, price: Number(price) }),
    });

    const data = await res.json();

    if (data.success) {
      setName("");
      setPrice("");
      loadAddons();
    }

    setLoading(false);
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/owner/addons/${id}`, {
      method: "DELETE",
    });

    const data = await res.json();
    if (data.success) loadAddons();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Add-ons</h1>

      {/* Add Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          className="p-2 border rounded w-full"
          placeholder="Addon Name (Extra Cheese)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="number"
          className="p-2 border rounded w-full"
          placeholder="Addon Price (e.g. 40)"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          {loading ? "..." : "Add Addon"}
        </button>
      </form>

      {/* Addons List */}
      <div className="space-y-2">
        {addons.map((addon) => (
          <div
            key={addon._id}
            className="p-3 bg-white border flex justify-between items-center rounded"
          >
            <div>
              <p className="font-semibold">{addon.name}</p>
              <p className="text-gray-500 text-sm">₹{addon.price}</p>
            </div>

            <button
              onClick={() => handleDelete(addon._id)}
              className="text-red-500"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
