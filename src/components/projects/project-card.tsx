"use client";

import Link from "next/link";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export interface Project {
  id: string;
  title: string;
  ai_summary: string | null;
  status: string;
  total_steps: number;
  completed_steps: number;
  created_at: string;
}

interface ProjectCardProps {
  project: Project;
}

function getStatusVariant(
  status: string
): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "completed":
      return "default";
    case "active":
      return "secondary";
    case "archived":
      return "outline";
    default:
      return "secondary";
  }
}

function getStatusLabel(status: string): string {
  switch (status) {
    case "completed":
      return "Completed";
    case "active":
      return "Active";
    case "archived":
      return "Archived";
    default:
      return status.charAt(0).toUpperCase() + status.slice(1);
  }
}

export function ProjectCard({ project }: ProjectCardProps) {
  const progressPercent =
    project.total_steps > 0
      ? Math.round((project.completed_steps / project.total_steps) * 100)
      : 0;

  const truncatedSummary =
    project.ai_summary && project.ai_summary.length > 120
      ? project.ai_summary.slice(0, 120) + "..."
      : project.ai_summary;

  return (
    <Link href={`/projects/${project.id}`} className="block group">
      <Card className="h-full transition-shadow duration-200 group-hover:shadow-md">
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-base leading-snug line-clamp-2">
              {project.title}
            </CardTitle>
            <Badge variant={getStatusVariant(project.status)}>
              {getStatusLabel(project.status)}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {truncatedSummary && (
            <p className="text-sm text-muted-foreground leading-relaxed">
              {truncatedSummary}
            </p>
          )}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {project.completed_steps} of {project.total_steps} steps
                completed
              </span>
              <span className="font-medium">{progressPercent}%</span>
            </div>
            <Progress value={progressPercent} className="h-1.5" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
