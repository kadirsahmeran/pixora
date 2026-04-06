import { useQuery } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

/**
 * usePhotoCollections
 * Verilen fotoğrafın kullanıcının hangi koleksiyonlarında olduğunu döner.
 */
export default function usePhotoCollections(photoId) {
  const { user } = useAuth();

  const { data: collectionIds = new Set() } = useQuery({
    queryKey: ["photo-collections", user?.id, photoId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("collection_photos")
        .select("collection_id, collections!inner(user_id)")
        .eq("photo_id", photoId)
        .eq("collections.user_id", user.id);

      if (error) throw error;
      return new Set(data.map((row) => row.collection_id));
    },
    enabled: !!user && !!photoId,
  });

  return { collectionIds };
}
