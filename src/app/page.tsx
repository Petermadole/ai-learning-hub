import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <h1 className="text-xl font-bold">AI Learning Hub</h1>
          <div className="flex gap-2">
            <Link href="/login">
              <Button variant="ghost">Log in</Button>
            </Link>
            <Link href="/signup">
              <Button>Sign up</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-4">
        <div className="max-w-2xl text-center">
          <h2 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
            Turn Ideas Into
            <span className="text-primary"> Learning Paths</span>
          </h2>
          <p className="mb-8 text-lg text-muted-foreground">
            Describe your project idea and AI will break it down into
            step-by-step learning tasks, each paired with a YouTube tutorial.
            Track your progress as you build.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Link href="/signup">
              <Button size="lg" className="w-full sm:w-auto">
                Get Started Free
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                I have an account
              </Button>
            </Link>
          </div>

          <div className="mt-16 grid gap-8 text-left sm:grid-cols-3">
            <div>
              <div className="mb-2 text-2xl">1.</div>
              <h3 className="mb-1 font-semibold">Describe Your Idea</h3>
              <p className="text-sm text-muted-foreground">
                Tell us what you want to build. AI analyzes your project and
                creates a structured learning path.
              </p>
            </div>
            <div>
              <div className="mb-2 text-2xl">2.</div>
              <h3 className="mb-1 font-semibold">Learn Step by Step</h3>
              <p className="text-sm text-muted-foreground">
                Each step comes with a YouTube tutorial. Watch, learn, and mark
                steps as complete.
              </p>
            </div>
            <div>
              <div className="mb-2 text-2xl">3.</div>
              <h3 className="mb-1 font-semibold">Track Progress</h3>
              <p className="text-sm text-muted-foreground">
                See your progress at a glance. Get AI help when you&apos;re
                stuck on any step.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        AI Learning Hub &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
}
