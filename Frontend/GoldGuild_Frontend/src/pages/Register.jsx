import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, Check, Shield } from "lucide-react";
import api from "../services/api.js";

export default function Register({ onNavigateToLogin, onLoginSuccess, onBackToHome }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const signup = useMutation({
    mutationFn: async (userData) => {
      const response = await api.post("/api/auth/register", userData);
      return response.data;
    },
    onSuccess: (data) => {
      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("username", data.username);
        setEmail("");
        setPassword("");
        setUsername("");
        setErrorMsg("");
        if (onLoginSuccess) onLoginSuccess();
      } else {
        if (onNavigateToLogin) onNavigateToLogin();
      }
    },
    onError: (error) => {
      setErrorMsg(
        error?.response?.data?.message || error?.message || "Could not create account."
      );
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || !email.trim() || !password) {
      setErrorMsg("Please fill in all fields.");
      return;
    }
    setErrorMsg("");
    signup.mutate({ username: username.trim(), email: email.trim(), password });
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div
        className="w-full max-w-[460px] guild-paper guild-book-shadow rounded-[4px] border-[2px] p-7 sm:p-9"
        style={{ borderColor: "var(--ink)" }}
      >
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

        <div className="text-center mb-7">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 border"
            style={{
              backgroundColor: "var(--guild-red)",
              borderColor: "var(--ink)",
              color: "var(--parchment-light)",
            }}
          >
            <Shield size={22} />
          </div>
          <h1
            className="text-3xl leading-none"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
          >
            Join GoldGuild
          </h1>
          <p className="text-xs mt-1.5" style={{ color: "var(--ink-soft)" }}>
            Claim your own guild account book
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="register-username"
              className="block text-xs uppercase tracking-[0.12em] mb-1.5"
              style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
            >
              Username
            </label>
            <div className="relative">
              <input
                id="register-username"
                type="text"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="guild-input w-full px-3.5 py-2.5 pr-9 min-h-[44px] text-sm rounded-[2px]"
              />
              {username.trim().length >= 3 && (
                <Check
                  size={15}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--guild-green)" }}
                />
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-xs uppercase tracking-[0.12em] mb-1.5"
              style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
            >
              Email address
            </label>
            <input
              id="register-email"
              type="email"
              placeholder="arjun@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="guild-input w-full px-3.5 py-2.5 min-h-[44px] text-sm rounded-[2px]"
            />
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="block text-xs uppercase tracking-[0.12em] mb-1.5"
              style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
            >
              Password
            </label>
            <input
              id="register-password"
              type="password"
              placeholder="Min 8 chars, 1 uppercase, 1 number"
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
            disabled={signup.isPending}
            className="guild-btn-ink w-full py-3 min-h-[46px] text-base rounded-[2px] cursor-pointer"
          >
            {signup.isPending ? "Creating book…" : "Create account"}
          </button>
        </form>

        <p className="text-center text-xs mt-5" style={{ color: "var(--ink-soft)" }}>
          Already have a book?{" "}
          <button
            type="button"
            onClick={onNavigateToLogin}
            className="underline underline-offset-4 cursor-pointer"
            style={{ fontFamily: "var(--font-display)", color: "var(--guild-red)" }}
          >
            Sign in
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
          +50 XP on sign-up to begin as an Apprentice.
        </div>
      </div>
    </div>
  );
}
