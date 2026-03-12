import { auth } from "@/auth";
import { LogoutButton } from "@/components/auth/logout-button";

export default async function HomePage() {
  const session = await auth();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <h1 className="text-xl font-bold">Todo App</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {session?.user?.name}
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto flex max-w-4xl flex-1 items-center justify-center px-4">
        <p className="text-muted-foreground">
          Todo機能は近日実装予定です
        </p>
      </main>
    </div>
  );
}
