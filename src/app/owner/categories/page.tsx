"use client";

import { useEffect, useState } from "react";

export default function CategoriesPage() {
  const [name, setName] = useState("");
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function loadCategories() {
    const res = await fetch("/api/owner/categories");
    const data = await res.json();
    setCategories(data.categories);
  }

  useEffect(() => {
    loadCategories();
  }, []);

  async function handleSubmit(e: any) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/owner/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });

    const data = await res.json();
    if (data.success) {
      setName("");
      loadCategories();
    }

    setLoading(false);
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/owner/categories/${id}`, {
      method: "DELETE",
    });

    const data = await res.json();
    if (data.success) loadCategories();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Categories</h1>

      {/* Add Form */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Category Name"
          className="p-2 border rounded flex-1"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-4 rounded"
        >
          {loading ? "..." : "Add"}
        </button>
      </form>

      {/* Categories List */}
      <div className="space-y-2">
        {categories.map((cat) => (
          <div
            key={cat._id}
            className="p-3 bg-white border flex justify-between items-center rounded"
          >
            <span>{cat.name}</span>
            <button
              onClick={() => handleDelete(cat._id)}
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
