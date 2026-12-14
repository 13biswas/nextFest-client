import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import {
  addBookmark,
  getMyBookmarks,
  removeBookmark,
} from "@/services/bookmarkService";

export function useBookmarks() {
  const queryClient = useQueryClient();
  const { user, token, isAuthenticated } = useAuth();

  const bookmarksQuery = useQuery({
    queryKey: ["bookmarks", user?._id],
    queryFn: () => getMyBookmarks(token),
    enabled: Boolean(isAuthenticated && token && user?._id),
    refetchOnMount: "always",
  });

  const bookmarkMutation = useMutation({
    mutationFn: ({ eventId, isBookmarked }) =>
      isBookmarked
        ? removeBookmark(token, eventId)
        : addBookmark(token, eventId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["bookmarks", user?._id],
      });
    },
  });

  return { bookmarksQuery, bookmarkMutation };
}
