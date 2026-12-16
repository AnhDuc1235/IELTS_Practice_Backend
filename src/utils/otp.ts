import crypto from "crypto";
import { redisClient } from "./redis";

// Mỗi mục đích dùng OTP có không gian lưu riêng, OTP của việc này không dùng được cho việc khác
export type OtpPurpose = "change-password" | "forgot-password";

export const OTP_TTL = 5 * 60; // OTP sống 5 phút
export const OTP_RESEND_COOLDOWN = 60; // phải đợi 60s mới được gửi lại
export const OTP_MAX_ATTEMPTS = 5; // nhập sai quá 5 lần thì OTP bị huỷ

const otpKey = (purpose: OtpPurpose, userId: string) => `otp:${purpose}:${userId}`;
const attemptsKey = (purpose: OtpPurpose, userId: string) => `otp-attempts:${purpose}:${userId}`;
const cooldownKey = (purpose: OtpPurpose, userId: string) => `otp-cooldown:${purpose}:${userId}`;

// Chỉ lưu bản băm trong Redis để lộ Redis cũng không lộ OTP
const hashOtp = (otp: string): string =>
  crypto
    .createHmac("sha256", process.env.JWT_SECRET || "otp-secret")
    .update(otp)
    .digest("hex");

const safeEqual = (a: string, b: string): boolean => {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
};

export const generateOtp = (): string => {
  return crypto.randomInt(100000, 1000000).toString();
};

/**
 * Còn bao nhiêu giây nữa mới được gửi lại OTP (0 = gửi được ngay).
 */
export const getResendWaitSeconds = async (userId: string, purpose: OtpPurpose): Promise<number> => {
  const ttl = await redisClient.ttl(cooldownKey(purpose, userId));
  return ttl > 0 ? ttl : 0;
};

export const saveOtp = async (userId: string, otp: string, purpose: OtpPurpose): Promise<void> => {
  await redisClient
    .multi()
    .set(otpKey(purpose, userId), hashOtp(otp), { EX: OTP_TTL })
    .del(attemptsKey(purpose, userId)) // OTP mới -> đếm lại số lần nhập sai
    .set(cooldownKey(purpose, userId), "1", { EX: OTP_RESEND_COOLDOWN })
    .exec();
};

export const verifyOtp = async (userId: string, otp: string, purpose: OtpPurpose): Promise<boolean> => {
  const key = otpKey(purpose, userId);
  const stored = await redisClient.get(key);
  if (!stored) return false;

  const input = typeof otp === "string" ? otp.trim() : "";
  if (safeEqual(stored, hashOtp(input))) {
    await redisClient.del([key, attemptsKey(purpose, userId)]);
    return true;
  }

  // Sai: tăng bộ đếm, quá giới hạn thì huỷ OTP (chống dò 6 chữ số)
  const attempts = await redisClient.incr(attemptsKey(purpose, userId));
  if (attempts === 1) await redisClient.expire(attemptsKey(purpose, userId), OTP_TTL);
  if (attempts >= OTP_MAX_ATTEMPTS) {
    await redisClient.del([key, attemptsKey(purpose, userId)]);
  }
  return false;
};

export const deleteOtp = async (userId: string, purpose: OtpPurpose): Promise<void> => {
  await redisClient.del([
    otpKey(purpose, userId),
    attemptsKey(purpose, userId),
    cooldownKey(purpose, userId), // huỷ luôn cooldown để người dùng xin lại được ngay
  ]);
};
