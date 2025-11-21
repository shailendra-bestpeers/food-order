import mongoose, { Schema, Document } from "mongoose";

export interface IAddon extends Document {
  restaurantId: mongoose.Types.ObjectId;
  name: string;
  price: number;
}

const AddonSchema = new Schema<IAddon>({
  restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
}, { timestamps: true });

export default mongoose.models.Addon ||
  mongoose.model<IAddon>("Addon", AddonSchema);
