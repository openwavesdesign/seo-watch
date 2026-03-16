import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Globe, Play, Clock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface PageProps {
  params: { id: string };
}

export default async function ProjectPage({ params }: PageProps) {
  const supabase = createClient();

  const { data: project, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", params.id)
    .single();

  if (error || !project) {
    notFound();
  }

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(project.created_at));

  return (
    <div className="p-8">
      {/* Back link */}
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to projects
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#0F6E56]/10 flex items-center justify-center">
            <Globe className="w-6 h-6 text-[#0F6E56]" />
          </div>
          <div>
            {project.name && (
              <p className="text-sm text-gray-500">{project.name}</p>
            )}
            <h1 className="text-2xl font-bold text-gray-900">
              {project.domain}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className="text-xs font-normal">
                <Clock className="w-3 h-3 mr-1" />
                Added {formattedDate}
              </Badge>
            </div>
          </div>
        </div>

        <Button disabled title="Scan functionality coming soon">
          <Play className="w-4 h-4" />
          Run scan
        </Button>
      </div>

      {/* Empty state */}
      <Card className="border-gray-200 border-dashed">
        <CardHeader>
          <CardTitle className="text-base text-gray-500 font-normal text-center">
            No scans yet
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-4">
              <Play className="w-6 h-6 text-gray-300" />
            </div>
            <p className="text-sm text-gray-500 max-w-xs">
              Run your first scan to get a health score, identify issues, and
              start tracking your SEO over time.
            </p>
            <p className="text-xs text-gray-400 mt-3">
              Scan functionality coming in the next phase.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
