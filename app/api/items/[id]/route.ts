import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { itemSchema } from "@/lib/validations/item";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const body = await request.json();
  const parsed = itemSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const item = await prisma.item.update({
    where: { id: params.id },
    data: {
      nome: parsed.data.nome,
      descricao: parsed.data.descricao || null,
      qtdAtual: parsed.data.qtdAtual,
      qtdMinima: parsed.data.qtdMinima,
      valorUnitario: parsed.data.valorUnitario,
      supplierId: parsed.data.supplierId,
      descontinuado: parsed.data.descontinuado ?? false
    }
  });

  return NextResponse.json(item);
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  await prisma.item.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
