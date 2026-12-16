import { OTP_TTL, OtpPurpose, generateOtp, getResendWaitSeconds, saveOtp, deleteOtp } from "../utils/otp";
import { sendMail } from "../utils/mail";

const PURPOSE_LABEL: Record<OtpPurpose, string> = {
  "change-password": "đổi mật khẩu",
  "forgot-password": "đặt lại mật khẩu",
};

const buildMail = (otp: string, purpose: OtpPurpose) => {
  const minutes = OTP_TTL / 60;
  const label = PURPOSE_LABEL[purpose];
  return {
    subject: `Mã OTP ${label} - IELTS Practice`,
    text:
      `Mã OTP ${label} của bạn là: ${otp}\n` +
      `Mã có hiệu lực trong ${minutes} phút. Không chia sẻ mã này với bất kỳ ai.\n` +
      `Nếu bạn không yêu cầu, hãy bỏ qua email này.`,
    html:
      `<div style="font-family:Arial,sans-serif;max-width:480px">` +
      `<h2 style="color:#062962">IELTS Practice</h2>` +
      `<p>Mã OTP ${label} của bạn là:</p>` +
      `<p style="font-size:32px;letter-spacing:8px;font-weight:bold;color:#062962">${otp}</p>` +
      `<p>Mã có hiệu lực trong <b>${minutes} phút</b>. Không chia sẻ mã này với bất kỳ ai.</p>` +
      `<p style="color:#697586;font-size:12px">Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>` +
      `</div>`,
  };
};

export class OtpCooldownError extends Error {
  constructor(public retryAfterSeconds: number) {
    super(`Please wait ${retryAfterSeconds}s before requesting a new OTP`);
  }
}

export const otpService = {
  /**
   * Tạo OTP, lưu Redis và gửi qua email.
   * Ném OtpCooldownError nếu gửi lại quá nhanh.
   */
  async sendEmailOtp(user: { id: string; email: string }, purpose: OtpPurpose): Promise<void> {
    const wait = await getResendWaitSeconds(user.id, purpose);
    if (wait > 0) throw new OtpCooldownError(wait);

    const otp = generateOtp();
    await saveOtp(user.id, otp, purpose);

    try {
      await sendMail({ to: user.email, ...buildMail(otp, purpose) });
    } catch (err) {
      // Gửi mail lỗi -> bỏ OTP để người dùng không bị khoá bởi cooldown
      await deleteOtp(user.id, purpose);
      throw err;
    }
  },
};
