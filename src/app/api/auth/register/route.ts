import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-errors";
import {
  buildSessionCookieConfig,
  createSessionForUser,
  hashPassword,
  normalizeEmail,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { loadUserSessionData } from "@/lib/user-state";
import { localDate } from "@/utils/date";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Digite seu nome ou apelido (mínimo 2 letras).").max(120),
  email: z.string().trim().email("Digite um e-mail válido.").max(191),
  password: z.string().min(6, "A senha precisa ter pelo menos 6 caracteres.").max(128),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? "Dados inválidos.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const email = normalizeEmail(parsed.data.email);
    const existing = await prisma.user.findUnique({ where: { email } });

    if (existing) {
      return NextResponse.json(
        { error: "Este e-mail já está cadastrado. Tente entrar ou recuperar sua senha." },
        { status: 409 },
      );
    }

    const user = await prisma.user.create({
      data: {
        email,
        name: parsed.data.name,
        passwordHash: hashPassword(parsed.data.password),
        planMode: "pending",
      },
    });

    const { rawToken, expiresAt } = await createSessionForUser(user.id);
    const sessionData = await loadUserSessionData(user.id, parsed.data.date || localDate());
    const response = NextResponse.json(sessionData, { status: 201 });
    response.cookies.set({
      ...buildSessionCookieConfig(request, expiresAt),
      value: rawToken,
    });

    return response;
  } catch (error) {
    return handleApiError(error, "Não foi possível criar a sua conta agora.");
  }
}
