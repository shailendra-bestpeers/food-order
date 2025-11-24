"use client";

import { useState } from "react";

export default function CreateOwnerPage() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const update = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const createOwner = async () => {
    setLoading(true);
    setMessage("");

    const res = await fetch("/api/super-admin/create-owner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    setLoading(false);

    if (data.success) {
      setMessage("Owner created successfully!");
      setForm({
        fullName: "",
        email: "",
        phone: "",
        password: "",
      });
    } else {
      setMessage(data.error || "Error creating owner");
    }
  };

  return (
    <div className="p-6 max-w-md mx-auto space-y-4">
      <h1 className="text-2xl font-bold">Create Owner</h1>

      <input
        className="border p-2 w-full rounded"
        placeholder="Full Name"
        value={form.fullName}
        onChange={(e) => update("fullName", e.target.value)}
      />

      <input
        className="border p-2 w-full rounded"
        placeholder="Email"
        value={form.email}
        onChange={(e) => update("email", e.target.value)}
      />

      <input
        className="border p-2 w-full rounded"
        placeholder="Phone"
        value={form.phone}
        onChange={(e) => update("phone", e.target.value)}
      />

      <input
        className="border p-2 w-full rounded"
        placeholder="Password"
        type="password"
        value={form.password}
        onChange={(e) => update("password", e.target.value)}
      />

      <button
        onClick={createOwner}
        disabled={loading}
        className="bg-blue-600 text-white px-4 py-2 rounded w-full"
      >
        {loading ? "Creating..." : "Create Owner"}
      </button>

      {message && <p className="text-center text-sm text-gray-700">{message}</p>}
    </div>
  );
}
