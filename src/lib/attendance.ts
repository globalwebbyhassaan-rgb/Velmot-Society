/**
 * Attendance & membership data access.
 * Uses ONLY the existing tables: profiles, meetings, attendance.
 * Permissions are enforced by Supabase RLS (role: member|leadership|grandmaster);
 * the UI mirrors those rules for convenience but is never the security boundary.
 */
import { supabase } from "./supabase";

export type AttendanceStatus = "present" | "absent" | "apologies";
export type SocietyRank = "aspirant" | "squire" | "knight" | "grandmaster";
export type Role = "member" | "leadership" | "grandmaster";

export interface MemberRow { id: string; full_name: string; role: Role; rank: SocietyRank }
export interface MeetingRow { id: number; title: string; kind: string; starts_at: string | null; venue: string | null; created_at: string }
export interface AttendanceRow { meeting_id: number; member_id: string; status: AttendanceStatus; marked_by: string | null }

export const RANK_LABEL: Record<SocietyRank, string> = {
  aspirant: "Aspirant", squire: "Squire", knight: "Knight", grandmaster: "Grandmaster",
};

export interface AttendanceSummary { present: number; absent: number; apologies: number; total: number; rate: number }
export function summarise(rows: Pick<AttendanceRow, "status">[]): AttendanceSummary {
  const present = rows.filter((r) => r.status === "present").length;
  const absent = rows.filter((r) => r.status === "absent").length;
  const apologies = rows.filter((r) => r.status === "apologies").length;
  const total = rows.length;
  const rate = total ? Math.round((present / total) * 100) : 0;
  return { present, absent, apologies, total, rate };
}

export async function fetchMeetings(): Promise<MeetingRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from("meetings").select("id,title,kind,starts_at,venue,created_at").order("starts_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data as MeetingRow[] | null) ?? [];
}

export async function createMeeting(input: { title: string; kind: string; starts_at: string | null; venue: string | null }): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase.from("meetings").insert(input);
  if (error) throw new Error(error.message);
}

export async function updateMeeting(id: number, input: { title: string; kind: string; starts_at: string | null; venue: string | null }): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase.from("meetings").update(input).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteMeeting(id: number): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase.from("meetings").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function fetchMembers(): Promise<MemberRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from("profiles").select("id,full_name,role,rank").order("full_name", { ascending: true });
  if (error) throw new Error(error.message);
  return (data as MemberRow[] | null) ?? [];
}

export async function fetchAttendanceForMeeting(meetingId: number): Promise<AttendanceRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("attendance")
    .select("meeting_id,member_id,status,marked_by")
    .eq("meeting_id", meetingId);
  if (error) throw new Error(error.message);
  return (data as AttendanceRow[] | null) ?? [];
}

export async function fetchAllAttendance(): Promise<AttendanceRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from("attendance").select("meeting_id,member_id,status,marked_by");
  if (error) throw new Error(error.message);
  return (data as AttendanceRow[] | null) ?? [];
}

export async function fetchOwnAttendance(memberId: string): Promise<AttendanceRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("attendance")
    .select("meeting_id,member_id,status,marked_by")
    .eq("member_id", memberId);
  if (error) throw new Error(error.message);
  return (data as AttendanceRow[] | null) ?? [];
}

/**
 * Saves attendance without creating duplicates. The composite primary key
 * (meeting_id, member_id) is the conflict target, so a second save updates
 * the existing row instead of inserting a duplicate.
 */
export async function saveAttendance(
  meetingId: number,
  marks: Record<string, AttendanceStatus>,
  markedBy: string
): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const rows = Object.entries(marks).map(([member_id, status]) => ({
    meeting_id: meetingId,
    member_id,
    status,
    marked_by: markedBy,
  }));
  if (rows.length === 0) return;
  const { error } = await supabase
    .from("attendance")
    .upsert(rows, { onConflict: "meeting_id,member_id", ignoreDuplicates: false });
  if (error) throw new Error(error.message);
}

export async function deleteAttendance(meetingId: number, memberId: string): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase
    .from("attendance")
    .delete()
    .eq("meeting_id", meetingId)
    .eq("member_id", memberId);
  if (error) throw new Error(error.message);
}

/**
 * Runtime verification of the actual columns used by this module.
 * Runs as the signed-in user (RLS applies), so it confirms both that the
 * tables/columns exist and that the current role can read them.
 */
export async function verifyAttendanceSchema(): Promise<{ ok: boolean; issues: string[] }> {
  if (!supabase) return { ok: false, issues: ["Supabase is not configured."] };
  const checks: { table: string; columns: string }[] = [
    { table: "profiles", columns: "id,full_name,role,rank" },
    { table: "meetings", columns: "id,title,kind,starts_at,venue,created_at" },
    { table: "attendance", columns: "meeting_id,member_id,status,marked_by" },
  ];
  const issues: string[] = [];
  for (const c of checks) {
    const { error } = await supabase.from(c.table).select(c.columns).limit(1);
    if (error) issues.push(`${c.table}: ${error.message}`);
  }
  return { ok: issues.length === 0, issues };
}
