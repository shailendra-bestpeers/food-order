"use client";

import { useEffect, useState } from "react";

export default function AddonManager() {
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [addons, setAddons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: "",
    price: "",
    restaurantId: "",
  });

  const update = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // Fetch restaurants & addons
  const loadData = async () => {
    const res1 = await fetch("/api/super-admin/create-restaurant/list"); // ❗ We will create this API below
    const restaurantsData = await res1.json();

    const res2 = await fetch("/api/super-admin/addon/list");
    const addonData = await res2.json();

    setRestaurants(restaurantsData.restaurants || []);
    setAddons(addonData.addons || []);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const addAddon = async () => {
    if (!form.name || !form.price || !form.restaurantId) return;

    const res = await fetch("/api/super-admin/addon/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        price: Number(form.price),
        restaurantId: form.restaurantId,
      }),
    });

    const data = await res.json();
    if (data.success) {
      setForm({ name: "", price: "", restaurantId: "" });
      loadData();
    }
  };

  if (loading) return <p className="p-6">Loading...</p>;

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-10">
      <h1 className="text-2xl font-bold">Addon Management</h1>

      {/* Add Addon */}
      <div className="space-y-3 p-4 border rounded">
        <h2 className="text-xl font-bold">Add Addon</h2>

        <input
          className="border p-2 w-full rounded"
          placeholder="Addon Name"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
        />

        <input
          className="border p-2 w-full rounded"
          placeholder="Addon Price"
          type="number"
          value={form.price}
          onChange={(e) => update("price", e.target.value)}
        />

        <select
          className="border p-2 w-full rounded"
          value={form.restaurantId}
          onChange={(e) => update("restaurantId", e.target.value)}
        >
          <option value="">Select Restaurant</option>
          {restaurants.map((r) => (
            <option key={r._id} value={r._id}>
              {r.name}
            </option>
          ))}
        </select>

        <button
          onClick={addAddon}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Add Addon
        </button>
      </div>

      {/* List Addons */}
      <div className="p-4 border rounded">
        <h2 className="text-xl font-bold mb-3">All Addons</h2>

        {addons.map((a) => (
          <div
            key={a._id}
            className="flex justify-between p-2 border-b last:border-none"
          >
            <div>
              <p className="font-semibold">{a.name}</p>
              <p className="text-gray-600">₹{a.price}</p>
              <p className="text-gray-500 text-sm">
                Restaurant: {a.restaurantId?.name}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
