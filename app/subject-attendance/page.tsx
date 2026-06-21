"use client";
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useState } from "react";
import Link from "next/link";

export default function SubjectAttendancePage() {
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
  const [subjects, setSubjects] = useState([
    {
      name: "",
      attended: 0,
      conducted: 0,
      target: 75,
    },
  ]);

  const updateSubject = (
    index: number,
    field: string,
    value: string | number
  ) => {
    const updated = [...subjects];

    updated[index] = {
      ...updated[index],
      [field]: value,
    };

    setSubjects(updated);
  };

  const addSubject = () => {
    setSubjects([
      ...subjects,
      {
        name: "",
        attended: 0,
        conducted: 0,
        target: 75,
      },
    ]);
  };

  const removeSubject = (index: number) => {
    setSubjects(subjects.filter((_, i) => i !== index));
  };

  const calculateAttendance = (
    attended: number,
    conducted: number
  ) => {
    if (conducted === 0) return 0;
    return (attended / conducted) * 100;
  };

  const calculateSafeBunks = (
    attended: number,
    conducted: number,
    target: number
  ) => {
    if (conducted === 0) return 0;

    let bunks = 0;

    while (
      (attended / (conducted + bunks + 1)) * 100 >= target &&
      bunks < 1000
    ) {
      bunks++;
    }

    return bunks;
  };

  const classesNeededToRecover = (
    attended: number,
    conducted: number,
    target: number
  ) => {
    let needed = 0;

    while (
      ((attended + needed) /
        (conducted + needed)) *
        100 <
        target &&
      needed < 1000
    ) {
      needed++;
    }

    return needed;
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "40px",
        maxWidth: "800px",
        margin: "0 auto",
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
        Subject Wise Attendance
      </h1>

      <p
        style={{
          color: "#aaa",
          marginBottom: "30px",
        }}
      >
        Track attendance separately for each subject.
      </p>

      <div
        style={{
          border: "1px solid #444",
          borderRadius: "12px",
          padding: "15px",
          marginBottom: "30px",
          backgroundColor: "#111",
        }}
      >
        <strong>Subjects Tracked:</strong> {subjects.length}
      </div>

      {subjects.map((subject, index) => {
        const attendance = calculateAttendance(
          subject.attended,
          subject.conducted
        );

        const isAboveTarget =
          attendance >= subject.target;

        return (
          <div
            key={index}
            style={{
              border: "1px solid #444",
              borderRadius: "12px",
              padding: "20px",
              marginBottom: "20px",
              backgroundColor: "#111",
            }}
          >
            <label>Subject Name</label>

            <input
              type="text"
              value={subject.name}
              onChange={(e) =>
                updateSubject(
                  index,
                  "name",
                  e.target.value
                )
              }
              placeholder="Subject Name"
              style={{
                width: "100%",
                padding: "12px",
                marginTop: "8px",
                marginBottom: "15px",
                backgroundColor: "#222",
                color: "white",
                border: "1px solid #555",
                borderRadius: "8px",
              }}
            />

            <label>Classes Attended</label>

            <input
              type="number"
              value={subject.attended}
              onChange={(e) =>
                updateSubject(
                  index,
                  "attended",
                  Number(e.target.value)
                )
              }
              style={{
                width: "100%",
                padding: "12px",
                marginTop: "8px",
                marginBottom: "15px",
                backgroundColor: "#222",
                color: "white",
                border: "1px solid #555",
                borderRadius: "8px",
              }}
            />

            <label>Total Classes Conducted</label>

            <input
              type="number"
              value={subject.conducted}
              onChange={(e) =>
                updateSubject(
                  index,
                  "conducted",
                  Number(e.target.value)
                )
              }
              style={{
                width: "100%",
                padding: "12px",
                marginTop: "8px",
                marginBottom: "15px",
                backgroundColor: "#222",
                color: "white",
                border: "1px solid #555",
                borderRadius: "8px",
              }}
            />

            <label>Target Attendance</label>

            <select
              value={subject.target}
              onChange={(e) =>
                updateSubject(
                  index,
                  "target",
                  Number(e.target.value)
                )
              }
              style={{
                width: "100%",
                padding: "12px",
                marginTop: "8px",
                marginBottom: "20px",
                backgroundColor: "#222",
                color: "white",
                border: "1px solid #555",
                borderRadius: "8px",
              }}
            >
              <option value={75}>75%</option>
              <option value={80}>80%</option>
              <option value={85}>85%</option>
              <option value={90}>90%</option>
              <option value={95}>95%</option>
            </select>

            <h3>
              Attendance: {attendance.toFixed(2)}%
            </h3>

            <p
              style={{
                color: isAboveTarget
                  ? "#4ade80"
                  : "#f87171",
                marginTop: "10px",
              }}
            >
              {isAboveTarget
                ? `✓ Above Target (${subject.target}%)`
                : `✗ Below Target (${subject.target}%)`}
            </p>

            {isAboveTarget ? (
              <p>
                Safe Bunks Remaining:{" "}
                <strong>
                  {calculateSafeBunks(
                    subject.attended,
                    subject.conducted,
                    subject.target
                  )}
                </strong>
              </p>
            ) : (
              <p>
                Classes Needed To Recover:{" "}
                <strong>
                  {classesNeededToRecover(
                    subject.attended,
                    subject.conducted,
                    subject.target
                  )}
                </strong>
              </p>
            )}

            <button
              onClick={() => removeSubject(index)}
              style={{
                marginTop: "15px",
                padding: "10px 15px",
                backgroundColor: "#222",
                color: "white",
                border: "1px solid #555",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              🗑 Remove Subject
            </button>
          </div>
        );
      })}

      <button
        onClick={addSubject}
        style={{
          padding: "12px 20px",
          backgroundColor: "#222",
          color: "white",
          border: "1px solid #555",
          borderRadius: "8px",
          cursor: "pointer",
        }}
      >
        + Add Subject
      </button>
    </main>
  );
}