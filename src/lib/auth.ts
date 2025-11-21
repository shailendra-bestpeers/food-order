import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";

export interface AuthUserPayload extends JwtPayload {
  id: string;
  role: "admin" | "owner" | "user";
}

const JWT_SECRET = process.env.JWT_SECRET!;
if (!JWT_SECRET) throw new Error("JWT_SECRET not set");

// SIGN TOKEN (owner/admin/user)
export function signToken(payload: AuthUserPayload) {
  const options: SignOptions = { expiresIn: "7d" };
  return jwt.sign(payload, JWT_SECRET as jwt.Secret, options);
}

// VERIFY TOKEN
export function verifyToken(token: string): AuthUserPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET as jwt.Secret) as AuthUserPayload;
  } catch (err) {
    return null;
  }
}
