"use client";

import { useState } from "react";

export default function AddonsModal({ item, addons, onClose, onConfirm }: any) {
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded w-full max-w-md space-y-4">
        <h2 className="text-xl font-bold">Customize {item.name}</h2>

        <div className="max-h-60 overflow-y-auto space-y-2">
          {addons.length === 0 && <p>No addons available</p>}

          {addons.map((ad: any) => (
            <label
              key={ad._id}
              className="flex justify-between items-center border p-2 rounded cursor-pointer"
            >
              <div>
                <p className="font-medium">{ad.name}</p>
                <p className="text-sm text-gray-600">₹{ad.price}</p>
              </div>

              <input
                type="checkbox"
                checked={selected.includes(ad._id)}
                onChange={() => toggle(ad._id)}
              />
            </label>
          ))}
        </div>

        <div className="flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 border rounded">
            Cancel
          </button>

          <button
            onClick={() => onConfirm(selected)}
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            Add to cart
          </button>
        </div>
      </div>
    </div>
  );
}
