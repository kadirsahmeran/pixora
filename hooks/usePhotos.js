import { useInfiniteQuery } from "@tanstack/react-query";
import {
  fetchEditorialPhotos,
  fetchPhotosByCategory,
} from "../services/unsplash";

const PER_PAGE = 20;

/**
 * usePhotos
 *
 * Ana sayfa için infinite scroll fotoğraf hook'u.
 * "all" kategorisinde editör seçimi, diğerlerinde kategori araması yapar.
 *
 * @param {string} category - "all" veya Unsplash query string (nature, travel vs.)
 */
export default function usePhotos(category = "all") {
  const isAll = category === "all";

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    isLoading,
    isError,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["photos", category],
    queryFn: ({ pageParam = 1 }) =>
      isAll
        ? fetchEditorialPhotos({ page: pageParam, perPage: PER_PAGE })
        : fetchPhotosByCategory({
            query: category,
            page: pageParam,
            perPage: PER_PAGE,
          }),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === PER_PAGE ? allPages.length + 1 : undefined,
    staleTime: 1000 * 60 * 5, // 5 dakika cache
  });

  // Tüm sayfaları düz diziye çevir
  const photos =
    data?.pages.flatMap((page, pageIndex) =>
      page.map((photo, i) => ({
        ...photo,
        _key: `${pageIndex}-${i}-${photo.id}`,
      })),
    ) ?? [];

  // Masonry için fotoğrafları iki kolona böl
  // Her fotoğraf aspect ratio'suna göre daha kısa kolona eklenir
  return {
    photos,
    isLoading,
    isError,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  };
}
