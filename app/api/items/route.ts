import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { itemSchema } from "@/lib/validations/item";
import { calculateStatus } from "@/lib/stock";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search")?.trim();
  const statusFilter = searchParams.get("status");

  const items = await prisma.item.findMany({
    include: {
      supplier: true,
      purchaseOrders: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  const enriched = items
    .map((item) => ({
      ...item,
      statusCalculado: calculateStatus(item, item.purchaseOrders)
    }))
    .filter((item) => {
      if (!search) return true;
      const term = search.toLowerCase();
      return (
        item.nome.toLowerCase().includes(term) ||
        item.supplier.nome.toLowerCase().includes(term)
      );
    })
    .filter((item) => {
      if (!statusFilter || statusFilter === "Todos") return true;
      return item.statusCalculado === statusFilter;
    });

  return NextResponse.json(enriched);
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = itemSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const item = await prisma.item.create({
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

  return NextResponse.json(item, { status: 201 });
}
