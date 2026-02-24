"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { YouTubeEmbed } from "@/components/steps/youtube-embed";
import { HelpDialog } from "@/components/steps/help-dialog";
import { ChevronDown, ChevronUp, HelpCircle } from "lucide-react";
import { toast } from "sonner";

export interface Step {
  id: string;
  project_id: string;
  user_id: string;
  step_number: number;
  title: string;
  description: string | null;
  youtube_video_id: string | null;
  youtube_title: string | null;
  is_completed: boolean;
}

interface StepItemProps {
  step: Step;
  projectId: string;
  onToggle: (stepId: string, newCompleted: boolean) => void;
}

export function StepItem({ step, projectId, onToggle }: StepItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  const handleToggle = async () => {
    if (isToggling) return;

    const newCompleted = !step.is_completed;

    // Optimistic update
    onToggle(step.id, newCompleted);
    setIsToggling(true);

    try {
      const response = await fetch(
        `/api/projects/${projectId}/steps/${step.id}`,
        {
          method: "PATCH",
        }
      );

      if (!response.ok) {
        // Revert optimistic update on error
        onToggle(step.id, !newCompleted);
        const errorData = await response.json().catch(() => null);
        toast.error(errorData?.error ?? "Failed to update step");
      }
    } catch {
      // Revert optimistic update on error
      onToggle(step.id, !newCompleted);
      toast.error("Failed to update step. Please try again.");
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <>
      <Card
        className={`transition-opacity duration-200 ${
          step.is_completed ? "opacity-60" : ""
        }`}
      >
        <CardContent className="p-4 sm:p-6">
          <div className="flex gap-3">
            {/* Checkbox */}
            <div className="pt-0.5">
              <Checkbox
                checked={step.is_completed}
                onCheckedChange={handleToggle}
                disabled={isToggling}
                aria-label={`Mark step ${step.step_number} as ${step.is_completed ? "incomplete" : "complete"}`}
              />
            </div>

            {/* Step content */}
            <div className="flex-1 min-w-0">
              {/* Step header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h3
                    className={`text-sm font-medium leading-snug ${
                      step.is_completed
                        ? "line-through text-muted-foreground"
                        : ""
                    }`}
                  >
                    <span className="text-muted-foreground mr-2">
                      {step.step_number}.
                    </span>
                    {step.title}
                  </h3>
                  {step.description && !isExpanded && (
                    <p
                      className={`mt-1 text-sm leading-relaxed line-clamp-2 ${
                        step.is_completed
                          ? "text-muted-foreground/70"
                          : "text-muted-foreground"
                      }`}
                    >
                      {step.description}
                    </p>
                  )}
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setIsHelpOpen(true)}
                    aria-label={`Get help with step ${step.step_number}`}
                  >
                    <HelpCircle className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setIsExpanded(!isExpanded)}
                    aria-label={isExpanded ? "Collapse step" : "Expand step"}
                  >
                    {isExpanded ? (
                      <ChevronUp className="size-4" />
                    ) : (
                      <ChevronDown className="size-4" />
                    )}
                  </Button>
                </div>
              </div>

              {/* Expanded content */}
              {isExpanded && (
                <div className="mt-4 space-y-4">
                  {step.description && (
                    <p
                      className={`text-sm leading-relaxed ${
                        step.is_completed
                          ? "text-muted-foreground/70"
                          : "text-muted-foreground"
                      }`}
                    >
                      {step.description}
                    </p>
                  )}

                  <YouTubeEmbed
                    videoId={step.youtube_video_id}
                    title={step.youtube_title}
                  />
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <HelpDialog
        stepId={step.id}
        stepTitle={step.title}
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />
    </>
  );
}
