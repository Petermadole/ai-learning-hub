import { StepItem, type Step } from "@/components/steps/step-item";

interface StepListProps {
  steps: Step[];
  projectId: string;
  onStepToggle: (stepId: string, newCompleted: boolean) => void;
}

export function StepList({ steps, projectId, onStepToggle }: StepListProps) {
  if (steps.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
        <p>No steps have been generated for this project yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {steps.map((step) => (
        <StepItem
          key={step.id}
          step={step}
          projectId={projectId}
          onToggle={onStepToggle}
        />
      ))}
    </div>
  );
}
