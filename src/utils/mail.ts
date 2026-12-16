import nodemailer, { Transporter } from "nodemailer";

let transporter: Transporter | null = null;

const isMailConfigured = (): boolean =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const getTransporter = (): Transporter => {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT) || 587;
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465, // 465 = SSL, 587 = STARTTLS
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
};

export type SendMailInput = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

export const sendMail = async ({ to, subject, text, html }: SendMailInput): Promise<void> => {
  if (!isMailConfigured()) {
    // Dev fallback: no SMTP configured -> print the mail instead of failing
    if (process.env.NODE_ENV === "production") {
      throw new Error("Mail service is not configured (SMTP_HOST / SMTP_USER / SMTP_PASS)");
    }
    console.log(`[mail:dev] To: ${to}\nSubject: ${subject}\n${text}`);
    return;
  }

  await getTransporter().sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
    ...(html ? { html } : {}),
  });
};
