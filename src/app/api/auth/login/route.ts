import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-errors";
import {
  buildSessionCookieConfig,
  createSessionForUser,
  normalizeEmail,
  verifyPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { loadUserSessionData } from "@/lib/user-state";
import { localDate } from "@/utils/date";

const loginSchema = z.object({
  email: z.string().trim().email("Digite um e-mail válido."),
  password: z.string().min(1, "Digite sua senha."),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? "Preencha e-mail e senha.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const email = normalizeEmail(parsed.data.email);
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json({ error: "E-mail ou senha incorretos." }, { status: 401 });
    }

    const { rawToken, expiresAt } = await createSessionForUser(user.id);
    const sessionData = await loadUserSessionData(user.id, parsed.data.date || localDate());
    const response = NextResponse.json(sessionData, { status: 200 });
    response.cookies.set({
      ...buildSessionCookieConfig(request, expiresAt),
      value: rawToken,
    });

    return response;
  } catch (error) {
    return handleApiError(error, "Não foi possível entrar agora.");
  }
}
