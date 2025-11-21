"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function HomePage() {
  const [restaurants, setRestaurants] = useState([]);

  useEffect(() => {
    fetch("/api/restaurants")
      .then((res) => res.json())
      .then((data) => setRestaurants(data.restaurants));
  }, []);

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Restaurants</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {restaurants.map((r: any) => (
          <Link
            key={r._id}
            href={`/restaurant/${r._id}`}
            className="p-4 bg-white border rounded shadow hover:shadow-lg transition"
          >
            <h2 className="text-xl font-semibold">{r.name}</h2>
            <p className="text-gray-600">{r.address || "No address provided"}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
