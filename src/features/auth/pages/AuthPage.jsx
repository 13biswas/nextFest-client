import Button from "@/components/common/Button.jsx";
import { useState } from "react";
import LoginForm from "@/features/auth/components/LoginForm";
import SignupForm from "@/features/auth/components/SignupForm";
import GoogleAuthButton from "@/features/auth/components/GoogleAuthButton";
import AuthArt from "@/features/auth/components/AuthArt";
import NextFestLogo from "@/components/common/NextFestLogo";
import ThemeToggle from "@/components/common/ThemeToggle.jsx";
import "@/features/auth/styles/AuthPage.css";

export default function AuthPage() {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const isLogin = mode === "login";

  return (
    <div className="auth-page">
      <ThemeToggle />
      <div className="auth-page__art" aria-hidden="true">
        <AuthArt />
      </div>
      <main className="auth-page__card">
        <div className="auth-page__eyebrow">
          <NextFestLogo />
        </div>
        <h1 className="auth-page__title">
          {isLogin ? "Welcome back" : "Create your account"}
        </h1>
        <p className="auth-page__intro">
          {isLogin
            ? "Log in to continue connecting with your community."
            : "Sign up to discover events and connect with your community."}
        </p>

        {isLogin ? <LoginForm key="login" /> : <SignupForm key="signup" />}

        <div className="auth-page__switch">
          <span>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
          </span>
          <Button
            type="button"
            className="auth-page__switch-btn"
            onClick={() => setMode(isLogin ? "signup" : "login")}
          >
            {isLogin ? "Sign up" : "Log in"}
          </Button>
        </div>

        <div className="auth-page__divider" aria-hidden="true">
          <span>or continue with</span>
        </div>
        <GoogleAuthButton mode={mode} />
      </main>
    </div>
  );
}
