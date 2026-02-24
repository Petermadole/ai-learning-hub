import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ProjectList } from "@/components/projects/project-list";
import type { Project } from "@/components/projects/project-card";

export default async function DashboardPage() {
  const user = await getUser();

  if (!user) {
    redirect("/login");
  }

  const db = getDb();
  const projects = db
    .prepare("SELECT * FROM projects WHERE user_id = ? ORDER BY created_at DESC")
    .all(user.id) as Project[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Your Projects</h1>
        <p className="mt-1 text-muted-foreground">
          Manage your AI-generated learning paths
        </p>
      </div>
      <ProjectList projects={projects ?? []} />
    </div>
  );
}
