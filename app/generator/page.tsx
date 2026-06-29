import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin";
import GeneratorClient from "@/components/GeneratorClient";

export const dynamic = "force-dynamic";

export default async function GeneratorPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Admin status is resolved server-side so ADMIN_EMAILS never reaches the client.
  return <GeneratorClient isAdmin={isAdminEmail(user?.email)} />;
}
