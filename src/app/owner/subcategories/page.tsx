"use client";

import { useEffect, useState } from "react";

export default function SubCategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [subcategories, setSubcategories] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadData() {
    const catRes = await fetch("/api/owner/categories");
    const cats = await catRes.json();
    setCategories(cats.categories);

    const subRes = await fetch("/api/owner/subcategories");
    const subs = await subRes.json();
    setSubcategories(subs.subcategories);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSubmit(e: any) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/owner/subcategories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, categoryId }),
    });

    const data = await res.json();
    if (data.success) {
      setName("");
      setCategoryId("");
      loadData();
    }

    setLoading(false);
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/owner/subcategories/${id}`, {
      method: "DELETE",
    });

    const data = await res.json();
    if (data.success) loadData();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Subcategories</h1>

      {/* Add Subcategory Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="p-2 border w-full rounded"
        >
          <option value="">Select Category</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>

        <input
          type="text"
          className="p-2 border rounded w-full"
          placeholder="Subcategory Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          {loading ? "..." : "Add Subcategory"}
        </button>
      </form>

      {/* Subcategories List */}
      <div className="space-y-2">
        {subcategories.map((sub) => (
          <div
            key={sub._id}
            className="p-3 bg-white border flex justify-between items-center rounded"
          >
            <div>
              <p className="font-semibold">{sub.name}</p>
              <p className="text-gray-500 text-sm">
                Category: {sub.categoryId?.name}
              </p>
            </div>
            <button
              onClick={() => handleDelete(sub._id)}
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
