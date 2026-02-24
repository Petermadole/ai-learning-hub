import { NextRequest } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { getUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getHelpStream } from "@/lib/anthropic";

const requestSchema = z.object({
  stepId: z.string().uuid("Invalid step ID"),
  message: z.string().min(1, "Message is required").max(5000),
});

export async function POST(request: NextRequest) {
  try {
    // Authenticate user
    const user = await getUser();

    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Validate request body
    const body = await request.json();
    const parseResult = requestSchema.safeParse(body);

    if (!parseResult.success) {
      return new Response(
        JSON.stringify({
          error: "Validation failed",
          details: parseResult.error.flatten(),
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const { stepId, message } = parseResult.data;
    const db = getDb();

    // Fetch the step
    const step = db
      .prepare("SELECT * FROM steps WHERE id = ?")
      .get(stepId) as {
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
      return new Response(JSON.stringify({ error: "Step not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Fetch the project
    const project = db
      .prepare("SELECT * FROM projects WHERE id = ?")
      .get(step.project_id) as {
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
      return new Response(JSON.stringify({ error: "Project not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Verify the user owns this project
    if (project.user_id !== user.id) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Save the user's message to help_messages
    try {
      db.prepare(
        "INSERT INTO help_messages (id, step_id, user_id, role, content, created_at) VALUES (?, ?, ?, 'user', ?, ?)"
      ).run(
        crypto.randomUUID(),
        stepId,
        user.id,
        message,
        new Date().toISOString()
      );
    } catch (err) {
      console.error("Failed to save user message:", err);
    }

    // Fetch previous messages for context
    const previousMessages = db
      .prepare(
        "SELECT role, content FROM help_messages WHERE step_id = ? ORDER BY created_at ASC"
      )
      .all(stepId) as { role: string; content: string }[];

    const conversationMessages = previousMessages.map((msg) => ({
      role: msg.role as "user" | "assistant",
      content: msg.content,
    }));

    // Check if we should use mock AI
    const anthropicKey = process.env.ANTHROPIC_API_KEY;
    const useMockAI = !anthropicKey || anthropicKey === "placeholder";

    if (useMockAI) {
      const mockResponse = `This is a mock AI response for testing. In production, this would be a helpful answer from Claude about: ${step.title}`;

      // Save the mock assistant message
      try {
        db.prepare(
          "INSERT INTO help_messages (id, step_id, user_id, role, content, created_at) VALUES (?, ?, ?, 'assistant', ?, ?)"
        ).run(
          crypto.randomUUID(),
          stepId,
          user.id,
          mockResponse,
          new Date().toISOString()
        );
      } catch (err) {
        console.error("Failed to save assistant message:", err);
      }

      // Stream mock response
      const encoder = new TextEncoder();
      const readableStream = new ReadableStream({
        start(controller) {
          controller.enqueue(encoder.encode(mockResponse));
          controller.close();
        },
      });

      return new Response(readableStream, {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    }

    // Stream the response from Claude
    const stream = getHelpStream(
      step.title,
      step.description,
      project.idea,
      conversationMessages
    );

    let fullResponse = "";

    // Create a ReadableStream that streams text deltas to the client
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          const encoder = new TextEncoder();

          stream.on("text", (textDelta) => {
            fullResponse += textDelta;
            controller.enqueue(encoder.encode(textDelta));
          });

          stream.on("error", (error) => {
            console.error("Stream error:", error);
            controller.error(error);
          });

          stream.on("end", async () => {
            // Save the assistant's complete message
            try {
              db.prepare(
                "INSERT INTO help_messages (id, step_id, user_id, role, content, created_at) VALUES (?, ?, ?, 'assistant', ?, ?)"
              ).run(
                crypto.randomUUID(),
                stepId,
                user.id,
                fullResponse,
                new Date().toISOString()
              );
            } catch (err) {
              console.error("Failed to save assistant message:", err);
            }

            controller.close();
          });

          // Wait for the stream to finish (this drives the event processing)
          await stream.finalMessage();
        } catch (error) {
          console.error("Streaming error:", error);
          controller.error(error);
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("AI help error:", error);

    if (error instanceof SyntaxError) {
      return new Response(JSON.stringify({ error: "Invalid request body" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
