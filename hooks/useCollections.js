import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

export default function useCollections() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // ── Koleksiyonları çek ─────────────────────────────────
  const {
    data: collections = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["collections", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("collections")
        .select("id, name, cover_url, photo_count, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  // ── Yeni koleksiyon oluştur ────────────────────────────
  const createMutation = useMutation({
    mutationFn: async (name) => {
      const { data, error } = await supabase
        .from("collections")
        .insert({ user_id: user.id, name: name.trim() })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["collections", user?.id]);
    },
  });

  // ── Koleksiyon sil ─────────────────────────────────────
  const deleteMutation = useMutation({
    mutationFn: async (collectionId) => {
      const { error } = await supabase
        .from("collections")
        .delete()
        .eq("id", collectionId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["collections", user?.id]);
    },
  });

  return {
    collections,
    isLoading,
    isError,
    refetch,
    createCollection: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    deleteCollection: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
