import nodemailer from "nodemailer";

interface SendResetEmailInput {
  email: string;
  name: string;
  resetUrl: string;
}

export async function sendPasswordResetEmail({
  email,
  name,
  resetUrl,
}: SendResetEmailInput): Promise<{ sentViaSmtp: boolean }> {
  const host = process.env.SMTP_HOST?.trim();

  if (!host) {
    console.info(`[Recuperação de senha] Link para ${email}: ${resetUrl}`);
    return { sentViaSmtp: false };
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const from = process.env.SMTP_FROM?.trim() || "Fígado Magro app <no-reply@localhost>";

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    ...(user && pass ? { auth: { user, pass } } : {}),
  });

  const greeting = name ? `Olá, ${name}!` : "Olá!";

  await transporter.sendMail({
    from,
    to: email,
    subject: "Redefinição de senha - Fígado Magro app",
    text: `${greeting}\n\nRecebemos um pedido para redefinir a sua senha no Fígado Magro app.\nAcesse o link abaixo (válido por 30 minutos):\n\n${resetUrl}\n\nSe você não pediu isso, pode ignorar este e-mail.`,
    html: `
      <div style="font-family: sans-serif; line-height: 1.6; color: #2f3b21; max-width: 520px; margin: 0 auto;">
        <h2>${greeting}</h2>
        <p>Recebemos um pedido para redefinir a sua senha no <strong>Fígado Magro app</strong>.</p>
        <p>Clique no botão abaixo para criar uma nova senha (o link vale por 30 minutos):</p>
        <p style="margin: 24px 0;">
          <a href="${resetUrl}" style="background: #647541; color: #ffffff; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: 600;">
            Redefinir minha senha
          </a>
        </p>
        <p style="font-size: 13px; color: #5f6556;">
          Se o botão não funcionar, copie e cole este endereço no navegador:<br />
          ${resetUrl}
        </p>
        <p style="font-size: 13px; color: #5f6556;">Se você não solicitou a troca de senha, basta ignorar esta mensagem.</p>
      </div>
    `,
  });

  return { sentViaSmtp: true };
}
