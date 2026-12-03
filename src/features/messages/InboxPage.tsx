
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { MessageCircle, ChevronLeft, ChevronRight } from "lucide-react";

import DashboardLayout from "../../components/layout/DashboardLayout";
import { getMyMessages, markMessageAsRead } from "./messages.api";
import type { Message, MessagePagination } from "./messages.api";

function InboxPage() {
  const [messages, setMessages] = useState<Message[]>([]);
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

        const response = await getMyMessages(page, 10);

        setMessages(response.data);
        setPagination(response.pagination);
      } catch {
        toast.error("Failed to load messages");
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [page]);

  const handleMarkAsRead = async (messageId: string) => {
    try {
      await markMessageAsRead(messageId);

      setMessages((currentMessages) =>
        currentMessages.map((message) =>
          message._id === messageId
            ? { ...message, isRead: true }
            : message
        )
      );

      window.dispatchEvent(new Event("unread-count-updated"));

      toast.success("Message marked as read");
    } catch {
      toast.error("Failed to mark message as read");
    }
  };

  return (
    <DashboardLayout
      isDark={isDark}
      onToggleTheme={() => setIsDark((prev) => !prev)}
    >
      <div className="mx-auto w-full min-w-0 max-w-4xl space-y-5 sm:space-y-6">
        {/* Page Header */}
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
            Inbox
          </h1>

          <p className="mt-1 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
            Messages people have sent you anonymously.
          </p>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="py-12 text-center text-sm text-gray-500 dark:text-gray-400 sm:py-16">
            Loading messages...
          </div>
        ) : messages.length === 0 ? (
          /* Empty State */
          <div className="rounded-2xl border border-gray-200 bg-white px-4 py-12 text-center dark:border-gray-700 dark:bg-gray-800 sm:px-6 sm:py-16">
            <MessageCircle className="mx-auto mb-4 h-10 w-10 text-gray-400 sm:h-12 sm:w-12" />

            <h2 className="text-base font-semibold text-gray-900 dark:text-white sm:text-lg">
              No messages yet
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-gray-500 dark:text-gray-400">
              When someone sends you a message, it will appear here.
            </p>
          </div>
        ) : (
          /* Messages List */
          <div className="min-w-0 space-y-3 sm:space-y-4">
            {messages.map((message) => (
              <div
                key={message._id}
                className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800 sm:p-5"
              >
                {/* Message Header */}
                <div className="mb-3 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                    Anonymous message
                  </span>

                  {!message.isRead ? (
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                        New
                      </span>

                      <button
                        onClick={() => handleMarkAsRead(message._id)}
                        className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-blue-700 sm:py-1.5"
                      >
                        Mark as Read
                      </button>
                    </div>
                  ) : (
                    <span className="w-fit rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                      Read
                    </span>
                  )}
                </div>

                {/* Message Content */}
                <p className="min-w-0 whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-800 dark:text-gray-100 sm:text-base">
                  {message.content}
                </p>

                {/* Message Date */}
                <p className="mt-4 break-words text-xs text-gray-400">
                  {new Date(message.createdAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && pagination && pagination.totalPages > 1 && (
          <div className="flex flex-col items-center gap-4 border-t border-gray-200 pt-4 dark:border-gray-700 sm:flex-row sm:justify-between sm:gap-3">
            <button
              onClick={() => setPage((current) => current - 1)}
              disabled={!pagination.hasPreviousPage}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700 sm:w-auto"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span className="text-center text-sm text-gray-500 dark:text-gray-400">
              Page {pagination.currentPage} of {pagination.totalPages}
            </span>

            <button
              onClick={() => setPage((current) => current + 1)}
              disabled={!pagination.hasNextPage}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700 sm:w-auto"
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

export default InboxPage;
