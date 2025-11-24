import mongoose, { Schema, Document } from "mongoose";

export interface IMenuItem extends Document {
  restaurantId: mongoose.Types.ObjectId;
  name: string;
  description: string;
  price: number;
  image: string;
  categoryId: mongoose.Types.ObjectId;
  subcategoryId: mongoose.Types.ObjectId;
  addons: mongoose.Types.ObjectId[];
}
const MenuItemSchema = new mongoose.Schema({
  name: String,
  description: String,
  price: Number,
  image: String,
  restaurantId: mongoose.Schema.Types.ObjectId,

  type: {
    type: String,
    enum: ["veg", "nonveg"],
    required: true,
  },

  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
  subcategoryId: { type: mongoose.Schema.Types.ObjectId, ref: "SubCategory" },
  addons: [{ type: mongoose.Schema.Types.ObjectId, ref: "Addon" }],
});


export default mongoose.models.MenuItem ||
  mongoose.model<IMenuItem>("MenuItem", MenuItemSchema);
