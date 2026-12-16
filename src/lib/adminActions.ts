/**
 * Administration actions. Authorization is enforced by the database:
 * promote_to_grandmaster raises "Only Grandmasters can promote members"
 * for unauthorized callers. The frontend passes the selected member's UUID
 * and surfaces the server's result; it never bypasses RLS or auth.
 */
import { supabase } from "./supabase";

export async function promoteMemberToGrandmaster(memberId: string): Promise<{ error: string | null }> {
  if (!supabase) return { error: "Supabase is not configured." };
  const { error } = await supabase.rpc("promote_to_grandmaster", {
    target_user_id: memberId,
  });
  if (error) return { error: error.message };
  return { error: null };
}
