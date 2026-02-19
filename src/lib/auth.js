import jwt from 'jsonwebtoken';
import { jwtVerify } from 'jose';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

const JWT_SECRET = process.env.JWT_SECRET || 'interview-ai-secret-key-change-in-production';

// Sign a JWT token (Node.js runtime — for API routes)
export function signToken(userId, role = 'user') {
  return jwt.sign({ userId, role }, JWT_SECRET, { expiresIn: '7d' });
}

// Verify JWT from request cookies (Node.js runtime — for API routes)
export function verifyToken(token) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded;
  } catch {
    return null;
  }
}

// Get userId from request (API route helper)
export function getUserIdFromRequest(request) {
  const token = request.cookies.get('token')?.value;
  if (!token) return null;
  const decoded = verifyToken(token);
  return decoded?.userId || null;
}

// Get full auth info from request (API route helper)
export function getAuthFromRequest(request) {
  const token = request.cookies.get('token')?.value;
  if (!token) return null;
  const decoded = verifyToken(token);
  if (!decoded?.userId) return null;
  return { userId: decoded.userId, role: decoded.role || 'user' };
}

// Require admin — returns { userId, role } or NextResponse 403
export async function requireAdmin(request) {
  const { NextResponse } = await import('next/server');
  const auth = getAuthFromRequest(request);
  if (!auth) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }
  if (auth.role !== 'admin') {
    return { error: NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 }) };
  }
  return { auth };
}

// Verify JWT using jose (Edge runtime — for middleware/proxy)
export async function verifyTokenEdge(token) {
  try {
    const secret = new TextEncoder().encode(JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch {
    return null;
  }
}
