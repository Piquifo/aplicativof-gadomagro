import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-errors";
import { getCurrentUserFromCookies } from "@/lib/auth";
import { loadUserSessionData } from "@/lib/user-state";
import { localDate } from "@/utils/date";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUserFromCookies();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const rawDate = searchParams.get("date");
    const targetDate = rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : localDate();

    const data = await loadUserSessionData(user.id, targetDate);
    if (!data) {
      return NextResponse.json({ error: "Conta não encontrada." }, { status: 401 });
    }

    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error, "Erro ao verificar a sessão.");
  }
}
