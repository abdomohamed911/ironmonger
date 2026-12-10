import mongoose from "mongoose";

/** Connects once at startup; mongoose pools connections internally. */
export async function connectToDatabase(uri: string, dbName?: string): Promise<void> {
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000, ...(dbName ? { dbName } : {}) });
}

export async function disconnectFromDatabase(): Promise<void> {
  await mongoose.disconnect();
}

export function isDatabaseReady(): boolean {
  return mongoose.connection.readyState === 1;
}
