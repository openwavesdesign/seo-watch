"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Globe } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function normalizeDomain(value: string): string {
  // Strip protocol and trailing slashes
  return value
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/$/, "")
    .toLowerCase();
}

function isValidDomain(domain: string): boolean {
  // Basic domain validation
  const domainRegex =
    /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,}$/i;
  return domainRegex.test(domain);
}

export default function NewProjectPage() {
  const router = useRouter();
  const [domain, setDomain] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  function handleDomainChange(value: string) {
    setDomain(value);
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const normalizedDomain = normalizeDomain(domain);

    if (!isValidDomain(normalizedDomain)) {
      setError(
        "Please enter a valid domain (e.g. example.com) without http:// or https://"
      );
      return;
    }

    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const { data, error: insertError } = await supabase
      .from("projects")
      .insert({
        domain: normalizedDomain,
        name: name.trim() || null,
        user_id: user.id,
      })
      .select("id")
      .single();

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    router.push(`/projects/${data.id}`);
  }

  return (
    <div className="p-8 max-w-2xl">
      {/* Back link */}
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to projects
      </Link>

      <Card className="border-gray-200">
        <CardHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-lg bg-[#0F6E56]/10 flex items-center justify-center">
              <Globe className="w-5 h-5 text-[#0F6E56]" />
            </div>
            <CardTitle className="text-xl">Add new project</CardTitle>
          </div>
          <CardDescription>
            Enter the domain you want to monitor. We&apos;ll track its SEO
            health over time.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-5">
            {error && (
              <div className="rounded-md p-3 text-sm bg-red-50 text-red-700 border border-red-200">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="domain">
                Domain <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 pointer-events-none">
                  https://
                </span>
                <Input
                  id="domain"
                  type="text"
                  placeholder="example.com"
                  value={domain}
                  onChange={(e) => handleDomainChange(e.target.value)}
                  className="pl-16"
                  required
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
              <p className="text-xs text-gray-400">
                Enter just the domain without protocol, e.g. example.com
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">
                Project name{" "}
                <span className="text-gray-400 font-normal">(optional)</span>
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="My Website"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="off"
              />
              <p className="text-xs text-gray-400">
                A friendly name to help identify this project
              </p>
            </div>
          </CardContent>

          <CardFooter className="gap-3">
            <Button type="submit" disabled={loading || !domain.trim()}>
              {loading ? "Creating..." : "Create project"}
            </Button>
            <Button variant="outline" type="button" asChild>
              <Link href="/projects">Cancel</Link>
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
