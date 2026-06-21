"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session) {
        router.push("/dashboard");
      }
    };

    checkSession();
  }, [router]);

  const handleLogin = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    try {
      setLoading(true);

      const { error } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (error) {
        alert(error.message);
        return;
      }

      router.push("/dashboard");
    } catch (err) {
      console.error(err);
      alert("Something went wrong while logging in.");
    } finally {
      setLoading(false);
    }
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
          Sign in to your account
        </p>

        <form
          onSubmit={handleLogin}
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

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "12px",
              borderRadius: "8px",
              border: "none",
              cursor: loading
                ? "not-allowed"
                : "pointer",
              backgroundColor: "#2563eb",
              color: "white",
              fontWeight: "bold",
            }}
          >
            {loading
              ? "Logging In..."
              : "Login"}
          </button>
        </form>

        <p
          style={{
            textAlign: "center",
            color: "#aaa",
            marginTop: "15px",
          }}
        >
          Don't have an account?{" "}
          <Link
            href="/signup"
            style={{
              color: "#60a5fa",
              textDecoration: "none",
            }}
          >
            Sign Up
          </Link>
        </p>
      </div>
    </main>
  );
}