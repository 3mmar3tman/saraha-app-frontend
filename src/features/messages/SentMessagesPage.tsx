
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { Send, ChevronLeft, ChevronRight, UserRound } from "lucide-react";

import DashboardLayout from "../../components/layout/DashboardLayout";
import { getSentMessages } from "./messages.api";
import type { SentMessage, MessagePagination } from "./messages.api";

function SentMessagesPage() {
  const [messages, setMessages] = useState<SentMessage[]>([]);
  const [pagination, setPagination] = useState<MessagePagination | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [isDark, setIsDark] = useState(
    () => localStorage.getItem("theme") === "dark"
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }, [isDark]);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setLoading(true);

        const response = await getSentMessages(page, 10);

        setMessages(response.data);
        setPagination(response.pagination);
      } catch {
        toast.error("Failed to load sent messages");
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [page]);

  return (
    <DashboardLayout
      isDark={isDark}
      onToggleTheme={() => setIsDark((prev) => !prev)}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Sent Messages
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Messages you have sent to other users.
          </p>
        </div>

        {loading ? (
          <div className="py-16 text-center text-gray-500 dark:text-gray-400">
            Loading sent messages...
          </div>
        ) : messages.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center dark:border-gray-700 dark:bg-gray-800">
            <Send className="mx-auto mb-4 h-12 w-12 text-gray-400" />

            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              No sent messages yet
            </h2>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Messages you send will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message._id}
                className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {message.receiver.profilePicture ? (
                      <img
                        src={message.receiver.profilePicture}
                        alt={message.receiver.name}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
                        <UserRound className="h-5 w-5 text-gray-500 dark:text-gray-300" />
                      </div>
                    )}

                    <div>
                      <p className="text-sm font-semibold text-gray-800 dark:text-white">
                        {message.receiver.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        Recipient
                      </p>
                    </div>
                  </div>

                  {message.isRead ? (
                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-900/40 dark:text-green-300">
                      Read
                    </span>
                  ) : (
                    <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300">
                      Unread
                    </span>
                  )}
                </div>

                <p className="whitespace-pre-wrap break-words text-gray-800 dark:text-gray-100">
                  {message.content}
                </p>

                <p className="mt-4 text-xs text-gray-400">
                  {new Date(message.createdAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}

        {!loading && pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between">
            <button
              onClick={() => setPage((current) => current - 1)}
              disabled={!pagination.hasPreviousPage}
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-200"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span className="text-sm text-gray-500 dark:text-gray-400">
              Page {pagination.currentPage} of {pagination.totalPages}
            </span>

            <button
              onClick={() => setPage((current) => current + 1)}
              disabled={!pagination.hasNextPage}
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-200"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default SentMessagesPage;
