import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { LuEye, LuEyeOff, LuLock } from "react-icons/lu";
import { toast } from "react-toastify";
import axiosInstance from "../functions/axiosInstance";
import { Button, GlassCard, Input, Orb } from "../components/ui";

export default function ChangePassword() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.currentPassword || !form.newPassword || !form.confirmNewPassword) {
      toast.error("Please fill in all fields");
      return;
    }

    if (form.newPassword !== form.confirmNewPassword) {
      setError("New passwords do not match");
      toast.error("New passwords do not match");
      return;
    }

    if (form.newPassword.length < 8) {
      setError("New password must be at least 8 characters");
      toast.error("New password must be at least 8 characters");
      return;
    }

    try {
      setIsSubmitting(true);
      await axiosInstance.post(
        `${import.meta.env.VITE_BACKEND_URL}/userAccount/updatepassword`,
        {
          oldPassword: form.currentPassword,
          newPassword: form.newPassword,
        },
        { withCredentials: true },
      );
      toast.success("Password updated successfully");
      setForm({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });
    } catch (err) {
      const message = err?.response?.data?.message || "Failed to update password";
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-4 sm:py-8 sense-enter">
      <GlassCard padding="none" className="overflow-hidden">
        {/* Header */}
        <div className="p-6 pb-5 dot-texture border-b sense-divider text-center space-y-2">
          <Orb size="lg" className="mx-auto mb-1" />
          <h1 className="text-[24px] font-semibold text-ink tracking-tight">
            Change Password
          </h1>
          <p className="text-[13px] text-secondary">
            Update your account password
          </p>
        </div>

        {/* Form */}
        <form className="p-6 space-y-4" onSubmit={handleSubmit}>
          <Input
            id="currentPassword"
            name="currentPassword"
            type={showCurrentPassword ? "text" : "password"}
            label="Current Password"
            labelIcon={LuLock}
            autoComplete="current-password"
            required
            placeholder="Enter current password"
            value={form.currentPassword}
            onChange={handleChange}
            trailingAction={
              <button
                type="button"
                aria-label={
                  showCurrentPassword
                    ? "Hide current password"
                    : "Show current password"
                }
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="w-8 h-8 rounded-pill flex items-center justify-center text-muted hover:text-ink hover:bg-glass transition-colors cursor-pointer sense-focus-ring"
              >
                {showCurrentPassword ? (
                  <LuEyeOff className="w-4 h-4" strokeWidth={1.65} />
                ) : (
                  <LuEye className="w-4 h-4" strokeWidth={1.65} />
                )}
              </button>
            }
          />

          <Input
            id="newPassword"
            name="newPassword"
            type={showNewPassword ? "text" : "password"}
            label="New Password"
            labelIcon={LuLock}
            autoComplete="new-password"
            required
            placeholder="Enter new password"
            value={form.newPassword}
            onChange={handleChange}
            trailingAction={
              <button
                type="button"
                aria-label={
                  showNewPassword ? "Hide new password" : "Show new password"
                }
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="w-8 h-8 rounded-pill flex items-center justify-center text-muted hover:text-ink hover:bg-glass transition-colors cursor-pointer sense-focus-ring"
              >
                {showNewPassword ? (
                  <LuEyeOff className="w-4 h-4" strokeWidth={1.65} />
                ) : (
                  <LuEye className="w-4 h-4" strokeWidth={1.65} />
                )}
              </button>
            }
          />

          <Input
            id="confirmNewPassword"
            name="confirmNewPassword"
            type={showConfirmPassword ? "text" : "password"}
            label="Confirm New Password"
            labelIcon={LuLock}
            required
            placeholder="Confirm new password"
            value={form.confirmNewPassword}
            onChange={handleChange}
            trailingAction={
              <button
                type="button"
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="w-8 h-8 rounded-pill flex items-center justify-center text-muted hover:text-ink hover:bg-glass transition-colors cursor-pointer sense-focus-ring"
              >
                {showConfirmPassword ? (
                  <LuEyeOff className="w-4 h-4" strokeWidth={1.65} />
                ) : (
                  <LuEye className="w-4 h-4" strokeWidth={1.65} />
                )}
              </button>
            }
          />

          <div className="text-right">
            <Link
              to="/forgot-password"
              className="text-[13px] font-medium text-accent hover:underline sense-focus-ring rounded-pill px-1.5 py-1"
            >
              Forgot password?
            </Link>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-tile border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-3 text-error-text text-[12px] font-medium text-center"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-1">
            <Button
              variant="secondary"
              onClick={() => navigate(-1)}
              disabled={isSubmitting}
              className="w-full"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="accent"
              loading={isSubmitting}
              className="w-full"
            >
              {isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </GlassCard>
    </div>
  );
}
