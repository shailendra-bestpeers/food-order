// src/lib/db.ts
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI!;
if (!MONGODB_URI) throw new Error("Please define the MONGODB_URI env var");

declare global {
  // for hot reload in dev
  var _mongoClientPromise: Promise<typeof mongoose> | undefined;
  var _mongoose: { conn: any; promise?: Promise<any> } | undefined;
}

let cached = (global as any)._mongoose || { conn: null, promise: null };

if (!cached.promise) {
  cached.promise = mongoose.connect(MONGODB_URI, {
    // keep default options, or add useNewUrlParser etc if needed
  }).then((m) => m);
}

async function dbConnect() {
  if (cached.conn) return cached.conn;
  cached.conn = await cached.promise;
  (global as any)._mongoose = cached;
  return cached.conn;
}

export default dbConnect;
