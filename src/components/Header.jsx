import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  LuBell,
  LuCheck,
  LuClock,
  LuHouse,
  LuInfo,
  LuKey,
  LuLock,
  LuLogIn,
  LuLogOut,
  LuMenu,
  LuPlus,
  LuUserPlus,
  LuWallet,
  LuX,
} from "react-icons/lu";
import useUserStore from "../store/useUserStore";
import formatDate from "../functions/formatDate";
import { toast } from "react-toastify";
import axiosInstance from "../functions/axiosInstance";
import useAccountStore from "../store/useAccountStore";
import ProfileMenu from "./ProfileMenu";
import {
  Avatar,
  Badge,
  Button,
  Divider,
  EmptyState,
  GlassCard,
  NavItem,
  NavSectionLabel,
  Orb,
  PopoverSurface,
  SearchInput,
  Skeleton,
} from "./ui";

// Notification Dropdown Component
function NotificationDropdown({ onClose }) {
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
      } catch (err) {
        console.error("Error fetching notifications:", err);
        setError("Failed to load notifications");
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  const visibleNotifications = notifications.slice(0, 5);

  return (
    <PopoverSurface className="max-sm:fixed max-sm:inset-x-3 max-sm:top-18 max-sm:w-auto sm:absolute sm:right-0 sm:mt-3 sm:w-96 z-50 sense-enter">
      {/* Header */}
      <div className="px-5 py-4 border-b sense-divider flex items-center gap-3">
        <Orb size="sm" />
        <h3 className="text-[14px] font-semibold text-ink flex-1">
          Notifications
        </h3>
        {!loading && !error && visibleNotifications.length > 0 && (
          <Badge variant="peach">{notifications.length}</Badge>
        )}
        <Button
          variant="icon"
          size="sm"
          onClick={onClose}
          aria-label="Close notifications"
        >
          <LuX className="w-4 h-4" strokeWidth={1.75} />
        </Button>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {loading && (
          <div className="p-4 space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-start gap-3">
                <Skeleton className="w-8 h-8 shrink-0" rounded="pill" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="p-5 flex items-center gap-3">
            <Badge variant="pink">!</Badge>
            <p className="text-[13px] font-medium text-error-text">{error}</p>
          </div>
        )}

        {!loading && !error && visibleNotifications.length === 0 && (
          <EmptyState
            icon={LuBell}
            title="No notifications yet"
            description="Activity updates will appear here."
            className="py-8 px-4"
          />
        )}

        {!loading && !error && visibleNotifications.length > 0 && (
          <ul className="divide-y sense-divider">
            {visibleNotifications.map((note, idx) => (
              <li
                key={note.id || note._id || idx}
                className="px-5 py-3.5 hover:bg-[var(--glass-popup-inner)] transition-colors duration-200"
              >
                <div className="flex items-start gap-3">
                  <Avatar
                    name={note.from || "System"}
                    size="sm"
                    tone="peach"
                    className="mt-0.5"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="text-[12px] font-medium text-secondary truncate">
                        {note.from || "System"}
                      </span>
                      {note.timestamp && (
                        <span className="flex items-center gap-1 text-[10px] text-muted shrink-0">
                          <LuClock className="w-3 h-3 shrink-0" strokeWidth={1.6} />
                          {formatDate(note.timestamp)}
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] text-ink leading-snug">
                      {note.message || "No message"}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {!loading && !error && notifications.length > 5 && (
        <div className="p-3.5 border-t sense-divider bg-[var(--glass-popup-inner)]">
          <Button
            variant="primary"
            size="sm"
            className="w-full"
            onClick={() => {
              onClose();
              navigate("/notifications");
            }}
          >
            View All Notifications
          </Button>
        </div>
      )}
    </PopoverSurface>
  );
}

export default function Header({ children }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutMessage, setLogoutMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const searchRef = useRef(null);
  const notificationRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const logoutTimeoutRef = useRef(null);

  const createdAccounts = useAccountStore((a) => a.createdAccounts);
  const joinedAccounts = useAccountStore((a) => a.joinedAccounts);
  const fetchAndUpdateAccounts = useAccountStore(
    (a) => a.fetchAndUpdateAccounts,
  );
  const clearAccounts = useAccountStore((a) => a.clearAccounts);

  const { user, fetchUserInfo, logOutUser, isLoggedIn } = useUserStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleNotification = (e) => {
      const note = e.detail;
      fetchAndUpdateAccounts();
      if (note?.message) {
        toast.info(note.message);
      }
      if (!note?.relatedAccount) {
        navigate("/my-accounts");
      }
    };
    window.addEventListener("notificationEvent", handleNotification);

    return () => {
      window.removeEventListener("notificationEvent", handleNotification);
    };
  }, [fetchAndUpdateAccounts, navigate]);

  useEffect(() => {
    const getUser = async () => {
      await fetchUserInfo();
    };

    if (!user && isLoggedIn) {
      getUser();
    }
  }, [fetchUserInfo, user, isLoggedIn]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsNotificationOpen(false);
    setIsSearchOpen(false);
    setIsProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setIsSearchOpen(false);
      }
      if (
        notificationRef.current &&
        !notificationRef.current.contains(e.target)
      ) {
        setIsNotificationOpen(false);
      }
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(e.target)
      ) {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, []);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => {
      const next = !prev;
      if (next) {
        setIsNotificationOpen(false);
        setIsSearchOpen(false);
      }
      return next;
    });
  };

  const toggleNotifications = () => {
    setIsNotificationOpen((prev) => {
      const next = !prev;
      if (next) {
        setIsMobileMenuOpen(false);
        setIsSearchOpen(false);
      }
      return next;
    });
  };

  const handleProfileOpenChange = useCallback((open) => {
    setIsProfileOpen(open);
    if (open) {
      setIsMobileMenuOpen(false);
      setIsNotificationOpen(false);
      setIsSearchOpen(false);
    }
  }, []);

  const hasMobilePopup =
    isMobileMenuOpen || isNotificationOpen || isSearchOpen || isProfileOpen;

  const handleLogout = async () => {
    setIsMobileMenuOpen(false);
    setIsLoggingOut(true);
    setLogoutMessage("Logging out...");
    try {
      await logOutUser();
      clearAccounts();

      setLogoutMessage("Logged out successfully!");

      logoutTimeoutRef.current = setTimeout(() => {
        setIsLoggingOut(false);
        navigate("/login");
      }, 1000);
    } catch (error) {
      console.error("Logout error:", error);

      setLogoutMessage("Failed to log out. Please try again.");

      logoutTimeoutRef.current = setTimeout(() => {
        setIsLoggingOut(false);
      }, 2000);
    }
  };

  const searchItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const accounts = [
      ...(Array.isArray(createdAccounts) ? createdAccounts : []),
      ...(Array.isArray(joinedAccounts) ? joinedAccounts : []),
    ].map((acc) => ({
      id: acc._id,
      title: acc.accountName,
      subtitle: `${acc.accountType === "personal" ? "Personal" : "Shared"} account • ₹${acc.totalSpend ?? 0}`,
      to: `/my-accounts/${acc._id}`,
      tag: acc.accountType === "personal" ? "Personal" : "Shared",
    }));

    const pages = user
      ? [
          { id: "home", title: "Home", subtitle: "Overview & features", to: "/", tag: "Page" },
          { id: "accounts", title: "My Accounts", subtitle: "All spending groups", to: "/my-accounts", tag: "Page" },
          { id: "create", title: "Create Account", subtitle: "New personal or shared group", to: "/create-account", tag: "Page" },
          { id: "notifications", title: "Notifications", subtitle: "Recent activity updates", to: "/notifications", tag: "Page" },
          { id: "password", title: "Change Password", subtitle: "Update security settings", to: "/change-password", tag: "Page" },
          { id: "about", title: "About SpendMNR", subtitle: "Platform overview", to: "/about", tag: "Page" },
        ]
      : [
          { id: "home", title: "Home", subtitle: "Overview & features", to: "/", tag: "Page" },
          { id: "about", title: "About SpendMNR", subtitle: "Platform overview", to: "/about", tag: "Page" },
          { id: "login", title: "Login", subtitle: "Sign in to your account", to: "/login", tag: "Page" },
          { id: "signup", title: "Sign Up", subtitle: "Create a free profile", to: "/signup", tag: "Page" },
        ];

    const combined = [...accounts, ...pages];
    if (!q) return combined.slice(0, 6);
    return combined
      .filter(
        (item) =>
          item.title?.toLowerCase().includes(q) ||
          item.subtitle?.toLowerCase().includes(q),
      )
      .slice(0, 6);
  }, [searchQuery, createdAccounts, joinedAccounts, user]);

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter" && searchItems.length > 0) {
      e.preventDefault();
      navigate(searchItems[0].to);
      setIsSearchOpen(false);
      setSearchQuery("");
    } else if (e.key === "Escape") {
      setIsSearchOpen(false);
    }
  };

  return (
    <>
      {/* Logout Overlay Modal */}
      {isLoggingOut && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sense-backdrop sense-enter"
          role="dialog"
          aria-modal="true"
        >
          <GlassCard
            variant="popup"
            padding="lg"
            className="flex flex-col items-center gap-4 text-center max-w-xs w-full"
          >
            {logoutMessage === "Logging out..." ? (
              <>
                <Orb size="lg" pulse />
                <span className="text-[16px] font-semibold text-ink">
                  {logoutMessage}
                </span>
              </>
            ) : (
              <>
                <Avatar size="lg" tone="mint">
                  <LuCheck className="w-7 h-7 text-ink" strokeWidth={2} />
                </Avatar>
                <span className="text-[16px] font-semibold text-ink">
                  {logoutMessage}
                </span>
              </>
            )}
          </GlassCard>
        </div>
      )}

      {/* Mobile Scrim behind active top popups */}
      {hasMobilePopup && (
        <div
          className="min-[900px]:hidden fixed inset-0 z-40 sense-backdrop-soft sense-enter"
          aria-hidden="true"
          onClick={() => {
            setIsMobileMenuOpen(false);
            setIsNotificationOpen(false);
            setIsSearchOpen(false);
          }}
        />
      )}

      {/* Sense Bento Shell */}
      <div
        className={`max-w-[1440px] mx-auto p-3 sm:p-5 lg:p-6 min-h-screen flex flex-col min-[900px]:flex-row gap-[var(--gap)] transition-all duration-300 ${
          isLoggingOut ? "blur-sm pointer-events-none select-none" : ""
        }`}
      >
        {/* Floating Glass Sidebar (Desktop >= 900px) */}
        <aside className="hidden min-[900px]:flex flex-col w-60 xl:w-64 shrink-0 sticky top-6 self-start max-h-[calc(100vh-48px)]">
          <GlassCard
            padding="md"
            className="flex flex-col justify-between gap-6 overflow-y-auto"
          >
            <div className="space-y-5">
              {/* Brand Lockup */}
              <Link
                to="/"
                className="flex items-center gap-3 px-1.5 py-1 rounded-pill sense-focus-ring"
              >
                <span className="w-10 h-10 rounded-pill border-2 border-[var(--image-border)] bg-[var(--surface-white)] shadow-chip overflow-hidden flex items-center justify-center p-1 shrink-0">
                  <img
                    src="/logo-192x192.png"
                    alt="SpendMNR logo"
                    className="w-full h-full object-contain"
                  />
                </span>
                <span className="text-[20px] font-semibold tracking-tight text-ink">
                  Spend<span className="text-accent">MNR</span>
                </span>
              </Link>

              {/* General Navigation */}
              <nav aria-label="Primary navigation" className="space-y-1">
                <NavSectionLabel>General</NavSectionLabel>
                <NavItem to="/" icon={LuHouse} label="Home" end />
                {user ? (
                  <>
                    <NavItem
                      to="/my-accounts"
                      icon={LuWallet}
                      label="My Accounts"
                    />
                    <NavItem
                      to="/create-account"
                      icon={LuPlus}
                      label="Create Account"
                    />
                    <NavItem
                      to="/notifications"
                      icon={LuBell}
                      label="Notifications"
                    />
                  </>
                ) : (
                  <>
                    <NavItem to="/about" icon={LuInfo} label="About" />
                    <NavItem to="/login" icon={LuLogIn} label="Login" />
                    <NavItem to="/signup" icon={LuUserPlus} label="Sign Up" />
                  </>
                )}
              </nav>
            </div>

            {/* Others Section */}
            <div className="space-y-2 pt-2">
              <Divider className="mb-3" />
              <NavSectionLabel>Others</NavSectionLabel>
              {user ? (
                <nav aria-label="Account navigation" className="space-y-1">
                  <NavItem to="/about" icon={LuInfo} label="About" />
                  <NavItem
                    to="/change-password"
                    icon={LuLock}
                    label="Password"
                  />
                  <NavItem
                    icon={LuLogOut}
                    label="Logout"
                    onClick={handleLogout}
                  />
                </nav>
              ) : (
                <nav aria-label="Help navigation" className="space-y-1">
                  <NavItem
                    to="/forgot-password"
                    icon={LuKey}
                    label="Reset Password"
                  />
                </nav>
              )}
            </div>
          </GlassCard>
        </aside>

        {/* Main Right Column */}
        <div className="flex-1 min-w-0 flex flex-col gap-[var(--gap)] pb-24 min-[900px]:pb-4">
          {/* Top Bar */}
          <header className="relative z-50 flex items-center justify-between gap-3">
            {/* Mobile Brand Lockup (<900px) */}
            <Link
              to="/"
              className="flex min-[900px]:hidden items-center gap-2.5 shrink-0 sense-focus-ring rounded-pill"
            >
              <span className="w-10 h-10 rounded-pill border-2 border-[var(--image-border)] bg-[var(--surface-white)] shadow-chip overflow-hidden flex items-center justify-center p-1 shrink-0">
                <img
                  src="/logo-192x192.png"
                  alt="SpendMNR logo"
                  className="w-full h-full object-contain"
                />
              </span>
              <span className="text-[17px] font-semibold tracking-tight text-ink hidden sm:inline">
                Spend<span className="text-accent">MNR</span>
              </span>
            </Link>

            {/* Search Pill */}
            <div className="relative flex-1 max-w-md" ref={searchRef}>
              <SearchInput
                glassBlur
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                  setIsNotificationOpen(false);
                  setIsMobileMenuOpen(false);
                }}
                onFocus={() => {
                  setIsSearchOpen(true);
                  setIsNotificationOpen(false);
                  setIsMobileMenuOpen(false);
                }}
                onKeyDown={handleSearchKeyDown}
                onClear={() => setSearchQuery("")}
                placeholder="Search..."
                aria-label="Search accounts or pages"
              />

              {isSearchOpen && (
                <PopoverSurface className="max-sm:fixed max-sm:inset-x-3 max-sm:top-18 sm:absolute sm:left-0 sm:right-0 sm:mt-2 z-50 sense-enter">
                  <div className="px-4 py-2.5 border-b sense-divider flex items-center justify-between">
                    <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">
                      Quick Jump
                    </span>
                    <span className="text-[10px] text-muted">
                      {searchItems.length} results
                    </span>
                  </div>
                  {searchItems.length > 0 ? (
                    <ul className="max-h-72 overflow-y-auto divide-y sense-divider">
                      {searchItems.map((item) => (
                        <li key={`${item.tag}-${item.id}`}>
                          <button
                            type="button"
                            onClick={() => {
                              navigate(item.to);
                              setIsSearchOpen(false);
                              setSearchQuery("");
                            }}
                            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--glass-popup-inner)] transition-colors duration-200 cursor-pointer sense-focus-ring"
                          >
                            <div className="min-w-0">
                              <p className="text-[13px] font-medium text-ink truncate">
                                {item.title}
                              </p>
                              <p className="text-[11px] text-secondary truncate">
                                {item.subtitle}
                              </p>
                            </div>
                            <Badge
                              variant={
                                item.tag === "Personal"
                                  ? "mint"
                                  : item.tag === "Shared"
                                    ? "peach"
                                    : "lavender"
                              }
                            >
                              {item.tag}
                            </Badge>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="px-4 py-5 text-center text-[12px] text-muted">
                      No matching accounts or pages.
                    </div>
                  )}
                </PopoverSurface>
              )}
            </div>

            {/* Right Action Cluster */}
            <div className="flex items-center gap-2.5 shrink-0">
              {user && (
                <div className="relative" ref={notificationRef}>
                  <Button
                    variant="icon"
                    onClick={toggleNotifications}
                    aria-label="Open notifications"
                    aria-expanded={isNotificationOpen}
                    className={
                      isNotificationOpen
                        ? "!bg-[var(--surface-white)] !shadow-chip"
                        : ""
                    }
                  >
                    <LuBell
                      className={`w-4 h-4 ${
                        isNotificationOpen ? "text-accent" : "text-ink"
                      }`}
                      strokeWidth={1.65}
                    />
                  </Button>
                  {isNotificationOpen && (
                    <NotificationDropdown
                      onClose={() => setIsNotificationOpen(false)}
                    />
                  )}
                </div>
              )}

              {user ? (
                <ProfileMenu
                  onLogout={handleLogout}
                  onOpenChange={handleProfileOpenChange}
                />
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  <Button variant="secondary" size="sm" to="/login">
                    Login
                  </Button>
                  <Button variant="primary" size="sm" to="/signup">
                    Sign Up
                  </Button>
                </div>
              )}

              {/* Mobile Menu Popup Trigger + Overlay (<900px) */}
              <div className="relative min-[900px]:hidden" ref={mobileMenuRef}>
                <Button
                  variant="icon"
                  onClick={toggleMobileMenu}
                  aria-label="Toggle navigation menu"
                  aria-expanded={isMobileMenuOpen}
                  className={
                    isMobileMenuOpen
                      ? "!bg-[var(--surface-white)] !shadow-chip"
                      : ""
                  }
                >
                  {isMobileMenuOpen ? (
                    <LuX className="w-4 h-4 text-accent" strokeWidth={1.75} />
                  ) : (
                    <LuMenu className="w-4 h-4 text-ink" strokeWidth={1.75} />
                  )}
                </Button>

                {isMobileMenuOpen && (
                  <PopoverSurface className="max-sm:fixed max-sm:inset-x-3 max-sm:top-18 max-sm:w-auto sm:absolute sm:right-0 sm:mt-3 sm:w-80 z-50 sense-enter p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <NavSectionLabel className="!pt-0 !pb-0">
                        Navigation
                      </NavSectionLabel>
                      <Button
                        variant="icon"
                        size="sm"
                        onClick={() => setIsMobileMenuOpen(false)}
                        aria-label="Close navigation menu"
                      >
                        <LuX className="w-4 h-4" strokeWidth={1.75} />
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <NavItem
                        to="/"
                        icon={LuHouse}
                        label="Home"
                        end
                        onClick={() => setIsMobileMenuOpen(false)}
                      />
                      <NavItem
                        to="/about"
                        icon={LuInfo}
                        label="About"
                        onClick={() => setIsMobileMenuOpen(false)}
                      />
                      {user ? (
                        <>
                          <NavItem
                            to="/my-accounts"
                            icon={LuWallet}
                            label="My Accounts"
                            onClick={() => setIsMobileMenuOpen(false)}
                          />
                          <NavItem
                            to="/create-account"
                            icon={LuPlus}
                            label="Create Account"
                            onClick={() => setIsMobileMenuOpen(false)}
                          />
                          <NavItem
                            to="/notifications"
                            icon={LuBell}
                            label="Notifications"
                            onClick={() => setIsMobileMenuOpen(false)}
                          />
                          <NavItem
                            to="/change-password"
                            icon={LuLock}
                            label="Password"
                            onClick={() => setIsMobileMenuOpen(false)}
                          />
                        </>
                      ) : (
                        <>
                          <NavItem
                            to="/login"
                            icon={LuLogIn}
                            label="Login"
                            onClick={() => setIsMobileMenuOpen(false)}
                          />
                          <NavItem
                            to="/signup"
                            icon={LuUserPlus}
                            label="Sign Up"
                            onClick={() => setIsMobileMenuOpen(false)}
                          />
                        </>
                      )}
                    </div>
                    {user && (
                      <>
                        <Divider />
                        <Button
                          variant="danger"
                          size="sm"
                          leadingIcon={LuLogOut}
                          onClick={handleLogout}
                          className="w-full"
                        >
                          Log out
                        </Button>
                      </>
                    )}
                  </PopoverSurface>
                )}
              </div>
            </div>
          </header>

          {/* Main Page Content */}
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>

      {/* Mobile Floating Bottom Glass Navigation (<900px) */}
      <nav
        aria-label="Mobile navigation"
        className={`min-[900px]:hidden fixed bottom-3 inset-x-3 ${
          hasMobilePopup ? "z-30" : "z-40"
        }`}
      >
        <GlassCard
          variant="popup"
          padding="none"
          className="px-2 py-1.5 flex items-center justify-around gap-1"
        >
          <NavItem
            to="/"
            icon={LuHouse}
            label="Home"
            end
            stacked
            className="flex-1 min-w-0"
          />
          {user ? (
            <>
              <NavItem
                to="/my-accounts"
                icon={LuWallet}
                label="Accounts"
                stacked
                className="flex-1 min-w-0"
              />
              <NavItem
                to="/create-account"
                icon={LuPlus}
                label="New"
                stacked
                className="flex-1 min-w-0"
              />
              <NavItem
                to="/notifications"
                icon={LuBell}
                label="Alerts"
                stacked
                className="flex-1 min-w-0"
              />
            </>
          ) : (
            <>
              <NavItem
                to="/about"
                icon={LuInfo}
                label="About"
                stacked
                className="flex-1 min-w-0"
              />
              <NavItem
                to="/login"
                icon={LuLogIn}
                label="Login"
                stacked
                className="flex-1 min-w-0"
              />
              <NavItem
                to="/signup"
                icon={LuUserPlus}
                label="Sign Up"
                stacked
                className="flex-1 min-w-0"
              />
            </>
          )}
        </GlassCard>
      </nav>
    </>
  );
}
