"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();

    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="px-4 py-3">
        <Link
          href="/"
          className="text-[rgb(var(--muted))] hover:text-[rgb(var(--fg))] transition-colors inline-flex items-center gap-2 text-sm"
        >
          <ArrowLeft size={16} />
          back
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 pb-20">
        <div className="w-full max-w-xs">
          <h1 className="text-xl font-bold mb-6">
            {mode === "login" ? "sign in" : "create account"}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="email"
              className="edit-input"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="password"
              className="edit-input"
            />

            {error && (
              <p className="text-red-500 text-xs">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn w-full py-2 disabled:opacity-50"
            >
              {loading
                ? "..."
                : mode === "login"
                  ? "sign in"
                  : "create account"}
            </button>
          </form>

          <p className="text-xs text-[rgb(var(--muted))] mt-4">
            {mode === "login" ? (
              <>
                first time?{" "}
                <button
                  onClick={() => setMode("signup")}
                  className="underline"
                >
                  create account
                </button>
              </>
            ) : (
              <>
                have an account?{" "}
                <button
                  onClick={() => setMode("login")}
                  className="underline"
                >
                  sign in
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
