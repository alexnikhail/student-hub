"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Subject = {
  id: string;
  name: string;
  attended: number;
  conducted: number;
  target: number;
};

export default function SubjectAttendancePage() {
  const saveTimeout = useRef<NodeJS.Timeout | null>(null);  
  const router = useRouter();
const inputStyle = {
  width: "100%",
  padding: "12px",
  marginTop: "8px",
  marginBottom: "15px",
  backgroundColor: "#222",
  color: "white",
  border: "1px solid #555",
  borderRadius: "8px",
};
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState("");

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.push("/login");
      return;
    }

    await loadSubjects();
    setLoading(false);
  };

  const loadSubjects = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data, error } = await supabase
      .from("subjects")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at");

    if (error) {
      console.error(error);
      return;
    }

    setSubjects(
      data.map((subject) => ({
        id: subject.id,
        name: subject.name,
        attended: subject.attended_classes,
        conducted: subject.total_classes,
        target: subject.target_percentage,
      }))
    );
  };

  const addSubject = async () => {
    const {
  data: { user },
} = await supabase.auth.getUser();
console.log("Current User:", user);

    if (!user) return;

    const { data, error } = await supabase
      .from("subjects")
      .insert({
        user_id: user.id,
        name: "",
        attended_classes: 0,
        total_classes: 0,
        target_percentage: 75,
      })
      .select()
      .single();

    if (error) {
      console.error(error);
      return;
    }

    setSubjects((prev) => [
      ...prev,
      {
        id: data.id,
        name: data.name,
        attended: data.attended_classes,
        conducted: data.total_classes,
        target: data.target_percentage,
      },
    ]);
  };

  const updateSubject = (
  index: number,
  field: keyof Omit<Subject, "id">,
  value: string | number
) => {
  const updated = [...subjects];

  updated[index] = {
    ...updated[index],
    [field]: value,
  };

  setSubjects(updated);

  setSaveStatus("Saving...");

  if (saveTimeout.current) {
    clearTimeout(saveTimeout.current);
  }

  saveTimeout.current = setTimeout(async () => {
    const subject = updated[index];

    const { error } = await supabase
      .from("subjects")
      .update({
        name: subject.name,
        attended_classes: subject.attended,
        total_classes: subject.conducted,
        target_percentage: subject.target,
      })
      .eq("id", subject.id);

    if (error) {
      console.error(error);
      setSaveStatus("Save Failed");
      return;
    }

    setSaveStatus("✓ Saved");
  }, 1000);
};

  const removeSubject = async (index: number) => {
    const subject = subjects[index];

    const { error } = await supabase
      .from("subjects")
      .delete()
      .eq("id", subject.id);

    if (error) {
      console.error(error);
      return;
    }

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
      ((attended + needed) / (conducted + needed)) * 100 <
        target &&
      needed < 1000
    ) {
      needed++;
    }

    return needed;
  };

  if (loading) {
    return (
      <main style={{ padding: "40px" }}>
        <h2>Loading...</h2>
      </main>
    );
  }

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
      <p
  style={{
    color:
      saveStatus === "Save Failed"
        ? "#f87171"
        : "#4ade80",
    fontSize: "14px",
    marginBottom: "20px",
  }}
>
  {saveStatus}
</p>

      <div
        style={{
          border: "1px solid #333",
          borderRadius: "16px",
          padding: "24px",
          marginBottom: "24px",
          backgroundColor: "#111",
          boxShadow: "0 0 10px rgba(255,255,255,0.05)",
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
            key={subject.id}
            style={{
              border: "1px solid #444",
              borderRadius: "12px",
              padding: "20px",
              marginBottom: "20px",
              backgroundColor: "#111",
            }}
          >

          <h2
            style={{
              color: "#60a5fa",
              marginBottom: "20px",
            }}
          >
            {subject.name || `Subject ${index + 1}`}
          </h2>
            <label>Subject Name</label>

            <input
              style={inputStyle}
              type="text"
              value={subject.name}
              placeholder="Enter Subject Name"
              onChange={(e) =>
                updateSubject(
                  index,
                  "name",
                  e.target.value
                )
              }
            />

            <label>Classes Attended</label>

            <input
              style={inputStyle}
              type="number"
              placeholder="e.g. 32"
              value={subject.attended||""}
              onChange={(e) =>
                updateSubject(
                  index,
                  "attended",
                  Number(e.target.value)
                )
              }
            />

            <label>Total Classes Conducted</label>

            <input
              style={inputStyle}
              type="number"
              placeholder="e.g. 40"
              value={subject.conducted|| ""}
              onChange={(e) =>
                updateSubject(
                  index,
                  "conducted",
                  Number(e.target.value)
                )
              }
            />

            <div
  style={{
    marginTop: "15px",
    marginBottom: "20px",
  }}
>
  <label
    style={{
      display: "block",
      marginBottom: "8px",
      color: "#ccc",
    }}
  >
    Target Attendance
  </label>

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
      width: "180px",
      padding: "10px",
      backgroundColor: "#222",
      color: "white",
      border: "1px solid #555",
      borderRadius: "8px",
      cursor: "pointer",
      marginBottom: "15px",
    }}
  >
    <option value={75}>75%</option>
    <option value={80}>80%</option>
    <option value={85}>85%</option>
    <option value={90}>90%</option>
    <option value={95}>95%</option>
  </select>

  <h3
    style={{
      margin: 0,
      color: "#fff",
    }}
  >
    Attendance: {attendance.toFixed(2)}%
  </h3>
</div>

            
            <div
              style={{
                marginTop: "20px",
                padding: "15px",
                borderRadius: "10px",
                backgroundColor: "#1a1a1a",
                border: isAboveTarget
                  ? "1px solid #166534"
                  : "1px solid #991b1b",
              }}
            >
              <h3
                style={{
                  marginBottom: "10px",
                  color: isAboveTarget
                    ? "#4ade80"
                    : "#f87171",
                }}
              >
                Attendance: {attendance.toFixed(2)}%
              </h3>

              <p
                style={{
                  color: isAboveTarget
                    ? "#4ade80"
                    : "#f87171",
                  marginBottom: "8px",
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
            </div>

<button
  onClick={() => removeSubject(index)}
  style={{
    marginTop: "15px",
    padding: "8px 12px",
    backgroundColor: "transparent",
    color: "#f87171",
    border: "1px solid #7f1d1d",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
  }}
>
  Remove Subject
</button>


        
          </div>
        );
      })}

      
<button
  onClick={addSubject}
  style={{
    padding: "10px 16px",
    backgroundColor: "#1e293b",
    color: "white",
    border: "1px solid #334155",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
  }}
>
  + Add Subject
</button>
    </main>
  );
}
