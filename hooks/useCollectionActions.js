import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

export default function useCollectionActions() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // ── Fotoğrafı koleksiyona ekle ─────────────────────────
  const addMutation = useMutation({
    mutationFn: async ({ collectionId, photo }) => {
      const { error } = await supabase.from("collection_photos").upsert(
        {
          collection_id: collectionId,
          photo_id: photo.id,
          photo_url: photo.url,
          photo_thumb: photo.thumbUrl,
          photographer_name: photo.photographer?.name ?? null,
          photographer_username: photo.photographer?.username ?? null,
          photographer_avatar: photo.photographer?.avatarUrl ?? null,
          likes: photo.likes ?? 0,
          description: photo.description ?? null,
        },
        { onConflict: "collection_id,photo_id" },
      );

      if (error) throw error;

      // Kapak fotoğrafı yoksa ilk eklenen görseli kapak yap
      const { data: col } = await supabase
        .from("collections")
        .select("cover_url")
        .eq("id", collectionId)
        .single();

      if (!col?.cover_url) {
        await supabase
          .from("collections")
          .update({ cover_url: photo.thumbUrl })
          .eq("id", collectionId);
      }
    },
    onSuccess: (_, { collectionId }) => {
      queryClient.invalidateQueries(["collection-photos", collectionId]);
      queryClient.invalidateQueries(["collections", user?.id]);
    },
  });

  // ── Fotoğrafı koleksiyondan çıkar ─────────────────────
  const removeMutation = useMutation({
    mutationFn: async ({ collectionId, photoId }) => {
      // 1. Silinmeden önce koleksiyonun ilk eklenen fotoğrafını bul
      const { data: firstPhoto } = await supabase
        .from("collection_photos")
        .select("photo_id, photo_thumb")
        .eq("collection_id", collectionId)
        .order("added_at", { ascending: true })
        .limit(1)
        .single();

      // 2. Fotoğrafı sil
      const { error } = await supabase
        .from("collection_photos")
        .delete()
        .eq("collection_id", collectionId)
        .eq("photo_id", photoId);

      if (error) throw error;

      // 3. Silinen fotoğraf kapak fotoğrafıysa güncelle
      if (firstPhoto?.photo_id === photoId) {
        // Kalan fotoğraflardan en eski ekleneni bul
        const { data: nextPhoto } = await supabase
          .from("collection_photos")
          .select("photo_thumb")
          .eq("collection_id", collectionId)
          .order("added_at", { ascending: true })
          .limit(1)
          .single();

        await supabase
          .from("collections")
          .update({ cover_url: nextPhoto?.photo_thumb ?? null })
          .eq("id", collectionId);
      }
    },
    onSuccess: (_, { collectionId }) => {
      queryClient.invalidateQueries(["collection-photos", collectionId]);
      queryClient.invalidateQueries(["collections", user?.id]);
    },
  });

  return {
    addToCollection: addMutation.mutateAsync,
    removeFromCollection: removeMutation.mutateAsync,
    isAdding: addMutation.isPending,
    isRemoving: removeMutation.isPending,
  };
}
