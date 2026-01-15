import { prisma } from "@/lib/prisma";
import { calculateStatus } from "@/lib/stock";
import { Dashboard } from "@/components/dashboard/dashboard";
import { StockMovementType } from "@prisma/client";

export default async function HomePage() {
  const [items, suppliers, totalSaidas] = await Promise.all([
    prisma.item.findMany({
      include: { supplier: true, purchaseOrders: true },
      orderBy: { createdAt: "desc" }
    }),
    prisma.supplier.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.stockMovement.aggregate({
      _sum: { quantidade: true },
      where: {
        tipo: StockMovementType.SAIDA,
        createdAt: {
          gte: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30)
        }
      }
    })
  ]);

  const enriched = items.map((item) => ({
    ...item,
    statusCalculado: calculateStatus(item, item.purchaseOrders)
  }));

  return (
    <main className="min-h-screen bg-background px-6 py-8">
      <Dashboard
        initialItems={JSON.parse(JSON.stringify(enriched))}
        initialSuppliers={suppliers}
        initialTotalSaidas={totalSaidas._sum.quantidade ?? 0}
      />
    </main>
  );
}
