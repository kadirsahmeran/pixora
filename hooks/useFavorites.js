import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

export default function useFavorites() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // ── Favorileri çek ─────────────────────────────────────
  const {
    data: favorites = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["favorites", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("favorites")
        .select(
          "id, photo_id, photo_url, photo_thumb, photographer_name, photographer_username, photographer_avatar, likes, description, created_at",
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      return data.map((item) => ({
        id: item.photo_id,
        _key: item.id,
        url: item.photo_url,
        thumbUrl: item.photo_thumb,
        width: 4,
        height: 3,
        likes: item.likes ?? 0,
        description: item.description ?? null,
        photographer: {
          name: item.photographer_name ?? "",
          username: item.photographer_username ?? "",
          avatarUrl: item.photographer_avatar ?? null,
        },
      }));
    },
    enabled: !!user,
  });

  // ── Favoriye ekle ──────────────────────────────────────
  const addMutation = useMutation({
    mutationFn: async (photo) => {
      const { error } = await supabase.from("favorites").upsert(
        {
          user_id: user.id,
          photo_id: photo.id,
          photo_url: photo.url,
          photo_thumb: photo.thumbUrl,
          photographer_name: photo.photographer?.name ?? null,
          photographer_username: photo.photographer?.username ?? null,
          photographer_avatar: photo.photographer?.avatarUrl ?? null,
          likes: photo.likes ?? 0,
          description: photo.description ?? null,
        },
        { onConflict: "user_id,photo_id" },
      );
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries(["favorites", user?.id]),
  });

  // ── Favoriden çıkar ────────────────────────────────────
  const removeMutation = useMutation({
    mutationFn: async (photoId) => {
      const { error } = await supabase
        .from("favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("photo_id", photoId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries(["favorites", user?.id]),
  });

  // ── Favori mi? ─────────────────────────────────────────
  const isFavorite = (photoId) => favorites.some((f) => f.id === photoId);

  return {
    favorites,
    isLoading,
    isError,
    refetch,
    addFavorite: addMutation.mutateAsync,
    removeFavorite: removeMutation.mutateAsync,
    isAdding: addMutation.isPending,
    isRemoving: removeMutation.isPending,
    isFavorite,
  };
}
