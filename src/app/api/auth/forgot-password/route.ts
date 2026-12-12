import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-errors";
import { generateOpaqueToken, hashToken, normalizeEmail } from "@/lib/auth";
import { sendPasswordResetEmail } from "@/lib/mailer";
import { prisma } from "@/lib/prisma";

const forgotSchema = z.object({
  email: z.string().trim().email("Digite um e-mail válido."),
});

const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = forgotSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? "Digite um e-mail válido.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const email = normalizeEmail(parsed.data.email);
    const user = await prisma.user.findUnique({ where: { email } });

    const genericMessage =
      "Se este e-mail estiver cadastrado, enviaremos as instruções para redefinir sua senha.";

    if (!user) {
      return NextResponse.json({ ok: true, message: genericMessage });
    }

    const rawToken = generateOpaqueToken();
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

    await prisma.$transaction([
      prisma.passwordResetToken.deleteMany({
        where: { userId: user.id, usedAt: null },
      }),
      prisma.passwordResetToken.create({
        data: {
          tokenHash: hashToken(rawToken),
          userId: user.id,
          expiresAt,
        },
      }),
    ]);

    const origin = process.env.APP_URL?.trim() || new URL(request.url).origin;
    const resetUrl = `${origin.replace(/\/+$/, "")}/redefinir-senha?token=${rawToken}`;

    const mailResult = await sendPasswordResetEmail({
      email: user.email,
      name: user.name,
      resetUrl,
    });

    const isDev = process.env.NODE_ENV !== "production";

    return NextResponse.json({
      ok: true,
      message: genericMessage,
      ...(!mailResult.sentViaSmtp && isDev ? { devResetUrl: resetUrl } : {}),
    });
  } catch (error) {
    return handleApiError(error, "Não foi possível iniciar a recuperação de senha.");
  }
}
