import { LogoMark } from "@/components/logo-mark";
import Link from "next/link";
import { safeRedirectPath } from "@/lib/auth/safe-redirect";
import { LoginForm } from "./login-form";

export default async function LoginPage(props: PageProps<"/login">) {
  const searchParams = await props.searchParams;
  const rawCallbackUrl = searchParams.callbackUrl;
  const callbackUrl = safeRedirectPath(Array.isArray(rawCallbackUrl) ? rawCallbackUrl[0] : rawCallbackUrl);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-8 shadow-[var(--shadow-lg)]">
        <LogoMark className="h-9 w-9" />
        <h1 className="mt-4 text-lg font-semibold tracking-tight text-foreground">Kargo Hiring</h1>
        <p className="mt-1 text-sm text-muted">Internal access only.</p>
        <Link href="/demo" className="mt-5 block rounded-lg bg-accent-2 px-4 py-3 text-center text-sm font-semibold text-white">Try the public demo</Link>
        <p className="mt-2 text-xs text-muted">Fictional applicants. No account needed.</p>
        <div className="mt-6">
          <LoginForm callbackUrl={callbackUrl} />
        </div>
      </div>
    </div>
  );
}
