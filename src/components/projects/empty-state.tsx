import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export function EmptyState() {
  return (
    <Card className="mx-auto max-w-md">
      <CardContent className="flex flex-col items-center text-center py-12">
        <div className="mb-4 rounded-full bg-muted p-4">
          <Plus className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="mb-2 text-lg font-semibold">No projects yet</h3>
        <p className="mb-6 text-sm text-muted-foreground">
          Start by creating a new project idea and AI will generate a
          step-by-step learning path for you.
        </p>
        <Link href="/projects/new">
          <Button size="lg">
            <Plus />
            Create Your First Project
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
