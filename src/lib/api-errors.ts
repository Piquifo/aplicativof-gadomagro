import { NextResponse } from "next/server";

export function handleApiError(error: unknown, fallbackMessage: string) {
  console.error(error);

  const errObj = error as { code?: unknown; name?: unknown; message?: unknown } | null;
  const code = typeof errObj?.code === "string" ? errObj.code : "";
  const name = typeof errObj?.name === "string" ? errObj.name : "";
  const message = typeof errObj?.message === "string" ? errObj.message : "";

  if (
    code === "P1001" ||
    code === "P1002" ||
    code === "P1003" ||
    name === "PrismaClientInitializationError" ||
    message.includes("Can't reach database server")
  ) {
    return NextResponse.json(
      {
        error:
          "Não foi possível conectar ao banco de dados MySQL. Verifique se o MySQL está rodando e confira a DATABASE_URL no arquivo .env.",
      },
      { status: 503 },
    );
  }

  return NextResponse.json({ error: fallbackMessage }, { status: 500 });
}
