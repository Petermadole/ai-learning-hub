"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { newProjectSchema, type NewProjectFormData } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="space-y-2">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="space-y-2">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="space-y-2">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="space-y-2">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="space-y-2">
            <Skeleton className="h-5 w-3/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function NewProjectForm() {
  const router = useRouter();
  const [formData, setFormData] = useState<NewProjectFormData>({
    title: "",
    idea: "",
  });
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof NewProjectFormData, string>>
  >({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name as keyof NewProjectFormData]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldErrors({});

    const result = newProjectSchema.safeParse(formData);
    if (!result.success) {
      const errors: Partial<Record<keyof NewProjectFormData, string>> = {};
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof NewProjectFormData;
        if (!errors[field]) {
          errors[field] = issue.message;
        }
      });
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/ai/generate-steps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          idea: formData.idea,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to generate project steps");
      }

      const data = await response.json();
      toast.success("Project created successfully!");
      router.push(`/projects/${data.project.id}`);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="rounded-md bg-muted/50 p-4 text-center">
          <p className="text-sm font-medium">
            AI is generating your learning path...
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            This may take a moment while we create steps and find YouTube
            tutorials.
          </p>
        </div>
        <LoadingSkeleton />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label htmlFor="title" className="text-sm font-medium leading-none">
          Project Title
        </label>
        <Input
          id="title"
          name="title"
          placeholder="e.g. Build a Weather App"
          value={formData.title}
          onChange={handleChange}
          disabled={isLoading}
          aria-invalid={!!fieldErrors.title}
        />
        {fieldErrors.title && (
          <p className="text-sm text-destructive">{fieldErrors.title}</p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="idea" className="text-sm font-medium leading-none">
          Project Idea
        </label>
        <Textarea
          id="idea"
          name="idea"
          placeholder="Describe what you want to build and learn. The more detail you provide, the better the AI can generate relevant steps and tutorials.

e.g. I want to build a weather app using React and a public weather API. I'm a beginner and want to learn about API calls, state management, and responsive design."
          value={formData.idea}
          onChange={handleChange}
          disabled={isLoading}
          aria-invalid={!!fieldErrors.idea}
          className="min-h-[160px]"
        />
        {fieldErrors.idea && (
          <p className="text-sm text-destructive">{fieldErrors.idea}</p>
        )}
        <p className="text-xs text-muted-foreground">
          {formData.idea.length}/2000 characters
        </p>
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
        Generate Learning Path
      </Button>
    </form>
  );
}
