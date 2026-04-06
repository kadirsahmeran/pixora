import { useQuery } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

export default function useProfileStats() {
  const { user } = useAuth();

  const {
    data: stats = { favorites: 0, collections: 0, downloads: 0 },
    isLoading,
  } = useQuery({
    queryKey: ["profile-stats", user?.id],
    queryFn: async () => {
      const [favRes, colRes, dlRes] = await Promise.all([
        supabase
          .from("favorites")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id),
        supabase
          .from("collections")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id),
        supabase
          .from("downloads")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id),
      ]);
      return {
        favorites: favRes.count ?? 0,
        collections: colRes.count ?? 0,
        downloads: dlRes.count ?? 0,
      };
    },
    enabled: !!user,
  });

  return { stats, isLoading };
}
