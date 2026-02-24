import { NewProjectForm } from "@/components/projects/new-project-form";

export default function NewProjectPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">New Project</h1>
        <p className="mt-1 text-muted-foreground">
          Describe your project idea and AI will create a step-by-step learning
          path with YouTube tutorials.
        </p>
      </div>
      <NewProjectForm />
    </div>
  );
}
