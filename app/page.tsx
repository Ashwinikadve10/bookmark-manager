"use client";

import { useState, useEffect } from "react";
import { supabase } from "../app/lib/supabase";

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [bookmarks, setBookmarks] = useState<any[]>([]);

  // Get logged-in user
  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    };
    getUser();

    // Listen for auth changes (optional, handles logout)
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Fetch bookmarks for current user
  const fetchBookmarks = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("bookmarks")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setBookmarks(data || []);
  };

  useEffect(() => {
    fetchBookmarks();
  }, [user]);

  // Real-time subscription for bookmarks
 useEffect(() => {
  if (!user) return;

  // Subscribe to bookmarks for the current user
  const bookmarkChannel = supabase
    .channel(`bookmarks-user-${user.id}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "bookmarks", filter: `user_id=eq.${user.id}` },
      (payload) => {
        // payload has info about insert/update/delete
        fetchBookmarks(); // Re-fetch bookmarks on any change
      }
    )
    .subscribe();

  // Cleanup on unmount
  return () => {
    supabase.removeChannel(bookmarkChannel);
  };
}, [user]);


  // Add bookmark
  const addBookmark = async () => {
    if (!title || !url) return;
    await supabase.from("bookmarks").insert([
      {
        user_id: user.id,
        title,
        url,
      },
    ]);
    setTitle("");
    setUrl("");
    // No need to call fetchBookmarks here, subscription will update automatically
  };

  // Delete bookmark
  const deleteBookmark = async (id: string) => {
    await supabase.from("bookmarks").delete().eq("id", id);
    // No need to call fetchBookmarks here, subscription will update automatically
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      {!user ? (
        <button
          onClick={() =>
            supabase.auth.signInWithOAuth({ provider: "google" })
          }
          className="bg-blue-600 text-white px-6 py-3 rounded-lg cursor-pointer"
        >
          Login with Google
        </button>
      ) : (
        <div className="w-full max-w-md">
          <p className="mb-4 text-center">Logged in as: {user.email}</p>

          <div className="flex flex-col mb-4">
            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="border p-2 mb-2 rounded"
            />
            <input
              type="text"
              placeholder="URL"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="border p-2 mb-2 rounded"
            />
            <button
              onClick={addBookmark}
              className="bg-green-600 text-white p-2 rounded cursor-pointer"
            >
              Add Bookmark
            </button>
          </div>

          <h2 className="text-lg font-bold mb-2">My Bookmarks</h2>
          <ul>
            {bookmarks.map((b) => (
              <li key={b.id} className="flex justify-between mb-2 border p-2 rounded">
                <a href={b.url} target="_blank" className="text-blue-500">
                  {b.title}
                </a>
                <button
                  onClick={() => deleteBookmark(b.id)}
                  className="bg-red-500 text-white px-2 rounded cursor-pointer"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
