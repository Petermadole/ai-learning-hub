import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ProjectDetail } from "@/components/projects/project-detail";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getUser();

  if (!user) {
    redirect("/login");
  }

  const db = getDb();

  // Fetch the project
  const project = db
    .prepare("SELECT * FROM projects WHERE id = ?")
    .get(id) as {
    id: string;
    user_id: string;
    title: string;
    idea: string;
    ai_summary: string | null;
    status: string;
    total_steps: number;
    completed_steps: number;
    created_at: string;
    updated_at: string;
  } | undefined;

  // If not found or doesn't belong to the user, redirect
  if (!project || project.user_id !== user.id) {
    redirect("/dashboard");
  }

  // Fetch the project steps
  const rawSteps = db
    .prepare(
      "SELECT * FROM steps WHERE project_id = ? ORDER BY step_number ASC"
    )
    .all(id) as {
    id: string;
    project_id: string;
    user_id: string;
    step_number: number;
    title: string;
    description: string;
    youtube_video_id: string | null;
    youtube_title: string | null;
    is_completed: number;
    created_at: string;
    updated_at: string;
  }[];

  // Convert is_completed from 0/1 integer to boolean
  const steps = rawSteps.map((step) => ({
    ...step,
    is_completed: step.is_completed === 1,
  }));

  return <ProjectDetail project={project} steps={steps} />;
}
