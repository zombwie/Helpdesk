"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useScenara } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const login = useScenara((s) => s.login);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError("Skriv en gyldig e-postadresse.");
      return;
    }
    login(cleaned, name.trim() || undefined);
    router.replace("/dashboard");
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center">
      <div className="surface p-7 sm:p-9">
        <h1 className="text-2xl font-semibold tracking-tight">Logg inn</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          MVP-pålogging — vi lagrer profilen din lokalt i nettleseren.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="label" htmlFor="email">
              E-post
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className="input"
              placeholder="navn@firma.no"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="name">
              Navn <span className="text-slate-400 normal-case">(valgfritt)</span>
            </label>
            <input
              id="name"
              className="input"
              placeholder="Kari Nordmann"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {error && (
            <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-900/30 dark:text-rose-200">
              {error}
            </div>
          )}

          <button type="submit" className="btn-primary w-full py-2.5">
            Logg inn
          </button>

          <p className="text-center text-xs text-slate-500">
            Ved å logge inn samtykker du til at vi lagrer historiene dine
            lokalt på denne enheten i MVP-en.
          </p>
        </form>
      </div>
    </div>
  );
}
