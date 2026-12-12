import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-errors";
import { buildSessionCookieConfig, deleteCurrentSessionFromCookies } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    await deleteCurrentSessionFromCookies();
    const response = NextResponse.json({ ok: true });
    response.cookies.set({
      ...buildSessionCookieConfig(request, new Date(0)),
      value: "",
      maxAge: 0,
    });
    return response;
  } catch (error) {
    return handleApiError(error, "Não foi possível sair da conta.");
  }
}
