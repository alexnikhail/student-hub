"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useState } from "react";
import Link from "next/link";

export default function AttendancePage() {
  const router = useRouter();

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
  const [attended, setAttended] = useState(0);
  const [conducted, setConducted] = useState(0);
  const [targetAttendance, setTargetAttendance] = useState(75);

  const currentAttendance =
    conducted === 0 ? 0 : (attended / conducted) * 100;

  const calculateSafeBunks = () => {
    if (conducted === 0) return 0;

    let bunks = 0;

    while (
      (attended / (conducted + bunks + 1)) * 100 >=
        targetAttendance &&
      bunks < 1000
    ) {
      bunks++;
    }

    return bunks;
  };

  const classesNeededForTarget = () => {
    if (conducted === 0) return 0;

    let extraClasses = 0;

    while (
      ((attended + extraClasses) /
        (conducted + extraClasses)) *
        100 <
        targetAttendance &&
      extraClasses < 1000
    ) {
      extraClasses++;
    }

    return extraClasses;
  };
  
return(
<main
  style={{
    minHeight: "100vh",
    padding: "40px",
    maxWidth: "700px",
    margin: "0 auto",
    backgroundColor: "#0a0a0a",
    color: "white",
  }}
>
        <Link
  href="/dashboard"
  style={{
    display: "inline-block",
    marginBottom: "20px",
    color: "#60a5fa",
    textDecoration: "none",
  }}
>
  ← Back to Dashboard
</Link>
      <h1
        style={{
          fontSize: "32px",
          marginBottom: "10px",
        }}
      >
        Attendance Predictor
      </h1>

      <p
        style={{
          color: "#aaa",
          marginBottom: "30px",
        }}
      >
        Enter your attendance details below to calculate your current
        attendance percentage and predict future attendance.
      </p>

      {/* Classes Attended */}
      <label
        style={{
          display: "block",
          marginBottom: "8px",
          fontWeight: "bold",
        }}
      >
        Classes Attended
      </label>

      <input
        type="number"
        value={attended|| ""}
        onChange={(e) => setAttended(Number(e.target.value))}
        placeholder="How many classes have you attended?"
        style={{
          width: "100%",
          padding: "12px",
          backgroundColor: "#222",
          color: "white",
          border: "1px solid #555",
          borderRadius: "8px",
          marginBottom: "25px",
        }}
      />

      {/* Total Classes Conducted */}
      <label
        style={{
          display: "block",
          marginBottom: "8px",
          fontWeight: "bold",
        }}
      >
        Total Classes Conducted
      </label>

      <input
        type="number"
        value={conducted|| ""}
        onChange={(e) => setConducted(Number(e.target.value))}
        placeholder="Total classes conducted so far"
        style={{
          width: "100%",
          padding: "12px",
          backgroundColor: "#222",
          color: "white",
          border: "1px solid #555",
          borderRadius: "8px",
          marginBottom: "25px",
        }}
      />

      {/* Target Attendance */}
      <label
        style={{
          display: "block",
          marginBottom: "8px",
          fontWeight: "bold",
        }}
      >
        Target Attendance (%)
      </label>

      <select
        value={targetAttendance}
        onChange={(e) =>
          setTargetAttendance(Number(e.target.value))
        }
        style={{
          width: "100%",
          padding: "12px",
          backgroundColor: "#222",
          color: "white",
          border: "1px solid #555",
          borderRadius: "8px",
          marginBottom: "10px",
        }}
      >
        <option value={75}>75%</option>
        <option value={80}>80%</option>
        <option value={85}>85%</option>
        <option value={90}>90%</option>
        <option value={95}>95%</option>
      </select>

      <p
        style={{
          color: "#888",
          fontSize: "14px",
          marginBottom: "30px",
        }}
      >
        Select the attendance percentage you want to maintain.
      </p>

      {/* Results Card */}
      <div
        style={{
          padding: "20px",
          border: "1px solid #444",
          borderRadius: "12px",
          backgroundColor: "#111",
        }}
      >
        <h2
          style={{
            marginBottom: "15px",
          }}
        >
          Current Attendance
        </h2>

        <div
          style={{
            fontSize: "42px",
            fontWeight: "bold",
            marginBottom: "10px",
          }}
        >
          {currentAttendance.toFixed(2)}%
        </div>

        <p
          style={{
            color:
              currentAttendance >= targetAttendance
                ? "#4ade80"
                : "#f87171",
            marginBottom: "20px",
          }}
        >
          {currentAttendance >= targetAttendance
            ? `Above your target of ${targetAttendance}%`
            : `Below your target of ${targetAttendance}%`}
        </p>

        <div
          style={{
            marginTop: "20px",
            padding: "20px",
            border: "1px solid #444",
            borderRadius: "12px",
            backgroundColor: "#0f0f0f",
          }}
        >
          {currentAttendance >= targetAttendance ? (
            <>
              <h3
                style={{
                  marginBottom: "10px",
                }}
              >
                Safe Bunks Remaining
              </h3>

              <div
                style={{
                  fontSize: "36px",
                  fontWeight: "bold",
                }}
              >
                {calculateSafeBunks()}
              </div>

              <p
                style={{
                  color: "#aaa",
                  marginTop: "10px",
                }}
              >
                Classes you can miss before falling below{" "}
                {targetAttendance}% attendance.
              </p>
            </>
          ) : (
            <>
              <h3
                style={{
                  marginBottom: "10px",
                }}
              >
                Classes Needed To Recover
              </h3>

              <div
                style={{
                  fontSize: "36px",
                  fontWeight: "bold",
                }}
              >
                {classesNeededForTarget()}
              </div>

              <p
                style={{
                  color: "#aaa",
                  marginTop: "10px",
                }}
              >
                Consecutive classes you must attend to reach{" "}
                {targetAttendance}% attendance.
              </p>
            </>
          )}
        </div>
      </div>
    </main>
    )
  ;
}   