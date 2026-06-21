"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function DashboardPage() {
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [stats, setStats] = useState({
    totalSubjects: 0,
    aboveTarget: 0,
    belowTarget: 0,
  });

  const loadStats = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data, error } = await supabase
      .from("subjects")
      .select("*")
      .eq("user_id", user.id);

    if (error || !data) {
      console.error(error);
      return;
    }

    const validSubjects = data.filter(
      (subject) => subject.name && subject.name.trim() !== ""
    );

    const totalSubjects = validSubjects.length;

    let totalAttendedClasses = 0;
    let totalConductedClasses = 0;
    let aboveTarget = 0;
    let belowTarget = 0;

    validSubjects.forEach((subject) => {
  const attendance =
    subject.total_classes === 0
      ? 0
      : (subject.attended_classes /
          subject.total_classes) *
        100;

  totalAttendedClasses +=
    subject.attended_classes;

  totalConductedClasses +=
    subject.total_classes;

  if (
    attendance >=
    subject.target_percentage
  ) {
    aboveTarget++;
  } else {
    belowTarget++;
  }
});

    const overallAttendance =
  totalConductedClasses > 0
    ? (totalAttendedClasses /
        totalConductedClasses) *
      100
    : 0;

setStats({
  totalSubjects,
  aboveTarget,
  belowTarget,
});
  };

  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      await loadStats();
    };

    checkUser();
  }, [router]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    handleResize();
    setMounted(true);

    window.addEventListener("resize", handleResize);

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

  if (!mounted) return null;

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
          onClick={() => setMenuOpen(!menuOpen)}
          style={{
            position: "fixed",
            top: "15px",
            left: "15px",
            zIndex: 1001,
            backgroundColor: "#111",
            color: "white",
            border: "1px solid #333",
            borderRadius: "10px",
            padding: "10px 14px",
            cursor: "pointer",
          }}
        >
          ☰
        </button>
      )}

      <aside
        style={{
          position: isMobile ? "fixed" : "relative",
          left: isMobile
            ? menuOpen
              ? "0"
              : "-250px"
            : "0",
          top: 0,
          width: "250px",
          height: "100vh",
          backgroundColor: "#111",
          borderRight: "1px solid #333",
          padding: "20px",
          display: "flex",
          flexDirection: "column",
          transition: "left 0.3s ease",
          zIndex: 1000,
        }}
      >
        <h2 style={{ marginBottom: "30px" }}>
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
              isMobile && setMenuOpen(false)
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
              isMobile && setMenuOpen(false)
            }
            style={{
              color: "white",
              textDecoration: "none",
            }}
          >
            Subject Attendance
          </Link>
        </nav>

        <button
          onClick={handleLogout}
          style={{
            marginTop: "30px",
            padding: "10px",
            backgroundColor: "#222",
            color: "white",
            border: "1px solid #444",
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
            ? "80px 20px"
            : "50px",
        }}
      >
        <h1
          style={{
            fontSize: isMobile ? "30px" : "42px",
            marginBottom: "30px",
          }}
        >
          Dashboard
        </h1>

        <div
          style={{
            backgroundColor: "#111",
            border: "1px solid #333",
            borderRadius: "20px",
            padding: "25px",
            marginBottom: "30px",
          }}
        >
          <h2
            style={{
              marginBottom: "20px",
            }}
          >
            Attendance Overview
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: isMobile
                ? "1fr"
                : "repeat(3, 1fr)",
              gap: "15px",
            }}
          >
            <div
              style={{
                padding: "20px",
                border: "1px solid #333",
                borderRadius: "14px",
              }}
            >
              <p style={{ color: "#888" }}>
                Subjects
              </p>
              <h2>{stats.totalSubjects}</h2>
            </div>

            

            <div
              style={{
                padding: "20px",
                border: "1px solid #14532d",
                borderRadius: "14px",
              }}
            >
              <p style={{ color: "#4ade80" }}>
                Above Target
              </p>
              <h2>{stats.aboveTarget}</h2>
            </div>

            <div
              style={{
                padding: "20px",
                border: "1px solid #7f1d1d",
                borderRadius: "14px",
              }}
            >
              <p style={{ color: "#f87171" }}>
                Below Target
              </p>
              <h2>{stats.belowTarget}</h2>
            </div>
          </div>
        </div>

        <div
          style={{
            backgroundColor: "#111",
            border: "1px solid #333",
            borderRadius: "20px",
            padding: "25px",
          }}
        >
          <h2>Why we even made this</h2>

          <p
            style={{
              color: "#aaa",
              lineHeight: "1.8",
              marginTop: "15px",
            }}
          >
            To be honest, I know for a fact that everyone bunks 
            classes and then struggles to figure out if they have 
            enough attendance. I know this because I'm a victim 
            of it myself.
            So, I made this for people like me who want to know 
            whether they can skip classes without getting into 
            serious trouble.
            I hope you guys enjoy using my first project. 
            This is only Version 1.0,
            and it'll be free to access for a while.
            Or not... (would love donations :) )

          </p>
        </div>
      </section>
    </main>
  );
}