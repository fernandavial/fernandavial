import { PrismaClient, PurchaseOrderStatus, StockMovementType } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.stockMovement.deleteMany();
  await prisma.purchaseOrder.deleteMany();
  await prisma.item.deleteMany();
  await prisma.supplier.deleteMany();

  const suppliers = await prisma.supplier.createMany({
    data: [
      {
        nome: "Brindes Alpha",
        email: "contato@brindesalpha.com",
        telefone: "+55 11 98888-1111"
      },
      {
        nome: "Premium Gifts",
        email: "vendas@premiumgifts.com",
        telefone: "+55 21 97777-2222"
      },
      {
        nome: "Mimos Corporativos",
        email: "comercial@mimoscorp.com",
        telefone: "+55 31 96666-3333"
      },
      {
        nome: "Eco Promo",
        email: "suporte@ecopromo.com",
        telefone: "+55 41 95555-4444"
      }
    ]
  });

  const [alpha, premium, mimos, eco] = await prisma.supplier.findMany();

  const items = await prisma.item.createMany({
    data: [
      {
        nome: "Caneta Personalizada Premium",
        descricao: "Corpo metálico com gravação a laser.",
        qtdAtual: 420,
        qtdMinima: 200,
        valorUnitario: 7.9,
        supplierId: alpha.id,
        descontinuado: false
      },
      {
        nome: "Camiseta Corporativa",
        descricao: "Algodão 30.1 com estampa exclusiva.",
        qtdAtual: 85,
        qtdMinima: 120,
        valorUnitario: 38.5,
        supplierId: mimos.id,
        descontinuado: false
      },
      {
        nome: "Garrafa Térmica Inox",
        descricao: "500ml, parede dupla, tampa anti-vazamento.",
        qtdAtual: 25,
        qtdMinima: 100,
        valorUnitario: 62.3,
        supplierId: premium.id,
        descontinuado: false
      },
      {
        nome: "Chaveiro LED",
        descricao: "Porta-chaves com luz LED recarregável.",
        qtdAtual: 60,
        qtdMinima: 150,
        valorUnitario: 12.75,
        supplierId: alpha.id,
        descontinuado: false
      },
      {
        nome: "Mousepad Ergonômico",
        descricao: "Base antideslizante com apoio de pulso.",
        qtdAtual: 0,
        qtdMinima: 80,
        valorUnitario: 24.0,
        supplierId: eco.id,
        descontinuado: true
      },
      {
        nome: "Caderno Executivo",
        descricao: "Capa dura com elástico e 100 folhas.",
        qtdAtual: 190,
        qtdMinima: 150,
        valorUnitario: 29.9,
        supplierId: mimos.id,
        descontinuado: false
      },
      {
        nome: "Ecobag Personalizada",
        descricao: "Algodão cru com silk colorido.",
        qtdAtual: 110,
        qtdMinima: 140,
        valorUnitario: 15.4,
        supplierId: eco.id,
        descontinuado: false
      },
      {
        nome: "Power Bank Slim",
        descricao: "10.000mAh com acabamento premium.",
        qtdAtual: 48,
        qtdMinima: 90,
        valorUnitario: 85.0,
        supplierId: premium.id,
        descontinuado: false
      }
    ]
  });

  const allItems = await prisma.item.findMany();
  const chaveiro = allItems.find((item) => item.nome === "Chaveiro LED");
  const garrafa = allItems.find((item) => item.nome === "Garrafa Térmica Inox");
  const camiseta = allItems.find((item) => item.nome === "Camiseta Corporativa");

  if (chaveiro) {
    await prisma.purchaseOrder.create({
      data: {
        itemId: chaveiro.id,
        quantidade: 300,
        status: PurchaseOrderStatus.PENDENTE,
        dataPedido: new Date(),
        prazoDias: 12
      }
    });
  }

  if (garrafa) {
    await prisma.purchaseOrder.create({
      data: {
        itemId: garrafa.id,
        quantidade: 200,
        status: PurchaseOrderStatus.RECEBIDO,
        dataPedido: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12),
        prazoDias: 10
      }
    });
  }

  if (camiseta) {
    await prisma.purchaseOrder.create({
      data: {
        itemId: camiseta.id,
        quantidade: 150,
        status: PurchaseOrderStatus.CANCELADO,
        dataPedido: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
        prazoDias: 15
      }
    });
  }

  await prisma.stockMovement.createMany({
    data: [
      {
        itemId: allItems[0].id,
        tipo: StockMovementType.SAIDA,
        quantidade: 40,
        motivo: "Campanha de boas-vindas",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5)
      },
      {
        itemId: allItems[1].id,
        tipo: StockMovementType.SAIDA,
        quantidade: 25,
        motivo: "Evento corporativo",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 9)
      },
      {
        itemId: allItems[2].id,
        tipo: StockMovementType.SAIDA,
        quantidade: 12,
        motivo: "Kit premium",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2)
      }
    ]
  });

  console.log("Seed finalizado. Suppliers:", suppliers.count, "Items:", items.count);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
