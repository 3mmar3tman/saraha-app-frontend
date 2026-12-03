
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { Send, Search, UserRound, X } from "lucide-react";

import DashboardLayout from "../../components/layout/DashboardLayout";
import { sendMessage, searchUsers } from "./messages.api";
import type { SearchUser } from "./messages.api";

function SendMessagePage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [users, setUsers] = useState<SearchUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<SearchUser | null>(null);

  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);

  const [isDark, setIsDark] = useState(
    () => localStorage.getItem("theme") === "dark"
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }, [isDark]);

  // Search users with debounce
  useEffect(() => {
    const name = searchTerm.trim();
    let cancelled = false;

    if (name.length < 2) {
      setUsers([]);
      setSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setSearching(true);

        const response = await searchUsers(name);

        if (!cancelled) {
          setUsers(response.data);
        }
      } catch {
        if (!cancelled) {
          setUsers([]);
          toast.error("Failed to search users");
        }
      } finally {
        if (!cancelled) {
          setSearching(false);
        }
      }
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchTerm]);

  const handleSelectUser = (user: SearchUser) => {
    setSelectedUser(user);
    setSearchTerm("");
    setUsers([]);
  };

  const handleRemoveUser = () => {
    setSelectedUser(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedUser) {
      toast.error("Please select a recipient");
      return;
    }

    if (!content.trim()) {
      toast.error("Please enter your message");
      return;
    }

    try {
      setLoading(true);

      await sendMessage({
        receiverId: selectedUser._id,
        content: content.trim(),
      });

      toast.success("Message sent successfully!");
      setContent("");
      setSelectedUser(null);
    } catch {
      toast.error("Failed to send message");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout
      isDark={isDark}
      onToggleTheme={() => setIsDark((prev) => !prev)}
    >
      <div className="mx-auto w-full min-w-0 max-w-2xl space-y-5 sm:space-y-6">
        {/* Page Header */}
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
            Send a Message
          </h1>

          <p className="mt-1 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
            Send an anonymous message to another user.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="min-w-0 space-y-5 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800 sm:space-y-6 sm:p-6"
        >
          {/* Recipient Search */}
          <div className="min-w-0">
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
              Recipient
            </label>

            {selectedUser ? (
              <div className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-purple-300 bg-purple-50 p-3 dark:border-purple-700 dark:bg-purple-900/20">
                <div className="flex min-w-0 items-center gap-3">
                  {selectedUser.profilePicture ? (
                    <img
                      src={`${import.meta.env.VITE_API_URL}${selectedUser.profilePicture}`}
                      alt={selectedUser.name}
                      className="h-10 w-10 shrink-0 rounded-full object-cover sm:h-11 sm:w-11"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-100 text-purple-600 dark:bg-purple-800 dark:text-purple-200 sm:h-11 sm:w-11">
                      <UserRound size={22} />
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900 dark:text-white sm:text-base">
                      {selectedUser.name}
                    </p>
                    <p className="text-xs text-green-600 dark:text-green-400">
                      Selected recipient
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRemoveUser}
                  className="shrink-0 rounded-lg p-2 text-gray-500 transition hover:bg-purple-100 hover:text-red-500 dark:hover:bg-purple-800"
                  aria-label="Remove recipient"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <div className="relative min-w-0">
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search users by name..."
                    className="w-full min-w-0 rounded-lg border border-gray-300 bg-transparent py-3 pl-10 pr-3 text-sm text-gray-900 outline-none transition focus:border-purple-500 dark:border-gray-600 dark:text-white sm:pr-4"
                  />
                </div>

                {searchTerm.trim().length > 0 &&
                  searchTerm.trim().length < 2 && (
                    <p className="mt-2 text-xs text-gray-400">
                      Enter at least 2 characters.
                    </p>
                  )}

                {searching && (
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    Searching...
                  </p>
                )}

                {!searching &&
                  searchTerm.trim().length >= 2 &&
                  users.length === 0 && (
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                      No users found.
                    </p>
                  )}

                {users.length > 0 && (
                  <div className="mt-2 max-h-60 overflow-y-auto overscroll-contain rounded-lg border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800">
                    {users.map((user) => (
                      <button
                        key={user._id}
                        type="button"
                        onClick={() => handleSelectUser(user)}
                        className="flex w-full min-w-0 items-center gap-3 border-b border-gray-100 p-3 text-left transition last:border-b-0 hover:bg-purple-50 dark:border-gray-700 dark:hover:bg-gray-700"
                      >
                        {user.profilePicture ? (
                          <img
                            src={`${import.meta.env.VITE_API_URL}${user.profilePicture}`}
                            alt={user.name}
                            className="h-10 w-10 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-300">
                            <UserRound size={20} />
                          </div>
                        )}

                        <span className="min-w-0 truncate text-sm font-medium text-gray-900 dark:text-white">
                          {user.name}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Message */}
          <div className="min-w-0">
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
              Your Message
            </label>

            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Write your anonymous message..."
              rows={6}
              maxLength={2000}
              className="w-full min-w-0 resize-y rounded-lg border border-gray-300 bg-transparent px-3 py-3 text-sm leading-relaxed text-gray-900 outline-none transition focus:border-purple-500 dark:border-gray-600 dark:text-white sm:px-4"
            />

            <p className="mt-1 text-right text-xs text-gray-400">
              {content.length}/2000
            </p>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !selectedUser || !content.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-purple-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
          >
            <Send size={18} />
            {loading ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}

export default SendMessagePage;
