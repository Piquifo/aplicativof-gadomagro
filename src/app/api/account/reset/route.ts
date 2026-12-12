import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-errors";
import { getCurrentUserFromCookies } from "@/lib/auth";
import { resetUserRoutineData } from "@/lib/user-state";
import { localDate } from "@/utils/date";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUserFromCookies();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as { date?: string } | null;
    const targetDate =
      body?.date && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? body.date : localDate();

    const data = await resetUserRoutineData(user.id, targetDate);
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error, "Não foi possível limpar os dados da sua rotina.");
  }
}
