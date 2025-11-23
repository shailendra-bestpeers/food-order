"use client";

import { useEffect, useState } from "react";

export default function CategoryManager() {
  const [categories, setCategories] = useState<any[]>([]);
  const [subcategories, setSubcategories] = useState<any[]>([]);

  const [catName, setCatName] = useState("");
  const [subName, setSubName] = useState("");
  const [selectedCat, setSelectedCat] = useState("");

  const loadData = () => {
    fetch("/api/super-admin/category/list")
      .then((res) => res.json())
      .then((data) => {
        setCategories(data.categories);
        setSubcategories(data.subcategories);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  const addCategory = async () => {
    if (!catName.trim()) return;

    const res = await fetch("/api/super-admin/category/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: catName }),
    });

    const data = await res.json();
    if (data.success) {
      setCatName("");
      loadData();
    }
  };

  const addSubcategory = async () => {
    if (!subName.trim() || !selectedCat) return;

    const res = await fetch("/api/super-admin/subcategory/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: subName, categoryId: selectedCat }),
    });

    const data = await res.json();
    if (data.success) {
      setSubName("");
      loadData();
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-10">
      <h1 className="text-2xl font-bold">Category Management</h1>

      {/* Add Category */}
      <div className="space-y-3 p-4 border rounded">
        <h2 className="text-xl font-bold">Add Category</h2>
        <input
          className="border p-2 w-full rounded"
          placeholder="Category Name"
          value={catName}
          onChange={(e) => setCatName(e.target.value)}
        />
        <button
          onClick={addCategory}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Add Category
        </button>
      </div>

      {/* Add Subcategory */}
      <div className="space-y-3 p-4 border rounded">
        <h2 className="text-xl font-bold">Add Subcategory</h2>

        <select
          className="border p-2 w-full rounded"
          value={selectedCat}
          onChange={(e) => setSelectedCat(e.target.value)}
        >
          <option value="">Select Category</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>

        <input
          className="border p-2 w-full rounded"
          placeholder="Subcategory Name"
          value={subName}
          onChange={(e) => setSubName(e.target.value)}
        />

        <button
          onClick={addSubcategory}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          Add Subcategory
        </button>
      </div>

      {/* List Categories & Subcategories */}
      <div className="p-4 border rounded">
        <h2 className="text-xl font-bold mb-3">All Categories</h2>

        {categories.map((cat) => (
          <div key={cat._id} className="mb-4">
            <h3 className="font-semibold text-lg">{cat.name}</h3>

            <ul className="ml-6 text-gray-600">
              {subcategories
                .filter((s) => s.categoryId === cat._id)
                .map((sub) => (
                  <li key={sub._id}>• {sub.name}</li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
