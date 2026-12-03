
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Inbox,
  Send,
  Mail,
  MailOpen,
  ArrowRight,
  MessageCircle,
  Loader2,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import { useAppDispatch, useAppSelector } from "../app/hooks";
import DashboardLayout from "../components/layout/DashboardLayout";
import { getCurrentUser } from "../features/auth/auth.api";
import { logout, setUser } from "../features/auth/authSlice";

import {
  getMyMessages,
  getSentMessages,
  getUnreadMessagesCount,
  getMessageActivity,
  type Message,
} from "../features/messages/messages.api";

interface DashboardStats {
  received: number;
  sent: number;
  unread: number;
  read: number;
}

interface ChartData {
  date: string;
  received: number;
  sent: number;
}

function DashboardPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const user = useAppSelector((state) => state.auth.user);
  const token = useAppSelector((state) => state.auth.token);

  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  const [stats, setStats] = useState<DashboardStats>({
    received: 0,
    sent: 0,
    unread: 0,
    read: 0,
  });

  const [recentMessages, setRecentMessages] = useState<Message[]>([]);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch current user
  useEffect(() => {
    if (!token) return;

    const fetchCurrentUser = async () => {
      try {
        const response = await getCurrentUser();
        dispatch(setUser(response.data));
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          localStorage.removeItem("saraha_token");
          dispatch(logout());
          navigate("/login", { replace: true });
          toast.error("Session expired. Please login again.");
        } else {
          toast.error("Failed to load your profile.");
        }
      }
    };

    fetchCurrentUser();
  }, [token, dispatch, navigate]);

  // Fetch dashboard data
  useEffect(() => {
    if (!token) return;

    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);

        const [
          receivedResponse,
          sentResponse,
          unreadResponse,
          activityResponse,
        ] = await Promise.all([
          getMyMessages(1, 5),
          getSentMessages(1, 5),
          getUnreadMessagesCount(),
          getMessageActivity(),
        ]);

        const received = receivedResponse.pagination.totalMessages;
        const sent = sentResponse.pagination.totalMessages;
        const unread = unreadResponse.unreadCount;

        setStats({
          received,
          sent,
          unread,
          read: Math.max(0, received - unread),
        });

        setRecentMessages(receivedResponse.data);

        // Prepare the last 7 days, including days with zero messages
        const today = new Date();
        const days: ChartData[] = [];

        for (let i = 6; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(today.getDate() - i);

          const dateKey = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0"),
          ].join("-");

          const receivedItem = activityResponse.data.received.find(
            (item) => item._id === dateKey
          );

          const sentItem = activityResponse.data.sent.find(
            (item) => item._id === dateKey
          );

          days.push({
            date: date.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            }),
            received: receivedItem?.count || 0,
            sent: sentItem?.count || 0,
          });
        }

        setChartData(days);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          localStorage.removeItem("saraha_token");
          dispatch(logout());
          navigate("/login", { replace: true });
          toast.error("Session expired. Please login again.");
        } else {
          toast.error("Failed to load dashboard data.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [token, dispatch, navigate]);

  // Dark mode
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }, [isDark]);

  const handleToggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  const statCards = [
    {
      title: "Received Messages",
      value: stats.received,
      icon: Inbox,
      color: "text-blue-600 bg-blue-100 dark:bg-blue-900/40 dark:text-blue-400",
    },
    {
      title: "Sent Messages",
      value: stats.sent,
      icon: Send,
      color:
        "text-indigo-600 bg-indigo-100 dark:bg-indigo-900/40 dark:text-indigo-400",
    },
    {
      title: "Unread Messages",
      value: stats.unread,
      icon: Mail,
      color:
        "text-amber-600 bg-amber-100 dark:bg-amber-900/40 dark:text-amber-400",
    },
    {
      title: "Read Messages",
      value: stats.read,
      icon: MailOpen,
      color:
        "text-emerald-600 bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-400",
    },
  ];

  const readPercentage =
    stats.received > 0
      ? Math.round((stats.read / stats.received) * 100)
      : 0;

  return (
    <DashboardLayout isDark={isDark} onToggleTheme={handleToggleTheme}>
      <div className="w-full min-w-0 space-y-6 sm:space-y-8">
        {/* Welcome */}
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
            Welcome back, {user?.name || "User"}!
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 sm:text-base">
            Here's what's happening with your Sarahah account.
          </p>
        </div>

        {/* Statistics */}
        <section className="min-w-0">
          <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white sm:text-lg">
            Message Statistics
          </h2>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            {statCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5"
                >
                  <div className="flex min-w-0 items-start justify-between gap-2">
                    <p className="min-w-0 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">
                      {card.title}
                    </p>

                    <div className={`shrink-0 rounded-lg p-2 sm:p-3 ${card.color}`}>
                      <Icon size={19} className="sm:h-[21px] sm:w-[21px]" />
                    </div>
                  </div>

                  <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white sm:mt-4 sm:text-3xl">
                    {isLoading ? (
                      <Loader2 className="animate-spin" size={23} />
                    ) : (
                      card.value
                    )}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Message Activity Chart */}
        <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="mb-5 sm:mb-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white sm:text-lg">
              Message Activity
            </h2>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              Your sent and received messages over the last 7 days.
            </p>
          </div>

          {isLoading ? (
            <div className="flex h-64 items-center justify-center sm:h-72">
              <Loader2 className="animate-spin text-indigo-600" size={30} />
            </div>
          ) : (
            <div className="h-64 w-full min-w-0 sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 10, right: 5, left: -25, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDark ? "#334155" : "#e2e8f0"}
                  />

                  <XAxis
                    dataKey="date"
                    tick={{
                      fill: isDark ? "#cbd5e1" : "#64748b",
                      fontSize: 10,
                    }}
                    axisLine={{ stroke: isDark ? "#475569" : "#cbd5e1" }}
                    tickLine={false}
                    tickMargin={8}
                  />

                  <YAxis
                    allowDecimals={false}
                    width={35}
                    tick={{
                      fill: isDark ? "#cbd5e1" : "#64748b",
                      fontSize: 11,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#0f172a" : "#ffffff",
                      border: `1px solid ${isDark ? "#334155" : "#e2e8f0"}`,
                      borderRadius: "10px",
                      color: isDark ? "#ffffff" : "#0f172a",
                      fontSize: "12px",
                    }}
                  />

                  <Legend
                    wrapperStyle={{
                      fontSize: "12px",
                      paddingTop: "8px",
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="received"
                    name="Received"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />

                  <Line
                    type="monotone"
                    dataKey="sent"
                    name="Sent"
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Reading Progress */}
        <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Message Reading Progress
              </h2>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                Percentage of your received messages that have been read.
              </p>
            </div>

            <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400 sm:shrink-0">
              {isLoading ? "..." : `${readPercentage}%`}
            </span>
          </div>

          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-500"
              style={{ width: `${readPercentage}%` }}
            />
          </div>

          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            {stats.read} of {stats.received} messages read
          </p>
        </section>

        {/* Quick Actions */}
        <section className="min-w-0">
          <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white sm:text-lg">
            Quick Actions
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            <button
              onClick={() => navigate("/inbox")}
              className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 sm:p-5"
            >
              <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                <div className="shrink-0 rounded-lg bg-blue-100 p-2.5 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400 sm:p-3">
                  <Inbox size={22} />
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white sm:text-base">
                    Open Inbox
                  </h3>

                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                    Check your received messages
                  </p>
                </div>
              </div>

              <ArrowRight size={19} className="shrink-0 text-slate-400" />
            </button>

            <button
              onClick={() => navigate("/send-message")}
              className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 sm:p-5"
            >
              <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                <div className="shrink-0 rounded-lg bg-indigo-100 p-2.5 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400 sm:p-3">
                  <Send size={22} />
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white sm:text-base">
                    Send Message
                  </h3>

                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                    Send a message to someone
                  </p>
                </div>
              </div>

              <ArrowRight size={19} className="shrink-0 text-slate-400" />
            </button>
          </div>
        </section>

        {/* Recent Messages */}
        <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Recent Messages
              </h2>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                Your latest received messages.
              </p>
            </div>

            <button
              onClick={() => navigate("/inbox")}
              className="flex shrink-0 items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 sm:text-sm"
            >
              View All <ArrowRight size={15} />
            </button>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="animate-spin text-indigo-600" size={28} />
            </div>
          ) : recentMessages.length === 0 ? (
            <div className="py-8 text-center">
              <MessageCircle
                className="mx-auto mb-3 text-slate-400"
                size={35}
              />

              <p className="font-medium text-slate-700 dark:text-slate-300">
                No messages yet
              </p>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                Your received messages will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentMessages.map((message) => (
                <div
                  key={message._id}
                  className="flex min-w-0 flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400">
                      {message.sender?.name?.charAt(0).toUpperCase() || "U"}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                        {message.sender?.name || "Unknown User"}
                      </p>

                      <p className="mt-1 break-words text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                        {message.content}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
                    <span
                      className={`rounded-full px-2 py-1 text-xs ${
                        message.isRead
                          ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                          : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400"
                      }`}
                    >
                      {message.isRead ? "Read" : "Unread"}
                    </span>

                    <p className="text-xs text-slate-400">
                      {new Date(message.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}

export default DashboardPage;
