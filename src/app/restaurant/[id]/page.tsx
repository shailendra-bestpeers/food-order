"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { addToCart } from "@/redux/slices/cartSlice";
import AddonsModal from "@/components/AddonsModal";

export default function RestaurantMenu() {
  const { id } = useParams();
  const [data, setData] = useState<any>(null);
  const dispatch = useDispatch();

  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);

  // ⭐ STATES
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [vegFilter, setVegFilter] = useState<"all" | "veg" | "nonveg">("all");

  // ⭐ REFS FOR AUTO-SCROLL
  const sectionRefs = useRef<{ [key: string]: HTMLElement | null }>({});

  useEffect(() => {
    fetch(`/api/restaurants/${id}`)
      .then((res) => res.json())
      .then((info) => {
        setData(info);
      });
  }, [id]);

  if (!data) return <p>Loading...</p>;

  const { restaurant, items, categories, addons } = data;

  // ⭐ FILTER ITEMS (search + veg + activeCategory optional)
  const filtered = items.filter((i: any) => {
    // Veg filter
    if (vegFilter !== "all" && i.type !== vegFilter) return false;

    // Search filter
    if (
      search.trim() &&
      !(
        i.name.toLowerCase().includes(search.toLowerCase()) ||
        i.description?.toLowerCase().includes(search.toLowerCase())
      )
    )
      return false;

    return true;
  });

  // ⭐ GROUP FILTERED ITEMS BY CATEGORY
  const groupedItems = categories
    .map((cat: any) => ({
      category: cat,
      items: filtered.filter((i: any) => i.categoryId?._id === cat._id),
    }))
    .filter((g:any) => g.items.length > 0);

  // ⭐ Auto-scroll when clicking category
  const handleCategoryClick = (catId: string) => {
    setActiveCategory(catId);

    if (catId === "all") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const section = sectionRefs.current[catId];
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // ⭐ Add to cart with addons
  const handleConfirmAddons = (selectedAddonIds: string[]) => {
    const selectedAddonObjects = selectedAddonIds
      .map((aid) => addons.find((a: any) => a._id === aid))
      .filter(Boolean)
      .map((a: any) => ({
        addonId: a._id,
        name: a.name,
        price: a.price,
      }));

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

    setShowModal(false);
    setSelectedItem(null);
  };

  return (
    <div className="p-6 space-y-6">

      {/* ⭐ Restaurant Name */}
      <h1 className="text-3xl font-bold">{restaurant.name}</h1>

      {/* ⭐ Search bar */}
      <input
        type="text"
        placeholder="Search dishes..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full p-3 border rounded-lg shadow-sm"
      />

      {/* ⭐ VEG / NON-VEG FILTER */}
      <div className="flex gap-3 mt-3">
        <button
          onClick={() => setVegFilter("all")}
          className={`px-4 py-2 rounded-full border ${
            vegFilter === "all" ? "bg-green-600 text-white" : "bg-gray-100"
          }`}
        >
          All
        </button>

        <button
          onClick={() => setVegFilter("veg")}
          className={`px-4 py-2 rounded-full border ${
            vegFilter === "veg" ? "bg-green-600 text-white" : "bg-gray-100"
          }`}
        >
          Veg
        </button>

        <button
          onClick={() => setVegFilter("nonveg")}
          className={`px-4 py-2 rounded-full border ${
            vegFilter === "nonveg" ? "bg-green-600 text-white" : "bg-gray-100"
          }`}
        >
          Non-veg
        </button>
      </div>

      {/* ⭐ CATEGORY TABS (Sticky + Auto-scroll) */}
      <div className="sticky top-0 bg-white z-20 py-2 flex gap-3 overflow-x-auto border-b shadow-sm mt-3">
        <button
          onClick={() => handleCategoryClick("all")}
          className={`px-4 py-2 rounded-full border ${
            activeCategory === "all" ? "bg-blue-600 text-white" : "bg-gray-100"
          }`}
        >
          All
        </button>

        {categories.map((cat: any) => (
          <button
            key={cat._id}
            onClick={() => handleCategoryClick(cat._id)}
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

      {/* ⭐ GROUPED ITEMS (Swiggy-style) */}
      <div className="space-y-10">
        {groupedItems.map(({ category, items }: any) => (
         <div
  key={category._id}
  ref={(el) => {
    sectionRefs.current[category._id] = el;
  }}
>
            <h2 className="text-2xl font-bold mb-4">{category.name}</h2>

            {items.map((item: any) => (
              <div key={item._id} className="p-4 border bg-white rounded mb-4">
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
                  onClick={() => {
                    setSelectedItem(item);
                    setShowModal(true);
                  }}
                  className="mt-2 bg-blue-600 text-white px-4 py-1 rounded"
                >
                  Add to Cart
                </button>
              </div>
            ))}
          </div>
        ))}

        {groupedItems.length === 0 && (
          <p className="text-gray-600">No dishes found.</p>
        )}
      </div>

      {/* ⭐ Addon Modal */}
      {showModal && (
        <AddonsModal
          item={selectedItem}
          addons={addons}
          onClose={() => setShowModal(false)}
          onConfirm={handleConfirmAddons}
        />
      )}
    </div>
  );
}
