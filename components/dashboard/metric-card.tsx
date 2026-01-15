import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type MetricCardProps = {
  title: string;
  value: string;
  icon: React.ReactNode;
  highlight?: string;
};

export function MetricCard({ title, value, icon, highlight }: MetricCardProps) {
  return (
    <Card className="gradient-card border-border p-4">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className={cn("text-2xl font-semibold", highlight)}>{value}</p>
        </div>
        <div className="rounded-lg bg-muted p-3 text-muted-foreground">
          {icon}
        </div>
      </div>
    </Card>
  );
}
