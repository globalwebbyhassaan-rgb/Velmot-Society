/**
 * LIVE integration tests — run explicitly against the real Supabase project.
 *
 *   VITEST_MEMBER_EMAIL=... VITEST_MEMBER_PASSWORD=... \
 *   [VITEST_OFFICER_EMAIL=... VITEST_OFFICER_PASSWORD=...] \
 *   npx vitest run tests/daily-attendance.live.test.ts
 *
 * These tests intentionally do NOT run in the normal unit-test suite and
 * create no records unless a signed-in user checks in.
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { supabase } from "../src/lib/supabase";
import {
  checkInToday, fetchDailyRegister, fetchOwnDailyHistory, fetchTodayCheckIn,
  isDailyBackendReady, todayLocal,
} from "../src/lib/dailyAttendance";
import { fetchMembers } from "../src/lib/attendance";

const memberEmail = process.env.VITEST_MEMBER_EMAIL;
const memberPassword = process.env.VITEST_MEMBER_PASSWORD;
const officerEmail = process.env.VITEST_OFFICER_EMAIL;
const officerPassword = process.env.VITEST_OFFICER_PASSWORD;

if (!supabase) throw new Error("Supabase client not configured — check .env");

describe("daily attendance — authenticated member", () => {
  beforeAll(async () => {
    if (!memberEmail || !memberPassword) throw new Error("Set VITEST_MEMBER_EMAIL and VITEST_MEMBER_PASSWORD");
    const { error } = await supabase!.auth.signInWithPassword({ email: memberEmail, password: memberPassword });
    if (error) throw new Error(`Member sign-in failed: ${error.message}`);
  });
  afterAll(async () => { await supabase!.auth.signOut(); });

  it("backend is reachable", async () => {
    await expect(isDailyBackendReady()).resolves.toBe(true);
  });

  it("reads exact daily_attendance columns", async () => {
    const { error } = await supabase!.from("daily_attendance").select("member_id,attendance_date,status,checked_in_at").limit(1);
    expect(error).toBeNull();
  });

  it("marks present (or returns today's existing record) and records a timestamp", async () => {
    const { data: { user } } = await supabase!.auth.getUser();
    expect(user).toBeTruthy();
    const record = await checkInToday(user!.id);
    expect(record.member_id).toBe(user!.id);
    expect(record.status).toBe("present");
    expect(record.attendance_date).toBe(todayLocal());
    expect(new Date(record.checked_in_at).toString()).not.toBe("Invalid Date");
  });

  it("does not create duplicate rows on repeated check-in", async () => {
    const { data: { user } } = await supabase!.auth.getUser();
    const first = await checkInToday(user!.id);
    const second = await checkInToday(user!.id);
    expect(second.attendance_date).toBe(first.attendance_date);
    const rows = await fetchOwnDailyHistory(user!.id, 20);
    expect(rows.filter((r) => r.attendance_date === todayLocal()).length).toBe(1);
  });

  it("loads personal history", async () => {
    const { data: { user } } = await supabase!.auth.getUser();
    const rows = await fetchOwnDailyHistory(user!.id, 120);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows[0].member_id).toBe(user!.id);
    expect(rows[0].status).toBe("present");
  });

  it("blocks marking another member present", async () => {
    const other = crypto.randomUUID();
    const { error } = await supabase!.from("daily_attendance").insert({ member_id: other, status: "present" });
    expect(error).toBeTruthy();
  });

  it("today status is readable", async () => {
    const { data: { user } } = await supabase!.auth.getUser();
    const today = await fetchTodayCheckIn(user!.id);
    expect(today).toBeTruthy();
    expect(today!.attendance_date).toBe(todayLocal());
  });

  it("a direct duplicate insert is rejected by the database unique constraint", async () => {
    const { data: { user } } = await supabase!.auth.getUser();
    const { error } = await supabase!
      .from("daily_attendance")
      .insert({ member_id: user!.id, status: "present" });
    expect(error).toBeTruthy();
    expect(String(error!.message)).toMatch(/duplicate|unique/i);
  });

  it("a member cannot read the whole register or other profiles", async () => {
    const { data: { user } } = await supabase!.auth.getUser();
    const rows = await fetchDailyRegister(todayLocal());
    expect(rows.every((r) => r.member_id === user!.id)).toBe(true);
    const members = await fetchMembers();
    expect(members.every((m) => m.id === user!.id)).toBe(true);
  });
});

describe("daily attendance — officer register", () => {
  it("loads register and joins member names/ranks", async () => {
    if (!officerEmail || !officerPassword) {
      console.warn("Officer credentials not supplied — officer flow not exercised.");
      return;
    }
    await supabase!.auth.signOut();
    const { error } = await supabase!.auth.signInWithPassword({ email: officerEmail, password: officerPassword });
    if (error) throw new Error(`Officer sign-in failed: ${error.message}`);
    const [members, records] = await Promise.all([fetchMembers(), fetchDailyRegister(todayLocal())]);
    expect(members.length).toBeGreaterThan(0);
    const map = new Map(members.map((m) => [m.id, m]));
    for (const r of records) expect(map.has(r.member_id)).toBe(true);
    const unique = new Set(records.map((r) => `${r.member_id}-${r.attendance_date}`));
    expect(unique.size).toBe(records.length);
    await supabase!.auth.signOut();
  });
});
