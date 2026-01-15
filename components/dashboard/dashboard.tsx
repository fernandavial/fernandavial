"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable
} from "@tanstack/react-table";
import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowUpCircle,
  ClipboardList,
  Eye,
  Package,
  Pencil,
  ShoppingCart,
  Trash2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MetricCard } from "@/components/dashboard/metric-card";
import { AlertPanel, type AlertItem } from "@/components/dashboard/alert-panel";
import { formatCurrency } from "@/lib/stock";
import { itemSchema, purchaseOrderSchema, stockMovementSchema, supplierSchema } from "@/lib/validations/item";
import { toast } from "sonner";

export type Supplier = {
  id: string;
  nome: string;
  email?: string | null;
  telefone?: string | null;
};

export type PurchaseOrder = {
  id: string;
  status: "PENDENTE" | "RECEBIDO" | "CANCELADO";
  dataPedido: string;
  prazoDias: number;
};

export type ItemRow = {
  id: string;
  nome: string;
  descricao?: string | null;
  qtdAtual: number;
  qtdMinima: number;
  valorUnitario: string | number;
  supplier: Supplier;
  statusCalculado: "OK" | "Baixo" | "Crítico" | "Em pedido" | "Descontinuado";
  descontinuado: boolean;
  purchaseOrders: PurchaseOrder[];
};

type Props = {
  initialItems: ItemRow[];
  initialSuppliers: Supplier[];
  initialTotalSaidas: number;
};

const itemFormSchema = itemSchema.extend({
  valorUnitario: z.coerce.number().min(0.1)
});

const statusOptions = [
  "Todos",
  "OK",
  "Crítico",
  "Baixo",
  "Em pedido",
  "Descontinuado"
];

