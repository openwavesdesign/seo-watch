import Link from "next/link";
import { Globe, Clock, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface ProjectCardProps {
  id: string;
  domain: string;
  name?: string | null;
  healthScore?: number | null;
  lastScanDate?: string | null;
}

function getHealthVariant(
  score: number | null | undefined
): "success" | "warning" | "critical" | "outline" {
  if (score == null) return "outline";
  if (score >= 80) return "success";
  if (score >= 50) return "warning";
  return "critical";
}

function getHealthLabel(score: number | null | undefined): string {
  if (score == null) return "Not scanned";
  if (score >= 80) return "Good";
  if (score >= 50) return "Needs work";
  return "Critical";
}

export function ProjectCard({
  id,
  domain,
  name,
  healthScore,
  lastScanDate,
}: ProjectCardProps) {
  const healthVariant = getHealthVariant(healthScore);
  const healthLabel = getHealthLabel(healthScore);

  const formattedDate = lastScanDate
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(new Date(lastScanDate))
    : null;

  return (
    <Link href={`/projects/${id}`} className="block group">
      <Card className="border-gray-200 hover:border-[#0F6E56]/40 hover:shadow-md transition-all duration-200">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#0F6E56]/10 flex items-center justify-center shrink-0">
                <Globe className="w-4 h-4 text-[#0F6E56]" />
              </div>
              <div className="min-w-0">
                {name && (
                  <p className="text-xs text-gray-500 truncate">{name}</p>
                )}
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {domain}
                </p>
              </div>
            </div>
            <Badge variant={healthVariant} className="shrink-0">
              {healthLabel}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {healthScore != null ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Health score</span>
                <span className="font-medium text-gray-900">{healthScore}/100</span>
              </div>
              <Progress value={healthScore} className="h-2" />
            </div>
          ) : (
            <p className="text-xs text-gray-400 italic">No scans yet</p>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <Clock className="w-3 h-3" />
              <span>
                {formattedDate ? `Last scan ${formattedDate}` : "Never scanned"}
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-[#0F6E56] transition-colors" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
