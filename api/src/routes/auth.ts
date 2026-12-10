import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { requireAuth, signToken } from "../middleware/auth";
import { HttpError, asyncHandler } from "../middleware/errorHandler";
import { User } from "../models/User";

const registerSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(8, "password must be at least 8 characters").max(72),
  name: z.string().trim().min(1).max(80),
  marketingOptIn: z.boolean().optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export interface AuthRouterOptions {
  jwtSecret: string;
  jwtExpiresIn: string;
}

export function authRouter(options: AuthRouterOptions): Router {
  const router = Router();

  router.post(
    "/register",
    asyncHandler(async (req, res) => {
      const body = registerSchema.parse(req.body);
      const email = body.email.toLowerCase();
      const existing = await User.findOne({ email });
      if (existing) throw new HttpError(409, "That email is already registered", "email_taken");

      const passwordHash = await bcrypt.hash(body.password, 10);
      const user = await User.create({
        email,
        name: body.name,
        passwordHash,
        marketingOptIn: body.marketingOptIn ?? false,
      });
      const token = signToken(
        { sub: user.id, email: user.email, role: user.role },
        options.jwtSecret,
        options.jwtExpiresIn,
      );
      res.status(201).json({
        token,
        user: { id: user.id, email: user.email, name: user.name, role: user.role },
      });
    }),
  );

  router.post(
    "/login",
    asyncHandler(async (req, res) => {
      const body = loginSchema.parse(req.body);
      const user = await User.findOne({ email: body.email.toLowerCase() }).select("+passwordHash");
      if (!user) throw new HttpError(401, "Email or password is incorrect", "invalid_credentials");

      const valid = await user.verifyPassword(body.password);
      if (!valid) throw new HttpError(401, "Email or password is incorrect", "invalid_credentials");

      const token = signToken(
        { sub: user.id, email: user.email, role: user.role },
        options.jwtSecret,
        options.jwtExpiresIn,
      );
      res.json({
        token,
        user: { id: user.id, email: user.email, name: user.name, role: user.role },
      });
    }),
  );

  router.get(
    "/me",
    requireAuth(options.jwtSecret),
    asyncHandler(async (req, res) => {
      const user = await User.findById(req.user?.id);
      if (!user) throw new HttpError(404, "User not found", "user_not_found");
      res.json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          createdAt: user.createdAt,
        },
      });
    }),
  );

  return router;
}
