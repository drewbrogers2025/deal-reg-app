
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Alert {
  id: string;
  type: "error" | "warning" | "info";
  title: string;
  description: string;
  action?: {
    label: string;
    href: string;
  };
}

interface AlertCardProps {
  alerts: Alert[];
  className?: string;
}

const alertStyles = {
  error: "border-l-4 border-l-red-500 bg-red-50",
  warning: "border-l-4 border-l-amber-500 bg-amber-50", 
  info: "border-l-4 border-l-blue-500 bg-blue-50",
};

const alertTextStyles = {
  error: "text-red-800",
  warning: "text-amber-800",
  info: "text-blue-800",
};

export function AlertCard({ alerts, className }: AlertCardProps) {
  if (alerts.length === 0) {
    return null;
  }

  return (
    <Card className={cn("", className)}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Priority Alerts</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className={cn(
              "p-4 rounded-lg",
              alertStyles[alert.type]
            )}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className={cn(
                  "font-medium mb-1",
                  alertTextStyles[alert.type]
                )}>
                  {alert.title}
                </h4>
                <p className={cn(
                  "text-sm",
                  alertTextStyles[alert.type]
                )}>
                  {alert.description}
                </p>
              </div>
              {alert.action && (
                <Button
                  size="sm"
                  variant="outline"
                  className="ml-4 flex-shrink-0"
                  asChild
                >
                  <a href={alert.action.href}>
                    {alert.action.label}
                  </a>
                </Button>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
