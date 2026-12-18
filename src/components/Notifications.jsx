import { useEffect, useState } from "react";
import axiosInstance from "../functions/axiosInstance";
import formatDate from "../functions/formatDate";
import { useNavigate } from "react-router-dom";
import { LuArrowLeft, LuArrowUpRight, LuBell, LuClock } from "react-icons/lu";
import { NotificationSkeleton } from "../Skeletons/NotificationSkeleton";
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  GlassCard,
  Orb,
} from "./ui";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await axiosInstance.get(
          `${import.meta.env.VITE_BACKEND_URL}/notifications`,
          {
            withCredentials: true,
          },
        );
        setNotifications(response.data || []);
      } catch {
        setError("Failed to load notifications");
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  return (
    <div className="max-w-3xl mx-auto space-y-[var(--gap)] pb-8">
      <div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate(-1)}
          leadingIcon={LuArrowLeft}
        >
          Back
        </Button>
      </div>

      <GlassCard padding="none" className="overflow-hidden sense-enter">
        {/* Header */}
        <div className="px-6 py-5 border-b sense-divider flex flex-wrap items-center gap-3">
          <Orb size="md" />
          <div className="min-w-0 flex-1">
            <h1 className="text-[18px] sm:text-[20px] font-semibold text-ink">
              All Notifications
            </h1>
            <p className="text-[12px] text-muted mt-0.5">
              Stay updated with your account activity
            </p>
          </div>
          {!loading && !error && notifications.length > 0 && (
            <Badge variant="peach">
              {notifications.length}{" "}
              {notifications.length === 1 ? "notification" : "notifications"}
            </Badge>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="p-5 space-y-3">
            <NotificationSkeleton />
            <NotificationSkeleton />
            <NotificationSkeleton />
            <NotificationSkeleton />
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="p-6">
            <div className="flex items-center gap-3 rounded-tile border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-3">
              <Badge variant="pink">!</Badge>
              <p className="text-[13px] font-medium text-error-text">{error}</p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && notifications.length === 0 && (
          <EmptyState
            icon={LuBell}
            title="No notifications yet"
            description="Notifications will appear here when there's activity on your accounts."
          />
        )}

        {/* Notifications List */}
        {!loading && !error && notifications.length > 0 && (
          <ul className="divide-y sense-divider">
            {notifications.map((note, idx) => {
              const relatedAccountId =
                typeof note?.relatedAccount === "object"
                  ? note?.relatedAccount?._id
                  : note?.relatedAccount;

              return (
                <li
                  key={note._id || idx}
                  className="px-6 py-4 hover:bg-glass-weak transition-colors duration-200"
                >
                  <div className="flex items-start gap-3.5">
                    <Avatar
                      name={note.from || "S"}
                      size="md"
                      tone="peach"
                      className="mt-0.5"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span className="text-[12px] font-medium text-secondary">
                          {note.from || "System"}
                        </span>
                        {note.timestamp && (
                          <span className="flex items-center gap-1 text-[11px] text-muted">
                            <LuClock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                            {formatDate(note.timestamp)}
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] sm:text-[14px] text-ink leading-relaxed">
                        {note.message}
                      </p>
                    </div>

                    {relatedAccountId && (
                      <Button
                        variant="icon"
                        size="sm"
                        to={`/my-accounts/${relatedAccountId}`}
                        title="Go to account"
                        aria-label="Go to account"
                        className="shrink-0 self-center text-accent"
                      >
                        <LuArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </GlassCard>
    </div>
  );
}
