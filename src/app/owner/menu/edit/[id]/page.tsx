"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function EditMenuItem() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [item, setItem] = useState<any>(null);

  const [categories, setCategories] = useState<any[]>([]);
  const [subcategories, setSubcategories] = useState<any[]>([]);
  const [addons, setAddons] = useState<any[]>([]);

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

  useEffect(() => {
    Promise.all([
      fetch("/api/owner/menu/data").then((r) => r.json()),
      fetch(`/api/owner/menu/list`).then((r) => r.json()),
    ]).then(([data, listData]) => {
      setCategories(data.categories);
      setSubcategories(data.subcategories);
      setAddons(data.addons);

      const existing = listData.items.find((x: any) => x._id === id);
      if (existing) {
        setItem(existing);
        setForm({
          name: existing.name,
          description: existing.description,
          price: existing.price,
          type: existing.type,
          categoryId: existing.categoryId?._id || "",
          subcategoryId: existing.subcategoryId?._id || "",
          addonIds: existing.addons.map((ad: any) => ad._id),
          image: existing.image,
        });
      }

      setLoading(false);
    });
  }, [id]);

  const saveChanges = async () => {
    const res = await fetch("/api/owner/menu/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        ...form,
        price: Number(form.price),
      }),
    });

    const data = await res.json();
    if (data.success) {
      alert("Item updated successfully!");
    }
  };

  if (loading) return <p className="p-6">Loading...</p>;

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Edit Menu Item</h1>

      {/* Fields same as Add page */}
      <input
        className="border p-2 w-full rounded"
        value={form.name}
        onChange={(e) => update("name", e.target.value)}
      />

      <textarea
        className="border p-2 w-full rounded"
        value={form.description}
        onChange={(e) => update("description", e.target.value)}
      />

      <input
        className="border p-2 w-full rounded"
        type="number"
        value={form.price}
        onChange={(e) => update("price", e.target.value)}
      />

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

      <input
        className="border p-2 w-full rounded"
        value={form.image}
        onChange={(e) => update("image", e.target.value)}
      />

      <button
        onClick={saveChanges}
        className="bg-green-600 text-white px-4 py-2 rounded"
      >
        Save Changes
      </button>
    </div>
  );
}
