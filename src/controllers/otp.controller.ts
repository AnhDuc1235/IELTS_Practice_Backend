import { Request, Response } from "express";
import { userService } from "../services/user.service";
import { OtpCooldownError, otpService } from "../services/otp.service";
import { OtpPurpose } from "../utils/otp";

const handleSend = async (
  res: Response,
  user: { id: string; email: string },
  purpose: OtpPurpose,
) => {
  try {
    await otpService.sendEmailOtp(user, purpose);
    return res.json({ success: true, message: "OTP has been sent" });
  } catch (error) {
    if (error instanceof OtpCooldownError) {
      res.set("Retry-After", String(error.retryAfterSeconds));
      return res.status(429).json({
        success: false,
        message: error.message,
        retryAfterSeconds: error.retryAfterSeconds,
      });
    }
    console.error("Send OTP failed:", error);
    return res.status(500).json({ success: false, message: "Cannot send OTP email, please try again later" });
  }
};

export const otpController = {
  // POST /otp/send - Người dùng đã đăng nhập xin OTP để đổi mật khẩu
  sendOtp: async (req: Request, res: Response) => {
    const user = await userService.find(req.user!.id as string);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    return handleSend(res, user, "change-password");
  },

  // POST /otp/forgot-email - Quên mật khẩu: xin OTP bằng email
  sendOtpByEmail: async (req: Request, res: Response) => {
    const user = await userService.findByEmail(req.body.email);

    // Không tiết lộ email có tồn tại hay không (chống dò tài khoản)
    if (!user) {
      return res.json({ success: true, message: "OTP has been sent" });
    }
    return handleSend(res, user, "forgot-password");
  },
};
