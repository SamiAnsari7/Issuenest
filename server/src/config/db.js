import mongoose from "mongoose";

export async function connectToDatabase() {
  const connectionString = process.env.MONGODB_URI;

  if (!connectionString) {
    throw new Error("MONGODB_URI is missing from the server environment.");
  }

  await mongoose.connect(connectionString);
  console.log("Connected to MongoDB");
}
