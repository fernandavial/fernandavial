import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { stockMovementSchema } from "@/lib/validations/item";

export async function GET() {
  const moves = await prisma.stockMovement.findMany({
    include: { item: true },
    orderBy: { createdAt: "desc" }
  });

  return NextResponse.json(moves);
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = stockMovementSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { itemId, quantidade, tipo, motivo } = parsed.data;

  const result = await prisma.$transaction(async (tx) => {
    const item = await tx.item.findUnique({ where: { id: itemId } });

    if (!item) {
      throw new Error("Item não encontrado");
    }

    const updatedQty =
      tipo === "ENTRADA"
        ? item.qtdAtual + quantidade
        : tipo === "SAIDA"
        ? Math.max(item.qtdAtual - quantidade, 0)
        : quantidade;

    const movement = await tx.stockMovement.create({
      data: {
        itemId,
        quantidade,
        tipo,
        motivo: motivo || null
      }
    });

    const updatedItem = await tx.item.update({
      where: { id: itemId },
      data: { qtdAtual: updatedQty }
    });

    return { movement, updatedItem };
  });

  return NextResponse.json(result, { status: 201 });
}
