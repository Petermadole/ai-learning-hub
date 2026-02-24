import { NextRequest, NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; stepId: string }> }
) {
  try {
    const { id: projectId, stepId } = await params;

    // Authenticate user
    const user = await getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const db = getDb();

    // Verify the project belongs to the user
    const project = db
      .prepare("SELECT * FROM projects WHERE id = ? AND user_id = ?")
      .get(projectId, user.id) as {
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

    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    // Fetch the current step
    const step = db
      .prepare("SELECT * FROM steps WHERE id = ? AND project_id = ?")
      .get(stepId, projectId) as {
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
    } | undefined;

    if (!step) {
      return NextResponse.json(
        { error: "Step not found" },
        { status: 404 }
      );
    }

    // Toggle the completion status (0 -> 1, 1 -> 0)
    const newCompletedStatus = step.is_completed === 0 ? 1 : 0;
    const now = new Date().toISOString();

    db.prepare(
      "UPDATE steps SET is_completed = ?, updated_at = ? WHERE id = ?"
    ).run(newCompletedStatus, now, stepId);

    // Recalculate completed steps count
    const countResult = db
      .prepare(
        "SELECT COUNT(*) as count FROM steps WHERE project_id = ? AND is_completed = 1"
      )
      .get(projectId) as { count: number };

    const newCompletedSteps = countResult.count;
    const allCompleted = newCompletedSteps === project.total_steps;
    const newStatus = allCompleted ? "completed" : "active";

    // Update project with new completed count and status
    db.prepare(
      "UPDATE projects SET completed_steps = ?, status = ?, updated_at = ? WHERE id = ?"
    ).run(newCompletedSteps, newStatus, now, projectId);

    // Return the updated step with boolean conversion
    const updatedStep = {
      ...step,
      is_completed: newCompletedStatus === 1,
      updated_at: now,
    };

    return NextResponse.json({
      step: updatedStep,
      project: {
        completed_steps: newCompletedSteps,
        status: newStatus,
      },
    });
  } catch (error) {
    console.error("Toggle step error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
