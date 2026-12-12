import { NextResponse } from "next/server";
import { z } from "zod";
import { personalizePlanWithAI } from "@/lib/ai-personalizer";
import { handleApiError } from "@/lib/api-errors";
import { getCurrentUserFromCookies } from "@/lib/auth";
import { isAuthEnabled } from "@/lib/auth-config";
import type { Profile } from "@/types/figado";

const personalizeProfileSchema = z.object({
  name: z.string().max(120).optional().default(""),
  goal: z.string().min(1).max(120),
  activity: z.string().min(1).max(40),
  preferences: z.string().min(1).max(60),
  customPreference: z.string().max(1000).optional().default(""),
  restrictions: z.string().max(1000).optional().default(""),
  water: z.string().max(16).optional().default("2000"),
});

export async function POST(request: Request) {
  try {
    if (isAuthEnabled()) {
      const user = await getCurrentUserFromCookies();
      if (!user) {
        return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
      }
    }

    const body = await request.json().catch(() => null);
    const parsed = personalizeProfileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Dados do plano inválidos." }, { status: 400 });
    }

    const profile: Profile = {
      name: parsed.data.name.trim(),
      goal: parsed.data.goal.trim(),
      activity: parsed.data.activity.trim(),
      preferences: parsed.data.preferences.trim(),
      customPreference: parsed.data.customPreference.trim(),
      restrictions: parsed.data.restrictions.trim(),
      water: parsed.data.water.trim() || "2000",
    };

    const result = await personalizePlanWithAI(profile);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error, "Não foi possível personalizar o plano agora.");
  }
}
