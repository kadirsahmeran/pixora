import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

export default function useDownloads() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // ── İndirilen fotoğrafları çek ─────────────────────────
  const {
    data: downloads = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["downloads", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("downloads")
        .select(
          "id, photo_id, photo_url, photo_thumb, photographer_name, photographer_username, photographer_avatar, likes, description, downloaded_at",
        )
        .eq("user_id", user.id)
        .order("downloaded_at", { ascending: false });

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

  // ── İndirme kaydı ekle ─────────────────────────────────
  const saveMutation = useMutation({
    mutationFn: async (photo) => {
      const { error } = await supabase.from("downloads").upsert(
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
    onSuccess: () => queryClient.invalidateQueries(["downloads", user?.id]),
  });

  // ── İndirme kaydını sil ────────────────────────────────
  const removeMutation = useMutation({
    mutationFn: async (photoId) => {
      const { error } = await supabase
        .from("downloads")
        .delete()
        .eq("user_id", user.id)
        .eq("photo_id", photoId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries(["downloads", user?.id]),
  });

  // ── İndirilmiş mi? ─────────────────────────────────────
  const isDownloaded = (photoId) => downloads.some((d) => d.id === photoId);

  return {
    downloads,
    isLoading,
    isError,
    refetch,
    saveDownload: saveMutation.mutateAsync,
    removeDownload: removeMutation.mutateAsync,
    isSaving: saveMutation.isPending,
    isRemoving: removeMutation.isPending,
    isDownloaded,
  };
}
