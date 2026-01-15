import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { purchaseOrderSchema } from "@/lib/validations/item";
import { PurchaseOrderStatus } from "@prisma/client";

export async function GET() {
  const orders = await prisma.purchaseOrder.findMany({
    include: { item: true },
    orderBy: { dataPedido: "desc" }
  });

  return NextResponse.json(orders);
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = purchaseOrderSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const order = await prisma.purchaseOrder.create({
    data: {
      itemId: parsed.data.itemId,
      quantidade: parsed.data.quantidade,
      status: PurchaseOrderStatus.PENDENTE,
      dataPedido: new Date(),
      prazoDias: parsed.data.prazoDias
    }
  });

  return NextResponse.json(order, { status: 201 });
}
