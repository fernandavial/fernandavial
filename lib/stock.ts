import { PurchaseOrderStatus, type Item, type PurchaseOrder } from "@prisma/client";

export type CalculatedStatus =
  | "OK"
  | "Baixo"
  | "Crítico"
  | "Em pedido"
  | "Descontinuado";

export function calculateStatus(
  item: Item,
  purchaseOrders: PurchaseOrder[]
): CalculatedStatus {
  if (item.descontinuado) {
    return "Descontinuado";
  }

  const hasPending = purchaseOrders.some(
    (order) => order.status === PurchaseOrderStatus.PENDENTE
  );
  if (hasPending) {
    return "Em pedido";
  }

  if (item.qtdAtual <= Math.ceil(item.qtdMinima * 0.3)) {
    return "Crítico";
  }

  if (item.qtdAtual < item.qtdMinima && item.qtdAtual > 0) {
    return "Baixo";
  }

  return "OK";
}

export function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}
