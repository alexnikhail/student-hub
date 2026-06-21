"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default function DashboardPage() {
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
      }
    };

    checkUser();
  }, [router]);

  useEffect(() => {
  const handleResize = () => {
    setIsMobile(window.innerWidth < 768);
  };

  handleResize();
  setMounted(true);

  window.addEventListener(
    "resize",
    handleResize
  );

  return () =>
    window.removeEventListener(
      "resize",
      handleResize
    );
}, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };
  if (!mounted) {
  return null;
}

  return (
    <main
      style={{
        display: "flex",
        minHeight: "100vh",
        backgroundColor: "#0a0a0a",
      }}
    >
      {isMobile && (
        <button
          onClick={() =>
            setMenuOpen(!menuOpen)
          }
          style={{
            position: "fixed",
            top: "15px",
            left: "15px",
            zIndex: 1001,
            backgroundColor: "#111",
            color: "white",
            border: "1px solid #444",
            borderRadius: "8px",
            padding: "10px 14px",
            cursor: "pointer",
          }}
        >
          ☰
        </button>
      )}

      <aside
        style={{
          position: isMobile
            ? "fixed"
            : "relative",
          left: isMobile
            ? menuOpen
              ? "0"
              : "-250px"
            : "0",
          top: 0,
          width: "250px",
          height: "100vh",
          borderRight: "1px solid #444",
          padding: "20px",
          backgroundColor: "#111",
          display: "flex",
          flexDirection: "column",
          transition: menuOpen
            ? "left 0.3s ease"
            : "none",
          zIndex: 1000,
        }}
      >
        <h2
          style={{
            marginBottom: "30px",
          }}
        >
          Student Hub
        </h2>

        <nav
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "15px",
          }}
        >
          <Link
            href="/attendance"
            onClick={() =>
              setMenuOpen(false)
            }
            style={{
              color: "white",
              textDecoration: "none",
            }}
          >
            Attendance Predictor
          </Link>

          <Link
            href="/subject-attendance"
            onClick={() =>
              setMenuOpen(false)
            }
            style={{
              color: "white",
              textDecoration: "none",
            }}
          >
            Subject Wise Attendance
          </Link>
        </nav>

        <button
          onClick={handleLogout}
          style={{
            marginTop: "30px",
            padding: "10px",
            backgroundColor: "#222",
            color: "white",
            border: "1px solid #555",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </aside>

      <section
        style={{
          flex: 1,
          padding: isMobile
            ? "80px 20px 20px"
            : "50px",
        }}
      >
        <h1
          style={{
            fontSize: isMobile
              ? "28px"
              : "36px",
            marginBottom: "20px",
          }}
        >
          Welcome to Student Hub
        </h1>

        <p
          style={{
            color: "#aaa",
            maxWidth: "700px",
            lineHeight: "1.8",
          }}
        >
          I built Student Hub because I
          found myself repeatedly
          calculating attendance
          percentages, safe bunks, and
          recovery requirements
          throughout the semester.
        </p>

        <p
          style={{
            color: "#aaa",
            maxWidth: "700px",
            lineHeight: "1.8",
            marginTop: "20px",
          }}
        >
          Student Hub is designed for
          college students who want a
          simple and reliable way to
          track attendance and
          understand where they stand
          academically without having
          to manually perform
          calculations.
        </p>

        <div
          style={{
            marginTop: "40px",
            padding: "20px",
            border: "1px solid #444",
            borderRadius: "12px",
            maxWidth: "700px",
          }}
        >
          <h2>Current Features</h2>

          <ul
            style={{
              marginTop: "15px",
              lineHeight: "2",
            }}
          >
            <li>
              Attendance Predictor
            </li>
            <li>
              Subject Wise Attendance
              Tracker
            </li>
          </ul>
        </div>
      </section>
    </main>
  );
}