export function Dashboard({
  initialItems,
  initialSuppliers,
  initialTotalSaidas
}: Props) {
  const [items, setItems] = useState<ItemRow[]>(initialItems);
  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers);
  const [totalSaidas, setTotalSaidas] = useState(initialTotalSaidas);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<ItemRow | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    const response = await fetch(`/api/items`);
    const data = (await response.json()) as ItemRow[];
    setItems(data);
    setLoading(false);
  };

  const fetchSuppliers = async () => {
    const response = await fetch("/api/suppliers");
    const data = (await response.json()) as Supplier[];
    setSuppliers(data);
  };

  const fetchMetrics = async () => {
    const response = await fetch("/api/metrics");
    const data = (await response.json()) as { totalSaidas: number };
    setTotalSaidas(data.totalSaidas ?? 0);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  useEffect(() => {
    fetchSuppliers();
    fetchMetrics();
  }, []);

  const form = useForm<z.infer<typeof itemFormSchema>>({
    resolver: zodResolver(itemFormSchema),
    defaultValues: {
      nome: "",
      descricao: "",
      qtdAtual: 0,
      qtdMinima: 0,
      valorUnitario: 1,
      supplierId: "",
      descontinuado: false
    }
  });

  const supplierForm = useForm<z.infer<typeof supplierSchema>>({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      nome: "",
      email: "",
      telefone: ""
    }
  });

  const purchaseOrderForm = useForm<z.infer<typeof purchaseOrderSchema>>({
    resolver: zodResolver(purchaseOrderSchema),
    defaultValues: {
      itemId: "",
      quantidade: 1,
      prazoDias: 7
    }
  });

  const movementForm = useForm<z.infer<typeof stockMovementSchema>>({
    resolver: zodResolver(stockMovementSchema),
    defaultValues: {
      itemId: "",
      tipo: "ENTRADA",
      quantidade: 1,
      motivo: ""
    }
  });

  const statusBadge = (status: ItemRow["statusCalculado"]) => {
    switch (status) {
      case "OK":
        return <Badge variant="success">OK</Badge>;
      case "Baixo":
        return <Badge variant="warning">Baixo</Badge>;
      case "Crítico":
        return <Badge variant="danger">Crítico</Badge>;
      case "Em pedido":
        return <Badge variant="info">Em pedido</Badge>;
      default:
        return <Badge variant="muted">Descontinuado</Badge>;
    }
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch = search
        ? item.nome.toLowerCase().includes(search.toLowerCase()) ||
          item.supplier.nome.toLowerCase().includes(search.toLowerCase())
        : true;
      const matchesStatus =
        statusFilter === "Todos" ? true : item.statusCalculado === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [items, search, statusFilter]);

  const metrics = useMemo(() => {
    const activeItems = items.filter((item) => !item.descontinuado);
    const critical = items.filter((item) => item.statusCalculado === "Crítico");
    const low = items.filter((item) => item.statusCalculado === "Baixo");
    const pending = items.filter((item) => item.statusCalculado === "Em pedido");
    const totalValue = activeItems.reduce((sum, item) => {
      const value =
        typeof item.valorUnitario === "string"
          ? parseFloat(item.valorUnitario)
          : item.valorUnitario;
      return sum + item.qtdAtual * value;
    }, 0);
    return {
      total: activeItems.length,
      critical: critical.length,
      low: low.length,
      pending: pending.length,
      totalValue,
      totalSaidas
    };
  }, [items, totalSaidas]);

  const alerts: AlertItem[] = useMemo(() => {
    const urgent = items
      .filter((item) => item.statusCalculado === "Crítico" || item.statusCalculado === "Baixo")
      .sort((a, b) => {
        if (a.statusCalculado === b.statusCalculado) {
          return a.qtdAtual - b.qtdAtual;
        }
        return a.statusCalculado === "Crítico" ? -1 : 1;
      })
      .slice(0, 3);
    return urgent.map((item) => ({
      id: item.id,
      nome: item.nome,
      status: item.statusCalculado === "Crítico" ? "Crítico" : "Baixo",
      qtdAtual: item.qtdAtual,
      qtdMinima: item.qtdMinima
    }));
  }, [items]);

  const columns = useMemo<ColumnDef<ItemRow>[]>(
    () => [
      {
        accessorKey: "nome",
        header: "Nome do Brinde",
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{row.original.nome}</p>
            <p className="text-xs text-muted-foreground">
              {row.original.descricao ?? "Sem descrição"}
            </p>
          </div>
        )
      },
      {
        accessorKey: "statusCalculado",
        header: "Status",
        cell: ({ row }) => statusBadge(row.original.statusCalculado)
      },
      {
        accessorKey: "qtdAtual",
        header: "Qtd. Atual"
      },
      {
        accessorKey: "qtdMinima",
        header: "Qtd. Mínima"
      },
      {
        accessorKey: "supplier.nome",
        header: "Fornecedor",
        cell: ({ row }) => row.original.supplier.nome
      },
      {
        accessorKey: "valorUnitario",
        header: "Valor Unit.",
        cell: ({ row }) => {
          const value =
            typeof row.original.valorUnitario === "string"
              ? parseFloat(row.original.valorUnitario)
              : row.original.valorUnitario;
          return formatCurrency(value);
        }
      },
      {
        accessorKey: "ultimoPedido",
        header: "Último Pedido",
        cell: ({ row }) => {
          const latest = row.original.purchaseOrders
            .map((order) => new Date(order.dataPedido))
            .sort((a, b) => b.getTime() - a.getTime())[0];
          return latest ? latest.toLocaleDateString("pt-BR") : "-";
        }
      },
      {
        accessorKey: "prazo",
        header: "Prazo (dias)",
        cell: ({ row }) => {
          const latest = row.original.purchaseOrders
            .map((order) => order.prazoDias)
            .sort((a, b) => b - a)[0];
          return latest ? `${latest}` : "-";
        }
      },
      {
        id: "actions",
        header: "Ações",
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => toast.info(`Visualizando ${row.original.nome}`)}
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setEditingItem(row.original);
                setShowForm(true);
                form.reset({
                  nome: row.original.nome,
                  descricao: row.original.descricao ?? "",
                  qtdAtual: row.original.qtdAtual,
                  qtdMinima: row.original.qtdMinima,
                  valorUnitario:
                    typeof row.original.valorUnitario === "string"
                      ? parseFloat(row.original.valorUnitario)
                      : row.original.valorUnitario,
                  supplierId: row.original.supplier.id,
                  descontinuado: row.original.descontinuado
                });
              }}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={async () => {
                if (!confirm("Deseja excluir este item?")) return;
                await fetch(`/api/items/${row.original.id}`, {
                  method: "DELETE"
                });
                toast.success("Item removido.");
                fetchItems();
              }}
            >
              <Trash2 className="h-4 w-4 text-rose-200" />
            </Button>
          </div>
        )
      }
    ],
    [form]
  );

  const table = useReactTable({
    data: filteredItems,
    columns,
    getCoreRowModel: getCoreRowModel()
  });

  const handleSubmitItem = async (values: z.infer<typeof itemFormSchema>) => {
    if (editingItem) {
      await fetch(`/api/items/${editingItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });
      toast.success("Item atualizado com sucesso.");
    } else {
      await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });
      toast.success("Item cadastrado com sucesso.");
    }
    setShowForm(false);
    setEditingItem(null);
    form.reset();
    fetchItems();
  };

  const handleSupplierSubmit = async (
    values: z.infer<typeof supplierSchema>
  ) => {
    await fetch("/api/suppliers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });
    toast.success("Fornecedor cadastrado.");
    supplierForm.reset();
    fetchSuppliers();
  };

  const handlePurchaseOrder = async (
    values: z.infer<typeof purchaseOrderSchema>
  ) => {
    await fetch("/api/purchase-orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });
    toast.success("Pedido criado e marcado como pendente.");
    purchaseOrderForm.reset();
    fetchItems();
    fetchMetrics();
  };

  const handleMovement = async (
    values: z.infer<typeof stockMovementSchema>
  ) => {
    await fetch("/api/stock-movements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });
    toast.success("Movimentação registrada.");
    movementForm.reset();
    fetchItems();
    fetchMetrics();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Controle de Estoque</h1>
          <p className="text-muted-foreground">
            Gestão de Brindes Corporativos
          </p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          + Novo Brinde
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          title="Total de Itens"
          value={`${metrics.total}`}
          icon={<Package className="h-5 w-5" />}
        />
        <MetricCard
          title="Estoque Crítico"
          value={`${metrics.critical}`}
          icon={<AlertTriangle className="h-5 w-5" />}
          highlight="text-rose-300"
        />
        <MetricCard
          title="Estoque Baixo"
          value={`${metrics.low}`}
          icon={<ArrowDownCircle className="h-5 w-5" />}
          highlight="text-yellow-200"
        />
        <MetricCard
          title="Em Pedido"
          value={`${metrics.pending}`}
          icon={<ShoppingCart className="h-5 w-5" />}
          highlight="text-sky-200"
        />
        <MetricCard
          title="Valor em Estoque (R$)"
          value={formatCurrency(metrics.totalValue)}
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <MetricCard
          title="Total Saídas"
          value={`${metrics.totalSaidas}`}
          icon={<ArrowUpCircle className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="gradient-card border-border p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-1 gap-4">
              <Input
                placeholder="Buscar brinde ou fornecedor..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <Select
                value={statusFilter}
                onValueChange={(value) => setStatusFilter(value)}
              >
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Todos os Status" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {loading && (
              <span className="text-sm text-muted-foreground">Carregando...</span>
            )}
          </div>

          <div className="mt-6">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={columns.length}>
                      <p className="text-center text-sm text-muted-foreground">
                        Nenhum item encontrado.
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  table.getRowModel().rows.map((row) => (
                    <TableRow key={row.id}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </Card>

        <AlertPanel items={alerts} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="gradient-card border-border p-6">
          <h3 className="text-lg font-semibold">Operações rápidas</h3>
          <div className="mt-4 space-y-6">
            <form
              onSubmit={purchaseOrderForm.handleSubmit(handlePurchaseOrder)}
              className="space-y-3"
            >
              <h4 className="text-sm font-semibold text-muted-foreground">
                Criar pedido
              </h4>
              <Select
                value={purchaseOrderForm.watch("itemId")}
                onValueChange={(value) => purchaseOrderForm.setValue("itemId", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o item" />
                </SelectTrigger>
                <SelectContent>
                  {items.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  type="number"
                  placeholder="Quantidade"
                  {...purchaseOrderForm.register("quantidade")}
                />
                <Input
                  type="number"
                  placeholder="Prazo (dias)"
                  {...purchaseOrderForm.register("prazoDias")}
                />
              </div>
              <Button type="submit" variant="secondary">
                Criar pedido
              </Button>
            </form>

            <form
              onSubmit={movementForm.handleSubmit(handleMovement)}
              className="space-y-3"
            >
              <h4 className="text-sm font-semibold text-muted-foreground">
                Registrar movimentação
              </h4>
              <Select
                value={movementForm.watch("itemId")}
                onValueChange={(value) => movementForm.setValue("itemId", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o item" />
                </SelectTrigger>
                <SelectContent>
                  {items.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={movementForm.watch("tipo")}
                onValueChange={(value) => movementForm.setValue("tipo", value as "ENTRADA" | "SAIDA" | "AJUSTE")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ENTRADA">Entrada</SelectItem>
                  <SelectItem value="SAIDA">Saída</SelectItem>
                  <SelectItem value="AJUSTE">Ajuste</SelectItem>
                </SelectContent>
              </Select>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  type="number"
                  placeholder="Quantidade"
                  {...movementForm.register("quantidade")}
                />
                <Input
                  type="text"
                  placeholder="Motivo"
                  {...movementForm.register("motivo")}
                />
              </div>
              <Button type="submit" variant="secondary">
                Registrar
              </Button>
            </form>
          </div>
        </Card>

        <Card className="gradient-card border-border p-6">
          <h3 className="text-lg font-semibold">Fornecedores</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {suppliers.length === 0 ? (
              <li className="text-muted-foreground">
                Nenhum fornecedor cadastrado.
              </li>
            ) : (
              suppliers.map((supplier) => (
                <li key={supplier.id} className="border-b border-border pb-2">
                  <p className="font-medium">{supplier.nome}</p>
                  <p className="text-xs text-muted-foreground">
                    {supplier.email || "Sem email"} · {supplier.telefone || "Sem telefone"}
                  </p>
                </li>
              ))
            )}
          </ul>
          <form
            onSubmit={supplierForm.handleSubmit(handleSupplierSubmit)}
            className="mt-4 space-y-3"
          >
            <Input placeholder="Nome" {...supplierForm.register("nome")} />
            <Input placeholder="Email" {...supplierForm.register("email")} />
            <Input placeholder="Telefone" {...supplierForm.register("telefone")} />
            <Button type="submit" variant="secondary">
              Adicionar fornecedor
            </Button>
          </form>
        </Card>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6">
          <div className="w-full max-w-lg rounded-lg border border-border bg-card p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">
                {editingItem ? "Editar Brinde" : "Novo Brinde"}
              </h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setShowForm(false);
                  setEditingItem(null);
                }}
              >
                ✕
              </Button>
            </div>
            <form
              onSubmit={form.handleSubmit(handleSubmitItem)}
              className="mt-4 space-y-3"
            >
              <Input placeholder="Nome" {...form.register("nome")} />
              <Input placeholder="Descrição" {...form.register("descricao")} />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  type="number"
                  placeholder="Qtd Atual"
                  {...form.register("qtdAtual")}
                />
                <Input
                  type="number"
                  placeholder="Qtd Mínima"
                  {...form.register("qtdMinima")}
                />
              </div>
              <Input
                type="number"
                step="0.01"
                placeholder="Valor Unitário"
                {...form.register("valorUnitario")}
              />
              <Select
                value={form.watch("supplierId")}
                onValueChange={(value) => form.setValue("supplierId", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Fornecedor" />
                </SelectTrigger>
                <SelectContent>
                  {suppliers.map((supplier) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="h-4 w-4"
                  checked={form.watch("descontinuado")}
                  onChange={(event) => form.setValue("descontinuado", event.target.checked)}
                />
                <span className="text-sm">Descontinuado</span>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowForm(false);
                    setEditingItem(null);
                  }}
                >
                  Cancelar
                </Button>
                <Button type="submit">Salvar</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
