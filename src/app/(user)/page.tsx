"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function HomePage() {
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    fetch("/api/restaurants")
      .then((res) => res.json())
      .then((data) => {
        setRestaurants(data.restaurants);
        setFiltered(data.restaurants);
        setCategories(data.categories || []);
      });
  }, []);

  // ⭐ FILTER FUNCTION
  const applyFilters = () => {
    let result = [...restaurants];

    // SEARCH LOGIC
    if (search.trim()) {
      result = result.filter((r) =>
        r.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    // CATEGORY LOGIC
    if (activeCategory !== "all") {
      result = result.filter((r) =>
        r.categories?.includes(activeCategory)
      );
    }

    setFiltered(result);
  };

  // RUN FILTER WHEN search or category changes
  useEffect(() => {
    applyFilters();
  }, [search, activeCategory]);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Find Restaurants</h1>

      {/* SEARCH BAR */}
      <input
        type="text"
        placeholder="Search restaurant..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full p-3 border rounded-lg shadow-sm"
      />

      {/* CATEGORY FILTER */}
      <div className="flex gap-3 overflow-x-auto py-2">
        <button
          onClick={() => setActiveCategory("all")}
          className={`px-4 py-2 rounded-full border ${
            activeCategory === "all"
              ? "bg-blue-600 text-white"
              : "bg-gray-100"
          }`}
        >
          All
        </button>

        {categories.map((cat: any) => (
          <button
            key={cat._id}
            onClick={() => setActiveCategory(cat._id)}
            className={`px-4 py-2 rounded-full border whitespace-nowrap ${
              activeCategory === cat._id
                ? "bg-blue-600 text-white"
                : "bg-gray-100"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* RESTAURANTS LIST */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {filtered.length === 0 ? (
          <p>No restaurants found.</p>
        ) : (
          filtered.map((r) => (
            <Link
              key={r._id}
              href={`/restaurant/${r._id}`}
              className="p-4 bg-white border rounded shadow hover:shadow-lg transition"
            >
              <h2 className="text-xl font-semibold">{r.name}</h2>
              <p className="text-gray-600">{r.address || "No address"}</p>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
