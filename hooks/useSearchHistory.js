import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

const MAX_HISTORY = 10;

export default function useSearchHistory() {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  // Geçmişi çek
  const fetchHistory = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("search_history")
        .select("id, query, searched_at")
        .eq("user_id", user.id)
        .order("searched_at", { ascending: false })
        .limit(MAX_HISTORY);

      if (!error && data) setHistory(data);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // Arama ekle veya güncelle (upsert)
  const addToHistory = useCallback(
    async (query) => {
      if (!user || !query?.trim()) return;
      const trimmed = query.trim().toLowerCase();

      // Optimistik güncelleme
      setHistory((prev) => {
        const filtered = prev.filter((h) => h.query !== trimmed);
        return [
          { id: Date.now(), query: trimmed, searched_at: new Date() },
          ...filtered,
        ].slice(0, MAX_HISTORY);
      });

      await supabase
        .from("search_history")
        .upsert(
          {
            user_id: user.id,
            query: trimmed,
            searched_at: new Date().toISOString(),
          },
          { onConflict: "user_id,query" },
        );
    },
    [user],
  );

  // Tek arama sil
  const removeFromHistory = useCallback(async (id) => {
    setHistory((prev) => prev.filter((h) => h.id !== id));
    await supabase.from("search_history").delete().eq("id", id);
  }, []);

  // Tümünü temizle
  const clearHistory = useCallback(async () => {
    if (!user) return;
    setHistory([]);
    await supabase.from("search_history").delete().eq("user_id", user.id);
  }, [user]);

  return {
    history,
    loading,
    addToHistory,
    removeFromHistory,
    clearHistory,
  };
}
