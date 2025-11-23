"use client";

import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type AddressType = {
  _id?: string;
  fullName: string;
  phone: string;
  email?: string;
  house: string;
  street?: string;
  city: string;
  state?: string;
  pincode: string;
  landmark?: string;
  instructions?: string;
};

export default function CheckoutPage() {
  const router = useRouter();
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const [loading, setLoading] = useState(false);

  const total = cartItems.reduce((sum, item) => {
    const addonsPrice = item.addons.reduce((a, b) => a + b.price, 0);
    return sum + (item.price + addonsPrice) * item.quantity;
  }, 0);

  // Addresses
  const [addresses, setAddresses] = useState<AddressType[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

  // Inline form for new address (same structure)
  const [form, setForm] = useState<AddressType>({
    fullName: "",
    phone: "",
    email: "",
    house: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
    landmark: "",
    instructions: "",
  });

  // whether to save this address to address book
  const [saveToBook, setSaveToBook] = useState(true);

  // load saved addresses
  const loadAddresses = async () => {
    const res = await fetch("/api/user/addresses");
    const data = await res.json();
    if (data.success) {
      setAddresses(data.addresses || []);
      if ((data.addresses || []).length > 0) {
        setSelectedAddressId((data.addresses || [])[0]._id);
      }
    } else {
      setAddresses([]);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const updateForm = (field: keyof AddressType, value: string) =>
    setForm((p) => ({ ...p, [field]: value }));

  const saveAddress = async () => {
    // create address (returns created address)
    const res = await fetch("/api/user/addresses/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (data.success) {
      await loadAddresses();
      setSelectedAddressId(data.address._id);
      return data.address;
    } else {
      alert(data.error || "Failed to save address");
      return null;
    }
  };

  const placeOrder = async () => {
    if (cartItems.length === 0) {
      alert("Cart is empty!");
      return;
    }

    // select address: either existing or inline form
    let addressToSend: any = null;

    if (selectedAddressId) {
      // use saved address object
      addressToSend = addresses.find((a) => a._id === selectedAddressId);
    } else {
      // using inline form — basic validation
      if (!form.fullName || !form.phone || !form.house || !form.city || !form.pincode) {
        alert("Please fill required address fields.");
        return;
      }

      if (saveToBook) {
        const saved = await saveAddress();
        if (!saved) return;
        addressToSend = saved;
      } else {
        addressToSend = form;
      }
    }

    setLoading(true);
    try {
      const res = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cartItems,
          address: addressToSend,
          total,
          paymentMethod: "COD",
        }),
      });

      const data = await res.json();
      setLoading(false);

      if (data.success) {
        // optional: clear cart via dispatch if you want (call clearCart action)
        router.push(`/order-success/${data.orderId}`);
      } else {
        alert(data.error || "Failed to place order");
      }
    } catch (err) {
      setLoading(false);
      alert("Failed to place order");
    }
  };

  const deleteAddress = async (id: string) => {
    if (!confirm("Delete this address?")) return;
    const res = await fetch("/api/user/addresses/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    if (data.success) {
      loadAddresses();
      if (selectedAddressId === id) setSelectedAddressId(null);
    } else {
      alert(data.error || "Failed to delete");
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold">Checkout</h1>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Left: Address book & new address */}
        <div className="space-y-4">
          <div className="bg-white border rounded p-4">
            <h2 className="text-lg font-semibold">Saved Addresses</h2>

            {addresses.length === 0 && (
              <p className="text-gray-600">No saved addresses yet.</p>
            )}

            <div className="space-y-2 mt-3">
              {addresses.map((a) => (
                <div
                  key={a._id}
                  className={`p-3 border rounded flex justify-between items-start ${
                    selectedAddressId === a._id ? "ring-2 ring-blue-300" : ""
                  }`}
                >
                  <div>
                    <div className="font-medium">{a.fullName} — {a.phone}</div>
                    <div className="text-sm text-gray-600">
                      {a.house}, {a.street ? a.street + ", " : ""}{a.city} - {a.pincode}
                      {a.landmark ? " • " + a.landmark : ""}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <input
                      type="radio"
                      name="selectedAddress"
                      checked={selectedAddressId === a._id}
                      onChange={() => setSelectedAddressId(a._id)}
                    />
                    <button
                      onClick={() => deleteAddress(a._id!)}
                      className="text-sm text-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* New Address Form */}
          <div className="bg-white border rounded p-4 space-y-3">
            <h2 className="text-lg font-semibold">Add / Use New Address</h2>

            <input className="input" placeholder="Full Name" value={form.fullName} onChange={(e) => updateForm("fullName", e.target.value)} />
            <input className="input" placeholder="Phone" value={form.phone} onChange={(e) => updateForm("phone", e.target.value)} />
            <input className="input" placeholder="Email (optional)" value={form.email} onChange={(e) => updateForm("email", e.target.value)} />

            <input className="input" placeholder="House / Flat No." value={form.house} onChange={(e) => updateForm("house", e.target.value)} />
            <input className="input" placeholder="Street / Area" value={form.street} onChange={(e) => updateForm("street", e.target.value)} />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input className="input" placeholder="City" value={form.city} onChange={(e) => updateForm("city", e.target.value)} />
              <input className="input" placeholder="State" value={form.state} onChange={(e) => updateForm("state", e.target.value)} />
              <input className="input" placeholder="Pincode" value={form.pincode} onChange={(e) => updateForm("pincode", e.target.value)} />
            </div>

            <input className="input" placeholder="Landmark (optional)" value={form.landmark} onChange={(e) => updateForm("landmark", e.target.value)} />
            <textarea className="input" rows={2} placeholder="Delivery instructions" value={form.instructions} onChange={(e) => updateForm("instructions", e.target.value)} />

            <div className="flex items-center gap-2">
              <input type="checkbox" checked={saveToBook} onChange={(e) => setSaveToBook(e.target.checked)} />
              <span className="text-sm">Save this address to my address book</span>
            </div>

            <div>
              <button onClick={async () => {
                // Use this new address without saving OR save and select based on checkbox
                if (saveToBook) {
                  const saved = await saveAddress();
                  if (saved) setSelectedAddressId(saved._id);
                } else {
                  setSelectedAddressId(null);
                  // keep the form as chosen address for placeOrder
                }
                alert("Address selected. Now press Place Order.");
              }} className="bg-blue-600 text-white px-4 py-2 rounded">
                Use This Address
              </button>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="bg-white border rounded p-4 space-y-4">
          <h2 className="text-lg font-semibold">Order Summary</h2>

          {cartItems.map((item) => {
            const addonsPrice = item.addons.reduce((a, b) => a + b.price, 0);
            const itemTotal = (item.price + addonsPrice) * item.quantity;
            return (
              <div key={item.id} className="flex justify-between">
                <div>
                  <div className="font-medium">{item.name} × {item.quantity}</div>
                  {item.addons.length > 0 && (
                    <ul className="text-sm text-gray-600">
                      {item.addons.map((ad, i) => <li key={i}>+ {ad.name} (₹{ad.price})</li>)}
                    </ul>
                  )}
                </div>
                <div className="font-semibold">₹{itemTotal}</div>
              </div>
            );
          })}

          <div className="flex justify-between pt-2 border-t font-bold">
            <div>Total</div>
            <div>₹{total}</div>
          </div>

          <button disabled={loading} onClick={placeOrder} className="w-full bg-green-600 text-white py-2 rounded">
            {loading ? "Placing Order..." : "Place Order (COD)"}
          </button>
        </div>
      </div>
    </div>
  );
}
