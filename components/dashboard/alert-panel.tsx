import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export type AlertItem = {
  id: string;
  nome: string;
  status: "Crítico" | "Baixo";
  qtdAtual: number;
  qtdMinima: number;
};

export function AlertPanel({ items }: { items: AlertItem[] }) {
  return (
    <Card className="gradient-card border-border p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Alertas de Estoque</h3>
        <span className="text-xs text-muted-foreground">Prioridade máxima</span>
      </div>
      <div className="mt-6 space-y-5">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nenhum item crítico no momento.
          </p>
        ) : (
          items.map((item) => {
            const ratio = Math.min(
              Math.round((item.qtdAtual / item.qtdMinima) * 100),
              100
            );
            return (
              <div key={item.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{item.nome}</p>
                    <p className="text-xs text-muted-foreground">
                      Estoque: {item.qtdAtual} de {item.qtdMinima}
                    </p>
                  </div>
                  <Badge variant={item.status === "Crítico" ? "danger" : "warning"}>
                    {item.status}
                  </Badge>
                </div>
                <div className="h-2 w-full rounded-full bg-muted">
                  <div
                    className={
                      "h-2 rounded-full " +
                      (item.status === "Crítico"
                        ? "bg-rose-500"
                        : "bg-yellow-500")
                    }
                    style={{ width: `${ratio}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">{ratio}%</p>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}
