import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { LuLock, LuLogOut, LuUser } from "react-icons/lu";
import useUserStore from "../store/useUserStore";
import { Avatar, Button, Divider, GlassCard, PopoverSurface } from "./ui";

export default function ProfileMenu({ onLogout }) {
  const user = useUserStore((u) => u.user);
  const [isOpen, setIsOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsOpen(false);
        setShowProfile(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!user) return null;

  const displayName = user.firstName || user.userName || "User";

  return (
    <div className="relative inline-block" ref={menuRef}>
      <Button
        variant="icon"
        onClick={() => {
          setIsOpen((prev) => !prev);
          setShowProfile(false);
        }}
        aria-label="Open profile menu"
        aria-expanded={isOpen}
        className={
          isOpen ? "!bg-[var(--surface-white)] !shadow-chip" : ""
        }
      >
        <LuUser
          className={`w-4 h-4 ${isOpen ? "text-accent" : "text-ink"}`}
          strokeWidth={1.65}
        />
      </Button>

      {isOpen && (
        <PopoverSurface className="max-sm:fixed max-sm:inset-x-3 max-sm:top-18 max-sm:w-auto sm:absolute sm:right-0 sm:mt-3 sm:w-72 z-50 sense-enter">
          {/* User Header */}
          <div className="px-5 py-4 flex items-center gap-3">
            <Avatar name={displayName} size="md" tone="orb" />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold text-ink break-words leading-tight">
                {user.firstName || ""} {user.lastName || ""}
              </p>
              <p className="text-[12px] text-muted break-words leading-tight mt-0.5">
                @{user.userName || "user"}
              </p>
            </div>
          </div>

          <Divider />

          {/* Menu Items */}
          <div className="p-2.5 space-y-1">
            <button
              type="button"
              onClick={() => setShowProfile((prev) => !prev)}
              className="w-full flex items-center gap-3 min-h-10 px-4 py-2 rounded-pill text-[13px] font-medium text-ink hover:bg-glass-weak transition-colors duration-200 cursor-pointer sense-focus-ring"
            >
              <LuUser className="w-4 h-4 text-accent" strokeWidth={1.65} />
              <span>Profile</span>
            </button>

            {showProfile && (
              <GlassCard
                variant="weak"
                padding="sm"
                className="mx-1.5 my-1.5 space-y-2"
              >
                <div className="flex items-start gap-2 text-[12px]">
                  <span className="font-medium text-muted w-14 shrink-0">
                    User
                  </span>
                  <span className="text-ink flex-1 break-words">
                    {user.userName || "N/A"}
                  </span>
                </div>
                <div className="flex items-start gap-2 text-[12px]">
                  <span className="font-medium text-muted w-14 shrink-0">
                    Name
                  </span>
                  <span className="text-ink flex-1 break-words">
                    {user.firstName ? user.firstName : "N/A"}{" "}
                    {user.lastName || ""}
                  </span>
                </div>
                <div className="flex items-start gap-2 text-[12px]">
                  <span className="font-medium text-muted w-14 shrink-0">
                    Email
                  </span>
                  <span className="text-ink flex-1 break-all">
                    {user.email || "N/A"}
                  </span>
                </div>
              </GlassCard>
            )}

            <Link
              to="/change-password"
              onClick={() => {
                setIsOpen(false);
                setShowProfile(false);
              }}
              className="w-full flex items-center gap-3 min-h-10 px-4 py-2 rounded-pill text-[13px] font-medium text-ink hover:bg-glass-weak transition-colors duration-200 sense-focus-ring"
            >
              <LuLock className="w-4 h-4 text-muted" strokeWidth={1.65} />
              <span>Password</span>
            </Link>
          </div>

          <Divider />

          {/* Logout */}
          <div className="p-3">
            <Button
              variant="danger"
              size="sm"
              leadingIcon={LuLogOut}
              onClick={() => {
                setIsOpen(false);
                setShowProfile(false);
                onLogout?.();
              }}
              className="w-full"
            >
              Log out
            </Button>
          </div>
        </PopoverSurface>
      )}
    </div>
  );
}
