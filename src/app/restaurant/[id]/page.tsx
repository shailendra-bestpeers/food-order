"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { addToCart } from "@/redux/slices/cartSlice";

export default function RestaurantMenu() {
  const { id } = useParams();
  const [data, setData] = useState<any>(null);
  const dispatch = useDispatch();

  useEffect(() => {
    fetch(`/api/restaurants/${id}`)
      .then((res) => res.json())
      .then((info) => setData(info));
  }, [id]);

  if (!data) return <p>Loading...</p>;

  const { restaurant, items } = data;

  const handleAddToCart = (item: any) => {
    dispatch(
      addToCart({
        id: item._id,
        restaurantId: restaurant._id,   
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: 1,
        addons: [],                    
      })
    );

    alert("Added to cart!");
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">{restaurant.name}</h1>

      <div className="space-y-4">
        {items.map((item: any) => (
          <div key={item._id} className="p-4 border bg-white rounded">
            <div className="flex justify-between">
              <div>
                <h2 className="text-xl font-semibold">{item.name}</h2>
                <p className="text-gray-700">{item.description}</p>
                <p className="text-green-700 font-bold">₹{item.price}</p>
              </div>
              <img
                src={item.image}
                className="w-24 h-24 rounded object-cover"
              />
            </div>

            <button
              onClick={() => handleAddToCart(item)}
              className="mt-2 bg-blue-600 text-white px-4 py-1 rounded"
            >
              Add to Cart
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
