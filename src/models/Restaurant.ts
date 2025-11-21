import mongoose, { Schema, Document } from "mongoose";

export interface IRestaurant extends Document {
  ownerId: mongoose.Types.ObjectId;
  name: string;
  address?: string;
  status: "pending" | "approved" | "blocked";
  createdAt: Date;
}

const RestaurantSchema = new Schema<IRestaurant>({
  ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true },
  address: String,
  status: { type: String, enum: ["pending", "approved", "blocked"], default: "pending" },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.Restaurant || mongoose.model<IRestaurant>("Restaurant", RestaurantSchema);
