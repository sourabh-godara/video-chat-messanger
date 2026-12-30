import jwt, { JwtPayload } from "jsonwebtoken";
const secret = process.env.JWT_ACCESS_SECRET!;

export async function verifySocketAuth(token: string) {
  try {
    if (!token) throw new Error("No token provided");
    const decoded = jwt.verify(token, secret) as JwtPayload;
    if (!decoded || !decoded.sub) throw new Error("Invalid token");
    return decoded.sub;
  } catch (err) {
    console.error("Token verification error:", err);
    throw new Error("Token Verification Failed!");
  }
}
