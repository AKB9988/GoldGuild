import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, Award, Flame, Shield, Target, Zap } from "lucide-react";
import api from "../services/api";

export default function Login({ onLoginSuccess, onNavigateToRegister, onBackToHome }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const login = useMutation({
    mutationFn: async (userData) => {
      const response = await api.post("/api/auth/login", userData);
      return response.data;
    },
    onSuccess: (data) => {
      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("username", data.username);
        setEmail("");
        setPassword("");
        setErrorMsg("");
        if (onLoginSuccess) onLoginSuccess();
      } else {
        setErrorMsg("Signed in, but no session token was returned.");
      }
    },
    onError: (error) => {
      setErrorMsg(
        error?.response?.data?.message || error?.message || "Invalid email or password."
      );
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMsg("Enter both email and password.");
      return;
    }
    setErrorMsg("");
    login.mutate({ email: email.trim(), password });
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div
        className="w-full max-w-[900px] guild-paper guild-book-shadow rounded-[4px] overflow-hidden border-[2px] flex flex-col md:flex-row"
        style={{ borderColor: "var(--ink)" }}
      >
        <div
          className="flex-1 p-7 sm:p-10 flex flex-col justify-center"
          style={{ backgroundColor: "var(--parchment-dark)" }}
        >
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center mb-6 border"
            style={{
              backgroundColor: "var(--guild-red)",
              borderColor: "var(--ink)",
              color: "var(--parchment-light)",
            }}
          >
            <Shield size={20} />
          </div>

          <h1
            className="text-3xl sm:text-4xl leading-tight"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
          >
            Master your gold,
            <br />
            keep your book.
          </h1>

          <p className="text-sm mt-3 mb-7 max-w-sm leading-relaxed" style={{ color: "var(--ink-soft)" }}>
            Track daily spending, manage monthly ink jars, pin savings bounties, and keep your streak sealed with friends.
          </p>

          <ul className="space-y-2.5 text-sm" style={{ color: "var(--ink)" }}>
            <li className="flex items-center gap-2.5">
              <Zap size={16} style={{ color: "var(--guild-red)" }} />
              <span>Earn +10 XP for every sealed entry</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Target size={16} style={{ color: "var(--guild-red)" }} />
              <span>Pin savings goals as bounty posters</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Award size={16} style={{ color: "var(--guild-red)" }} />
              <span>Climb from Apprentice to Guildmaster</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Flame size={16} style={{ color: "var(--guild-red)" }} />
              <span>Keep daily wax seal streaks</span>
            </li>
          </ul>
        </div>

        <div
          aria-hidden="true"
          className="guild-spine h-[3px] w-full md:h-auto md:w-[3px] shrink-0"
        />

        <div className="w-full md:w-[390px] p-7 sm:p-10 flex flex-col justify-center">
          {onBackToHome && (
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 text-xs underline underline-offset-4 mb-5 w-fit cursor-pointer"
              style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
            >
              <ArrowLeft size={13} /> Back to home
            </button>
          )}

          <h2
            className="text-2xl leading-none"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
          >
            Welcome back
          </h2>
          <p className="text-xs mt-1.5 mb-6" style={{ color: "var(--ink-soft)" }}>
            Open your GoldGuild account book
          </p>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs uppercase tracking-[0.12em] mb-1.5"
                style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
              >
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="guild-input w-full px-3.5 py-2.5 min-h-[44px] text-sm rounded-[2px]"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs uppercase tracking-[0.12em] mb-1.5"
                style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="guild-input w-full px-3.5 py-2.5 min-h-[44px] text-sm rounded-[2px]"
              />
            </div>

            {errorMsg && (
              <p className="text-xs italic" style={{ color: "var(--guild-red)" }} role="alert">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={login.isPending}
              className="guild-btn-ink w-full py-3 min-h-[46px] text-base rounded-[2px] cursor-pointer"
            >
              {login.isPending ? "Opening book…" : "Sign in"}
            </button>
          </form>

          <p className="text-center text-xs mt-5" style={{ color: "var(--ink-soft)" }}>
            New to the guild?{" "}
            <button
              type="button"
              onClick={onNavigateToRegister}
              className="underline underline-offset-4 cursor-pointer"
              style={{ fontFamily: "var(--font-display)", color: "var(--guild-red)" }}
            >
              Create account
            </button>
          </p>

          <div
            className="mt-5 p-3 rounded-[2px] border text-xs"
            style={{
              backgroundColor: "var(--parchment-light)",
              borderColor: "var(--rule)",
              color: "var(--ink-soft)",
            }}
          >
            <strong style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
              Welcome bonus:
            </strong>{" "}
            +50 XP when you register your first book.
          </div>
        </div>
      </div>
    </div>
  );
}
