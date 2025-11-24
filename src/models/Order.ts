import mongoose, { Schema, Document } from "mongoose";

export interface IOrderItemAddon {
  addonId: mongoose.Types.ObjectId | null;
  name: string;
  price: number;
}

export interface IOrderItem {
  menuItemId: mongoose.Types.ObjectId;
  name: string;
  quantity: number;
  price: number;
  selectedAddons: IOrderItemAddon[];
}

export interface IOrder extends Document {
  userId: mongoose.Types.ObjectId;
  restaurantId: mongoose.Types.ObjectId;
  items: IOrderItem[];
  address: any;
  total: number;
  paymentMethod: string;
  status: "pending" | "preparing" | "out_for_delivery" | "delivered";
}

const OrderSchema = new Schema<IOrder>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },

    restaurantId: {
      type: Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
    },

    items: [
      {
        menuItemId: { type: Schema.Types.ObjectId, ref: "MenuItem", required: true },
        name: String,
        quantity: Number,
        price: Number,
        selectedAddons: [
          {
            addonId: { type: Schema.Types.ObjectId, ref: "Addon", default: null },
            name: String,
            price: Number,
          },
        ],
      },
    ],

    // ⭐ Address Added
    address: {
      type: Object,
      required: true,
    },

    // ⭐ COD, Online, Wallet, UPI
    paymentMethod: {
      type: String,
      default: "COD",
    },

    total: { type: Number, required: true },

    status: {
      type: String,
      enum: ["pending", "preparing", "out_for_delivery", "delivered"],
      default: "pending",
    },
  },
  { timestamps: true }
);

export default mongoose.models.Order ||
  mongoose.model<IOrder>("Order", OrderSchema);
