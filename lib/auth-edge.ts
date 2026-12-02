import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "your-super-secret-key-change-this"
);

export interface EdgeJWTPayload {
  userId: string;
  email: string;
  name: string;
  role?: string;
}

export async function verifyTokenEdge(
  token: string
): Promise<EdgeJWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as EdgeJWTPayload;
  } catch (error) {
    console.error("Edge token verify failed:", error);
    return null;
  }
}