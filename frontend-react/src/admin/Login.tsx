import { FormEvent, useState } from "react";
import { isAxiosError } from "axios";
import { api } from "../api/client";

interface Props {
  baseUrl: string;
  onSuccess: (access: string, refresh?: string) => void;
}

interface ErrorState {
  detail?: string;
}

export default function Login({ baseUrl, onSuccess }: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ErrorState | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const { data } = await api.post<{ access: string; refresh: string }>(
        "/token/",
        {
          username,
          password,
        }
      );

      onSuccess(data.access, data.refresh);
    } catch (error) {
      if (isAxiosError<{ detail?: string }>(error)) {
        const detail = error.response?.data?.detail ?? "Login failed";
        setError({ detail });
      } else {
        setError({ detail: "Login failed" });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#111] text-white">
      <div className="w-full max-w-md bg-[#1e1e1e] p-8 rounded-3xl shadow-xl border border-[#2d2d2d] space-y-6">
        <header className="text-center space-y-2">
          <p className="text-[10px] uppercase tracking-[0.5em] text-[#6d6d6d]">Connected to {baseUrl}</p>
          <h1 className="text-2xl font-semibold tracking-[0.3em] text-[#f0e2d0]">40</h1>
          <p className="text-sm text-[#c7c7c7]">Team A — Operations Console</p>
        </header>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="username">
              Username
            </label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              className="w-full rounded-lg border border-[#383838] bg-[#141414] px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#24402e]"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              className="w-full rounded-lg border border-[#383838] bg-[#141414] px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#24402e]"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          {error?.detail && (
            <div className="text-sm text-[#f0b6b6]" role="alert">
              {error.detail}
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-lg bg-[#24402e] py-2 text-sm font-semibold text-white transition hover:bg-[#1b2f22]"
            disabled={isLoading}
          >
            {isLoading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
