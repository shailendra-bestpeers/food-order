// app/api/order/place/route.ts
import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import MenuItem from "@/models/MenuItem";
import Restaurant from "@/models/Restaurant";
import { verifyToken } from "@/lib/auth";

export async function POST(req: Request) {
  await dbConnect();

  try {
    const body = await req.json();
    const { items, address, paymentMethod } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Invalid items" }, { status: 400 });
    }

    // auth
    const token = req.headers.get("cookie")?.split("token=")[1]?.split(";")[0];
    const user = token ? verifyToken(token) : null;
    if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    // Find the restaurant from first item to link order to a single restaurant
    const firstMenu = await MenuItem.findById(items[0].id);
    if (!firstMenu) return NextResponse.json({ error: "Menu item not found" }, { status: 404 });

    const restaurantId = firstMenu.restaurantId;
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });

    // Recalculate total and build order items array
    let total = 0;
    const orderItems = [];

    for (const it of items) {
      const menu = await MenuItem.findById(it.id).populate("addons");
      if (!menu) return NextResponse.json({ error: `Menu item ${it.id} not found` }, { status: 404 });

      // base price from DB
      const basePrice = Number(menu.price || 0);
      let addonDetails: any[] = [];

      // if client selected addons, map them and sum price
      if (Array.isArray(it.addons) && it.addons.length > 0) {
        // menu.addons is array of addon ids; we will match client-selected ids to find addon price/name
        for (const sel of it.addons) {
          // sel is either {addonId, name, price} or just id; support both
          if (sel.addonId || sel.id) {
            const aid = sel.addonId ?? sel.id;
            // try to find addon in menu.addons (populated) or fetch from Addon collection
            const found = (menu.addons || []).find((a: any) => a._id?.toString() === aid.toString());
            if (found) addonDetails.push({ addonId: found._id, name: found.name, price: Number(found.price) });
            else {
              // fallback: use provided name/price if present (less secure)
              if (sel.name && sel.price) addonDetails.push({ addonId: aid, name: sel.name, price: Number(sel.price) });
            }
          } else if (typeof sel === "string") {
            // addon was sent as id string
            const found = (menu.addons || []).find((a: any) => a._id?.toString() === sel);
            if (found) addonDetails.push({ addonId: found._id, name: found.name, price: Number(found.price) });
          }
        }
      }

      const qty = Number(it.quantity || 1);
      const addonSum = addonDetails.reduce((s, a) => s + Number(a.price || 0), 0);
      const linePrice = (basePrice + addonSum) * qty;

      total += linePrice;

      orderItems.push({
        menuItemId: menu._id,
        quantity: qty,
        price: basePrice,
        selectedAddons: addonDetails,
      });
    }

    // Create order
    const order = await Order.create({
      userId: user.id,
      restaurantId,
      items: orderItems,
      total,
      status: "pending",
      // store address and payment info on order (optional)
      // @ts-ignore
      address: address || "",
      // @ts-ignore
      paymentMethod: paymentMethod || "COD",
    });

    return NextResponse.json({ success: true, orderId: order._id });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: "Server error", details: err.message }, { status: 500 });
  }
}
