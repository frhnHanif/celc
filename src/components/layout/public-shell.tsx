import { getCurrentUser } from "@/lib/auth-helpers";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        user={
          user
            ? {
                name: user.name,
                email: user.email,
                role: user.role,
                avatarUrl: user.avatarUrl,
              }
            : null
        }
      />
      <main className="flex-1 pt-28">{children}</main>
      <Footer />
    </div>
  );
}
