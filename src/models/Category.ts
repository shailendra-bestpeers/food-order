import mongoose, { Schema, Document } from "mongoose";

export interface ICategory extends Document {
  name: string;
  createdBy: mongoose.Types.ObjectId | null;
}

const CategorySchema = new Schema<ICategory>({
  name: { type: String, required: true },
  createdBy: { type: Schema.Types.ObjectId, ref: "User", default: null }
}, { timestamps: true });

export default mongoose.models.Category ||
  mongoose.model<ICategory>("Category", CategorySchema);
