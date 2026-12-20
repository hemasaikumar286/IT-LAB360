import React, { useState } from "react";
import { authAPI } from "./services/api";
import {
  Monitor,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import "./Login.css";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await authAPI.login({
        email: email.trim().toLowerCase(),
        password,
      });

      // Supports both common backend response structures.
      const result = response.data?.data || response.data;
      const token = result?.token;
      const user = result?.user;

      if (!token || !user) {
        throw new Error(
          "Server did not return a token and user. Check your backend login response."
        );
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      onLogin(user);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-background-shape shape-one" />
      <div className="login-background-shape shape-two" />

      <section className="login-card">
        <div className="login-brand">
          <div className="login-logo">
            <Monitor size={30} strokeWidth={2.2} />
          </div>

          <h1>IT LAB<span>360</span></h1>
          <p>LABORATORY MANAGEMENT SYSTEM</p>
        </div>

        <div className="login-divider" />

        <div className="login-college">
          <span className="college-badge">SRGEC</span>
          <div>
            <strong>Seshadri Rao Gudlavalleru</strong>
            <span>Engineering College</span>
            <small>Department of Information Technology</small>
          </div>
        </div>

        <div className="login-heading">
          <span className="login-eyebrow">ADMINISTRATION PORTAL</span>
          <h2>Welcome back!</h2>
          <p>Sign in to access your laboratory dashboard.</p>
        </div>

        {error && (
          <div className="login-error" role="alert">
            <span>!</span>
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleLogin} className="login-form">
          <div className="login-field">
            <label htmlFor="login-email">Email address</label>

            <div className="login-input-wrapper">
              <Mail size={19} />
              <input
                id="login-email"
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="login-field">
            <label htmlFor="login-password">Password</label>

            <div className="login-input-wrapper">
              <Lock size={19} />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="login-spinner" />
                Signing in...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight size={19} />
              </>
            )}
          </button>
        </form>

        <div className="login-security">
          <ShieldCheck size={17} />
          <span>Secure access to your administration portal</span>
        </div>

        <footer className="login-footer">
          <p>© 2026 IT LAB360</p>
          <span>SRGEC · Information Technology Department</span>
        </footer>
      </section>
    </main>
  );
}