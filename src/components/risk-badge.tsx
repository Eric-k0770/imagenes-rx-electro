import { Badge } from "@/components/ui/badge";

interface RiskBadgeProps {
  riskLevel?: string;
}

export function RiskBadge({ riskLevel }: RiskBadgeProps) {
  const getRiskVariant = (): "destructive" | "secondary" | "default" => {
    const upperRisk = riskLevel?.toUpperCase() || '';
    if (upperRisk.includes('ALTO')) {
      return "destructive";
    }
    if (upperRisk.includes('MEDIO')) {
      return "secondary";
    }
    if (upperRisk.includes('BAJO')) {
      return "default";
    }
    return "default";
  };
  
  const variant = getRiskVariant();
  let className = "text-xs uppercase font-bold tracking-wider text-center h-auto whitespace-normal max-w-[100px]";

  if (variant === 'secondary') {
    // Custom style for medium risk to make it yellow/orange
    className += " bg-yellow-400 text-yellow-900 hover:bg-yellow-400/80 border-transparent";
  }

  return (
    <Badge variant={variant} className={className}>
      {riskLevel || 'N/A'}
    </Badge>
  );
}
