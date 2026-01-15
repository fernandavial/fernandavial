import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { StockMovementType } from "@prisma/client";

export async function GET() {
  const thirtyDaysAgo = new Date(Date.now() - 1000 * 60 * 60 * 24 * 30);

  const totalSaidas = await prisma.stockMovement.aggregate({
    _sum: { quantidade: true },
    where: {
      tipo: StockMovementType.SAIDA,
      createdAt: {
        gte: thirtyDaysAgo
      }
    }
  });

  return NextResponse.json({ totalSaidas: totalSaidas._sum.quantidade ?? 0 });
}
