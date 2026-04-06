import { useInfiniteQuery } from "@tanstack/react-query";
import { searchPhotos } from "../services/unsplash";

const PER_PAGE = 20;

/**
 * useSearchPhotos
 *
 * @param {string} query - arama terimi, boşsa query çalışmaz
 */
export default function useSearchPhotos(query) {
  const trimmed = query?.trim() ?? "";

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
    queryKey: ["search", trimmed],
    queryFn: ({ pageParam = 1 }) =>
      searchPhotos({ query: trimmed, page: pageParam, perPage: PER_PAGE }),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.photos.length === PER_PAGE ? allPages.length + 1 : undefined,
    enabled: trimmed.length > 0,
    staleTime: 1000 * 60 * 5,
  });

  const photos =
    data?.pages.flatMap((p, pageIndex) =>
      p.photos.map((photo, i) => ({
        ...photo,
        _key: `${pageIndex}-${i}-${photo.id}`,
      })),
    ) ?? [];
  const total = data?.pages[0]?.total ?? 0;

  return {
    photos,
    total,
    isLoading,
    isError,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  };
}
