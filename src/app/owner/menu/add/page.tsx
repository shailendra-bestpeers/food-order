"use client";

import { useEffect, useState } from "react";

export default function AddMenuItem() {
  const [categories, setCategories] = useState<any[]>([]);
  const [subcategories, setSubcategories] = useState<any[]>([]);
  const [addons, setAddons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    type: "veg",
    categoryId: "",
    subcategoryId: "",
    addonIds: [] as string[],
    image: "",
  });

  const update = (key: string, value: any) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    fetch("/api/owner/menu/data")
      .then((res) => res.json())
      .then((data) => {
        setCategories(data.categories);
        setSubcategories(data.subcategories);
        setAddons(data.addons);
        setLoading(false);
      });
  }, []);

  const toggleAddon = (id: string) => {
    if (form.addonIds.includes(id)) {
      update(
        "addonIds",
        form.addonIds.filter((x) => x !== id)
      );
    } else {
      update("addonIds", [...form.addonIds, id]);
    }
  };

  const addMenuItem = async () => {
    const res = await fetch("/api/owner/menu/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        description: form.description,
        price: Number(form.price),
        type: form.type,
        categoryId: form.categoryId,
        subcategoryId: form.subcategoryId,
        addons: form.addonIds,
        image: form.image,
      }),
    });

    const data = await res.json();
    if (data.success) {
      alert("Menu item added!");
      setForm({
        name: "",
        description: "",
        price: "",
        type: "veg",
        categoryId: "",
        subcategoryId: "",
        addonIds: [],
        image: "",
      });
    }
  };

  if (loading) return <p className="p-6">Loading...</p>;

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Add Menu Item</h1>

      <input
        className="border p-2 w-full rounded"
        placeholder="Item Name"
        value={form.name}
        onChange={(e) => update("name", e.target.value)}
      />

      <textarea
        className="border p-2 w-full rounded"
        placeholder="Description"
        value={form.description}
        onChange={(e) => update("description", e.target.value)}
      />

      <input
        className="border p-2 w-full rounded"
        placeholder="Price"
        type="number"
        value={form.price}
        onChange={(e) => update("price", e.target.value)}
      />

      {/* Veg / Nonveg */}
      <select
        className="border p-2 w-full rounded"
        value={form.type}
        onChange={(e) => update("type", e.target.value)}
      >
        <option value="veg">Veg</option>
        <option value="nonveg">Non-Veg</option>
      </select>

      {/* Category */}
      <select
        className="border p-2 w-full rounded"
        value={form.categoryId}
        onChange={(e) => update("categoryId", e.target.value)}
      >
        <option value="">Select Category</option>
        {categories.map((c) => (
          <option key={c._id} value={c._id}>
            {c.name}
          </option>
        ))}
      </select>

      {/* Subcategory */}
      <select
        className="border p-2 w-full rounded"
        value={form.subcategoryId}
        onChange={(e) => update("subcategoryId", e.target.value)}
      >
        <option value="">Select Subcategory</option>
        {subcategories
          .filter((s) => s.categoryId === form.categoryId)
          .map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
      </select>

      {/* Addons */}
      <div className="border p-4 rounded space-y-2">
        <h2 className="font-semibold">Addons</h2>
        {addons.map((a) => (
          <label key={a._id} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.addonIds.includes(a._id)}
              onChange={() => toggleAddon(a._id)}
            />
            {a.name} (₹{a.price})
          </label>
        ))}
      </div>

      {/* Image */}
      <input
        className="border p-2 w-full rounded"
        placeholder="Image URL"
        value={form.image}
        onChange={(e) => update("image", e.target.value)}
      />

      {/* Button */}
      <button
        onClick={addMenuItem}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        Add Menu Item
      </button>
    </div>
  );
}
