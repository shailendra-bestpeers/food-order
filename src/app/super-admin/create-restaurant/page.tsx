"use client";

import { useEffect, useState } from "react";

export default function CreateRestaurantPage() {
  const [owners, setOwners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: "",
    ownerId: "",
    address: "",
    description: "",
    image: "",
  });

  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/super-admin/owners")
      .then((res) => res.json())
      .then((data) => {
        setOwners(data.owners || []);
        setLoading(false);
      });
  }, []);

  const update = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const createRestaurant = async () => {
    setMsg("");

    const res = await fetch("/api/super-admin/create-restaurant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    if (data.success) {
      setMsg("Restaurant created successfully!");
      setForm({
        name: "",
        ownerId: "",
        address: "",
        image: "",
        description: "",
      });
    } else {
      setMsg(data.error || "Failed to create restaurant");
    }
  };

  if (loading) return <p className="p-6">Loading...</p>;

  return (
    <div className="p-6 max-w-lg mx-auto space-y-4">
      <h1 className="text-2xl font-bold">Create Restaurant</h1>

      {/* Owner Dropdown */}
      <select
        className="border p-2 w-full rounded"
        value={form.ownerId}
        onChange={(e) => update("ownerId", e.target.value)}
      >
        <option value="">Select Owner</option>
        {owners.map((o) => (
          <option key={o._id} value={o._id}>
            {o.fullName} ({o.email})
          </option>
        ))}
      </select>

      <input
        className="border p-2 w-full rounded"
        placeholder="Restaurant Name"
        value={form.name}
        onChange={(e) => update("name", e.target.value)}
      />

      <input
        className="border p-2 w-full rounded"
        placeholder="Restaurant Image URL"
        value={form.image}
        onChange={(e) => update("image", e.target.value)}
      />

      <textarea
        className="border p-2 w-full rounded"
        placeholder="Address"
        value={form.address}
        onChange={(e) => update("address", e.target.value)}
      />

      <textarea
        className="border p-2 w-full rounded"
        placeholder="Description"
        value={form.description}
        onChange={(e) => update("description", e.target.value)}
      />

      <button
        onClick={createRestaurant}
        className="bg-green-600 text-white px-4 py-2 rounded w-full"
      >
        Create Restaurant
      </button>

      {msg && <p className="text-center text-gray-700">{msg}</p>}
    </div>
  );
}
