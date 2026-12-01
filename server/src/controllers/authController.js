import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { signToken } from '../middleware/auth.js';
import { serializeUser } from '../utils/serialize.js';
import { env } from '../config/env.js';

function setAuthCookie(res, token) {
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export async function register(req, res) {
  const { username, email, password, fullName } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  const normalizedUsername = username.toLowerCase().trim();

  const existing = await User.findOne({
    $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
  }).lean();
  if (existing) {
    throw new ApiError(409, existing.email === normalizedEmail ? 'Email is already registered' : 'Username is already taken');
  }

  const user = await User.create({
    username: normalizedUsername,
    email: normalizedEmail,
    password,
    fullName: fullName.trim(),
  });

  const token = signToken(user);
  setAuthCookie(res, token);
  return res.status(201).json({
    success: true,
    data: { token, user: serializeUser(user, user._id) },
    message: 'Welcome to Verve!',
  });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Incorrect email or password');
  }

  user.lastSeen = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user);
  setAuthCookie(res, token);
  return res.json({
    success: true,
    data: { token, user: serializeUser(user, user._id) },
    message: 'Signed in successfully',
  });
}

export function logout(_req, res) {
  res.clearCookie('token');
  res.json({ success: true, data: null, message: 'Signed out' });
}

export function me(req, res) {
  return res.json({ success: true, data: { user: serializeUser(req.user, req.user._id) } });
}
