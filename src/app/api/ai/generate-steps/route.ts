import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { getUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { generateSteps } from "@/lib/anthropic";
import { searchYouTube } from "@/lib/youtube";

const requestSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  idea: z.string().min(10, "Please provide a more detailed idea").max(5000),
});

function getMockSteps() {
  return {
    summary:
      "This is a mock AI-generated learning path for testing purposes.",
    steps: [
      {
        step_number: 1,
        title: "Step 1: Project Setup",
        description:
          "Set up your development environment and initialize the project structure.",
        youtube_search_query: "project setup tutorial",
      },
      {
        step_number: 2,
        title: "Step 2: Core Concepts",
        description:
          "Learn the fundamental concepts and principles behind the technology.",
        youtube_search_query: "core concepts tutorial",
      },
      {
        step_number: 3,
        title: "Step 3: Basic Implementation",
        description:
          "Implement the basic features and get a minimal working version.",
        youtube_search_query: "basic implementation tutorial",
      },
      {
        step_number: 4,
        title: "Step 4: Data Modeling",
        description:
          "Design and implement the data models and database schema.",
        youtube_search_query: "data modeling tutorial",
      },
      {
        step_number: 5,
        title: "Step 5: API Development",
        description:
          "Build the API layer to connect the frontend and backend.",
        youtube_search_query: "API development tutorial",
      },
      {
        step_number: 6,
        title: "Step 6: User Interface",
        description:
          "Design and build the user interface components.",
        youtube_search_query: "UI development tutorial",
      },
      {
        step_number: 7,
        title: "Step 7: Testing",
        description:
          "Write tests to ensure your application works correctly.",
        youtube_search_query: "software testing tutorial",
      },
      {
        step_number: 8,
        title: "Step 8: Deployment",
        description:
          "Deploy your application to a production environment.",
        youtube_search_query: "deployment tutorial",
      },
    ],
  };
}

export async function POST(request: NextRequest) {
  try {
    // Authenticate user
    const user = await getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Validate request body
    const body = await request.json();
    const parseResult = requestSchema.safeParse(body);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const { title, idea } = parseResult.data;

    // Generate steps with Claude or use mock data
    const anthropicKey = process.env.ANTHROPIC_API_KEY;
    const useMockAI = !anthropicKey || anthropicKey === "placeholder";

    const result = useMockAI
      ? getMockSteps()
      : await generateSteps(idea, title);

    // Search YouTube for each step or skip if no API key
    const youtubeKey = process.env.YOUTUBE_API_KEY;
    const useMockYouTube = !youtubeKey || youtubeKey === "placeholder";

    const stepsWithVideos = useMockYouTube
      ? result.steps.map((step) => ({
          ...step,
          youtube_video_id: null,
          youtube_title: null,
        }))
      : await Promise.all(
          result.steps.map(async (step) => {
            const video = await searchYouTube(step.youtube_search_query);
            return {
              ...step,
              youtube_video_id: video?.videoId ?? null,
              youtube_title: video?.title ?? null,
            };
          })
        );

    const db = getDb();
    const projectId = crypto.randomUUID();
    const now = new Date().toISOString();

    // Insert project
    db.prepare(
      "INSERT INTO projects (id, user_id, title, idea, ai_summary, status, total_steps, completed_steps, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'active', ?, 0, ?, ?)"
    ).run(
      projectId,
      user.id,
      title,
      idea,
      result.summary,
      stepsWithVideos.length,
      now,
      now
    );

    // Insert steps
    const insertStep = db.prepare(
      "INSERT INTO steps (id, project_id, user_id, step_number, title, description, youtube_video_id, youtube_title, is_completed, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)"
    );

    const insertedSteps = stepsWithVideos.map((step) => {
      const stepId = crypto.randomUUID();
      insertStep.run(
        stepId,
        projectId,
        user.id,
        step.step_number,
        step.title,
        step.description,
        step.youtube_video_id,
        step.youtube_title,
        now,
        now
      );
      return {
        id: stepId,
        project_id: projectId,
        user_id: user.id,
        step_number: step.step_number,
        title: step.title,
        description: step.description,
        youtube_video_id: step.youtube_video_id,
        youtube_title: step.youtube_title,
        is_completed: false,
        created_at: now,
        updated_at: now,
      };
    });

    const project = {
      id: projectId,
      user_id: user.id,
      title,
      idea,
      ai_summary: result.summary,
      status: "active",
      total_steps: stepsWithVideos.length,
      completed_steps: 0,
      created_at: now,
      updated_at: now,
    };

    return NextResponse.json({
      project: {
        ...project,
        steps: insertedSteps,
      },
    });
  } catch (error) {
    console.error("Generate steps error:", error);

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
