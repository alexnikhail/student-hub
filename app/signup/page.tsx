"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const handleSignup = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      const message = error.message.toLowerCase();

      if (
        message.includes("already") ||
        message.includes("registered") ||
        message.includes("exists")
      ) {
        alert(
          "An account with this email already exists. Please log in instead."
        );
      } else {
        alert(error.message);
      }

      setLoading(false);
      return;
    }

    alert(
      "Account created successfully! Please verify your email and then log in."
    );

    router.push("/login");
    setLoading(false);
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#0a0a0a",
      }}
    >
      <div
        style={{
          width: "400px",
          padding: "30px",
          border: "1px solid #333",
          borderRadius: "12px",
          backgroundColor: "#111",
        }}
      >
        <h1
          style={{
            textAlign: "center",
            marginBottom: "5px",
          }}
        >
          Student Hub
        </h1>

        <p
          style={{
            textAlign: "center",
            color: "#aaa",
            marginBottom: "20px",
          }}
        >
          Create your account
        </p>

        <form
          onSubmit={handleSignup}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            required
            style={{
              padding: "12px",
              borderRadius: "8px",
              border: "1px solid #444",
              backgroundColor: "#222",
              color: "white",
            }}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            required
            style={{
              padding: "12px",
              borderRadius: "8px",
              border: "1px solid #444",
              backgroundColor: "#222",
              color: "white",
            }}
          />

          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) =>
              setConfirmPassword(
                e.target.value
              )
            }
            required
            style={{
              padding: "12px",
              borderRadius: "8px",
              border: "1px solid #444",
              backgroundColor: "#222",
              color: "white",
            }}
          />

          {confirmPassword && (
            <p
              style={{
                color:
                  password === confirmPassword
                    ? "#4ade80"
                    : "#f87171",
                fontSize: "14px",
                margin: 0,
              }}
            >
              {password === confirmPassword
                ? "✓ Passwords match"
                : "✗ Passwords do not match"}
            </p>
          )}

          <button
            type="submit"
            disabled={
              loading ||
              !email ||
              !password ||
              !confirmPassword ||
              password !== confirmPassword
            }
            style={{
              padding: "12px",
              borderRadius: "8px",
              border: "none",
              cursor:
                loading ||
                !email ||
                !password ||
                !confirmPassword ||
                password !== confirmPassword
                  ? "not-allowed"
                  : "pointer",
              opacity:
                loading ||
                !email ||
                !password ||
                !confirmPassword ||
                password !== confirmPassword
                  ? 0.5
                  : 1,
              backgroundColor: "#2563eb",
              color: "white",
              fontWeight: "bold",
            }}
          >
            {loading
              ? "Creating Account..."
              : "Sign Up"}
          </button>
        </form>

        <p
          style={{
            textAlign: "center",
            color: "#aaa",
            marginTop: "15px",
          }}
        >
          Already have an account?{" "}
          <Link
            href="/login"
            style={{
              color: "#60a5fa",
              textDecoration: "none",
            }}
          >
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}

