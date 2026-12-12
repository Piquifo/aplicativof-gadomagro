import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-errors";
import { hashPassword, hashToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const resetSchema = z.object({
  token: z.string().trim().min(10, "Token inválido."),
  password: z.string().min(6, "A nova senha precisa ter pelo menos 6 caracteres.").max(128),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = resetSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? "Dados inválidos.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const tokenRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash: hashToken(parsed.data.token) },
    });

    if (!tokenRecord || tokenRecord.usedAt !== null || tokenRecord.expiresAt <= new Date()) {
      return NextResponse.json(
        { error: "Link inválido ou expirado. Solicite uma nova recuperação de senha." },
        { status: 400 },
      );
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: tokenRecord.userId },
        data: { passwordHash: hashPassword(parsed.data.password) },
      }),
      prisma.passwordResetToken.update({
        where: { id: tokenRecord.id },
        data: { usedAt: new Date() },
      }),
      prisma.session.deleteMany({
        where: { userId: tokenRecord.userId },
      }),
    ]);

    return NextResponse.json({
      ok: true,
      message: "Senha atualizada com sucesso! Você já pode entrar com a nova senha.",
    });
  } catch (error) {
    return handleApiError(error, "Não foi possível redefinir sua senha.");
  }
}
