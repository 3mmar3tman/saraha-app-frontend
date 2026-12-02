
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
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Inbox
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Messages people have sent you anonymously.
          </p>
        </div>

        {loading ? (
          <div className="py-16 text-center text-gray-500 dark:text-gray-400">
            Loading messages...
          </div>
        ) : messages.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center dark:border-gray-700 dark:bg-gray-800">
            <MessageCircle className="mx-auto mb-4 h-12 w-12 text-gray-400" />

            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              No messages yet
            </h2>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              When someone sends you a message, it will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message._id}
                className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                    Anonymous message
                  </span>

                  {!message.isRead ? (
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                        New
                      </span>

                      <button
                        onClick={() => handleMarkAsRead(message._id)}
                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
                      >
                        Mark as Read
                      </button>
                    </div>
                  ) : (
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                      Read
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

export default InboxPage;
