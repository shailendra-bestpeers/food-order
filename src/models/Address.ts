import mongoose, { Schema, Document } from "mongoose";

export interface IAddress extends Document {
  userId: mongoose.Types.ObjectId;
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
}

const AddressSchema = new Schema<IAddress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String },
    house: { type: String, required: true },
    street: { type: String },
    city: { type: String, required: true },
    state: { type: String },
    pincode: { type: String, required: true },
    landmark: { type: String },
    instructions: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.Address ||
  mongoose.model<IAddress>("Address", AddressSchema);
