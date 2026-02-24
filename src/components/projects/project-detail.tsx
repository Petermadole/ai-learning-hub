"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { StepList } from "@/components/steps/step-list";
import { ArrowLeft, CheckCircle2, Clock } from "lucide-react";
import type { Step } from "@/components/steps/step-item";

interface Project {
  id: string;
  user_id: string;
  title: string;
  idea: string | null;
  ai_summary: string | null;
  status: string;
  total_steps: number;
  completed_steps: number;
}

interface ProjectDetailProps {
  project: Project;
  steps: Step[];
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

export function ProjectDetail({
  project,
  steps: initialSteps,
}: ProjectDetailProps) {
  const [steps, setSteps] = useState<Step[]>(initialSteps);

  const completedCount = steps.filter((s) => s.is_completed).length;
  const totalCount = steps.length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isCompleted = completedCount === totalCount && totalCount > 0;

  const handleStepToggle = useCallback(
    (stepId: string, newCompleted: boolean) => {
      setSteps((prev) =>
        prev.map((step) =>
          step.id === stepId ? { ...step, is_completed: newCompleted } : step
        )
      );
    },
    []
  );

  return (
    <div className="space-y-8">
      {/* Back link */}
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="size-4" />
        Back to Dashboard
      </Link>

      {/* Project header */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {project.title}
          </h1>
          <Badge
            variant={getStatusVariant(isCompleted ? "completed" : project.status)}
            className="w-fit"
          >
            {isCompleted ? (
              <>
                <CheckCircle2 className="size-3" />
                Completed
              </>
            ) : (
              <>
                <Clock className="size-3" />
                {getStatusLabel(project.status)}
              </>
            )}
          </Badge>
        </div>

        {project.ai_summary && (
          <p className="text-muted-foreground leading-relaxed max-w-prose">
            {project.ai_summary}
          </p>
        )}
      </div>

      {/* Progress section */}
      <div className="space-y-3 rounded-lg border bg-card p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium">Progress</h2>
          <span className="text-sm font-medium">{progressPercent}%</span>
        </div>
        <Progress value={progressPercent} className="h-2" />
        <p className="text-sm text-muted-foreground">
          {completedCount} of {totalCount} steps completed
        </p>
      </div>

      {/* Steps section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Learning Steps</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard">View All Projects</Link>
          </Button>
        </div>

        <StepList
          steps={steps}
          projectId={project.id}
          onStepToggle={handleStepToggle}
        />
      </div>
    </div>
  );
}
