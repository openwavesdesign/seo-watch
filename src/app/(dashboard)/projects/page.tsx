import Link from "next/link";
import { Plus, LayoutGrid } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { ProjectCard } from "@/components/project-card";

interface ProjectWithLatestCrawl {
  id: string;
  domain: string;
  name: string | null;
  created_at: string;
  latest_crawl_health_score: number | null;
  latest_crawl_completed_at: string | null;
}

export default async function ProjectsPage() {
  const supabase = createClient();

  // Fetch projects with their latest crawl data
  const { data: projects, error } = await supabase
    .from("projects")
    .select(
      `
      id,
      domain,
      name,
      created_at,
      crawls (
        health_score,
        completed_at,
        status
      )
    `
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching projects:", error);
  }

  // Process projects to get latest crawl info
  const processedProjects: ProjectWithLatestCrawl[] = (projects || []).map(
    (project) => {
      const completedCrawls = (project.crawls || []).filter(
        (c: { status: string; health_score: number | null; completed_at: string | null }) => c.status === "completed"
      );
      completedCrawls.sort(
        (
          a: { completed_at: string | null },
          b: { completed_at: string | null }
        ) =>
          new Date(b.completed_at ?? 0).getTime() -
          new Date(a.completed_at ?? 0).getTime()
      );
      const latestCrawl = completedCrawls[0];

      return {
        id: project.id,
        domain: project.domain,
        name: project.name,
        created_at: project.created_at,
        latest_crawl_health_score: latestCrawl?.health_score ?? null,
        latest_crawl_completed_at: latestCrawl?.completed_at ?? null,
      };
    }
  );

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="text-sm text-gray-500 mt-1">
            Monitor SEO health across your sites
          </p>
        </div>
        <Button asChild>
          <Link href="/projects/new">
            <Plus className="w-4 h-4" />
            Add project
          </Link>
        </Button>
      </div>

      {/* Project grid or empty state */}
      {processedProjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
            <LayoutGrid className="w-7 h-7 text-gray-400" />
          </div>
          <h2 className="text-lg font-semibold text-gray-700 mb-2">
            No projects yet
          </h2>
          <p className="text-sm text-gray-400 mb-6 max-w-xs">
            Add your first website to start monitoring its SEO health.
          </p>
          <Button asChild>
            <Link href="/projects/new">
              <Plus className="w-4 h-4" />
              Add your first project
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {processedProjects.map((project) => (
            <ProjectCard
              key={project.id}
              id={project.id}
              domain={project.domain}
              name={project.name}
              healthScore={project.latest_crawl_health_score}
              lastScanDate={project.latest_crawl_completed_at}
            />
          ))}
        </div>
      )}
    </div>
  );
}
