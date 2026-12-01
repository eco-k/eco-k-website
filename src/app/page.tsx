import { createClient } from "@/lib/supabase/server";
import HomeContent from "@/components/HomeContent";

export const revalidate = 60;

export default async function HomePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: settings } = await supabase
    .from("site_settings")
    .select("*")
    .single();

  const { data: newest } = await supabase
    .from("artworks")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: collections } = await supabase
    .from("collections")
    .select("*")
    .order("display_order", { ascending: true });

  return (
    <HomeContent
      settings={settings}
      newest={newest}
      collections={collections || []}
      isAdmin={!!user}
    />
  );
}
