"use client";

import { useEffect, useState } from "react";

export default function RestaurantProfile() {
  const [restaurant, setRestaurant] = useState<any>(null);

  useEffect(() => {
    fetch("/api/owner/restaurant")
      .then((res) => res.json())
      .then((data) => setRestaurant(data.restaurant));
  }, []);

  if (!restaurant) return <p>Loading...</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Restaurant Profile</h1>

      <div className="p-4 border rounded bg-white">
        <p><b>Name:</b> {restaurant.name}</p>
        <p><b>Status:</b> {restaurant.status}</p>
        <p><b>Created:</b> {new Date(restaurant.createdAt).toDateString()}</p>
      </div>
    </div>
  );
}
