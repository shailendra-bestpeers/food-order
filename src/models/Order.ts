import mongoose, { Schema, Document } from "mongoose";

export interface IOrderItemAddon {
  addonId: mongoose.Types.ObjectId;
  name: string;
  price: number;
}

export interface IOrderItem {
  menuItemId: mongoose.Types.ObjectId;
  quantity: number;
  price: number;
  selectedAddons: IOrderItemAddon[];
}

export interface IOrder extends Document {
  userId: mongoose.Types.ObjectId;
  restaurantId: mongoose.Types.ObjectId;
  items: IOrderItem[];
  total: number;
  status: "pending" | "preparing" | "out_for_delivery" | "delivered";
}

const OrderSchema = new Schema<IOrder>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true },
  items: [
    {
      menuItemId: { type: Schema.Types.ObjectId, ref: "MenuItem", required: true },
      quantity: { type: Number, required: true },
      price: { type: Number, required: true },
      selectedAddons: [
        {
          addonId: { type: Schema.Types.ObjectId, ref: "Addon", required: true },
          name: String,
          price: Number,
        },
      ],
    },
  ],
  total: { type: Number, required: true },
  status: {
    type: String,
    enum: ["pending", "preparing", "out_for_delivery", "delivered"],
    default: "pending"
  },
}, { timestamps: true });

export default mongoose.models.Order ||
  mongoose.model<IOrder>("Order", OrderSchema);
