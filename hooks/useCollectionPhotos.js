import { useQuery } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";

export default function useCollectionPhotos(collectionId) {
  const {
    data: photos = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["collection-photos", collectionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("collection_photos")
        .select(
          "id, photo_id, photo_url, photo_thumb, photographer_name, photographer_username, photographer_avatar, likes, description, added_at",
        )
        .eq("collection_id", collectionId)
        .order("added_at", { ascending: false });

      if (error) throw error;

      // PhotoCard ile uyumlu formata normalize et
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
    enabled: !!collectionId,
  });

  return { photos, isLoading, isError, refetch };
}
