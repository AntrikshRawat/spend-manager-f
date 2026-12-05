import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import useUserStore from "../store/useUserStore";
import axiosInstance from "../functions/axiosInstance";
import { Link, useNavigate } from "react-router-dom";
import {
  LuCheck,
  LuEye,
  LuEyeOff,
  LuKey,
  LuLock,
  LuMail,
} from "react-icons/lu";
import { Button, GlassCard, Input, Orb } from "../components/ui";

const steps = [
  { id: 1, label: "Email", icon: LuMail },
  { id: 2, label: "Verify OTP", icon: LuKey },
  { id: 3, label: "New Password", icon: LuLock },
];

function StepProgress({ currentStep }) {
  return (
    <div className="flex items-center justify-center px-6 pt-5 pb-2">
      {steps.map((s, idx) => {
        const isCompleted = currentStep > s.id;
        const isActive = currentStep === s.id;
        const Icon = s.icon;

        return (
          <div key={s.id} className="flex items-center">
            <div className="flex flex-col items-center">
              {isCompleted ? (
                <Orb size="md">
                  <LuCheck className="w-4 h-4 text-[var(--text-on-accent)]" strokeWidth={2.2} />
                </Orb>
              ) : (
                <div
                  className={`w-10 h-10 rounded-pill flex items-center justify-center border transition-all duration-300 ${
                    isActive
                      ? "bg-[var(--surface-white)] border-accent text-accent shadow-chip"
                      : "bg-glass-weak border-glass-border text-muted"
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.65} />
                </div>
              )}
              <span
                className={`text-[11px] mt-1.5 font-medium transition-colors duration-300 ${
                  isCompleted || isActive ? "text-ink" : "text-muted"
                }`}
              >
                {s.label}
              </span>
            </div>

            {idx < steps.length - 1 && (
              <div className="relative w-12 sm:w-16 h-1 mx-2 mb-5 rounded-pill bg-glass-weak border border-glass-border overflow-hidden">
                <div
                  className={`absolute inset-y-0 left-0 rounded-pill bg-accent transition-all duration-300 ease-out ${
                    currentStep > s.id ? "w-full" : "w-0"
                  }`}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const user = useUserStore((u) => u.user);
  const logOutUser = useUserStore((u) => u.logOutUser);
  const loggedIn = useUserStore((u) => u.isLoggedIn);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tempToken, setTempToken] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.email) {
      setEmail(user?.email);
    }
  }, [user]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!email) {
      toast.error("Please enter your email address");
      setIsSubmitting(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address");
      setIsSubmitting(false);
      return;
    }

    try {
      const { data } = await axiosInstance.post(
        `${import.meta.env.VITE_BACKEND_URL}/userAccount/forgotpassword/verificationcode`,
        { email },
        { withCredentials: true },
      );
      if (data.success) {
        toast.success(data.message || "OTP sent to your email");
        setStep(2);
      } else {
        toast.error(data.message || "Failed to send OTP.");
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.message || "Failed to send OTP. Please try again.";
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp) {
      toast.error("Please enter the OTP");
      return;
    }
    setIsSubmitting(true);
    try {
      const { data } = await axiosInstance.post(
        `${import.meta.env.VITE_BACKEND_URL}/userAccount/forgotpassword/verifyOtp`,
        { email, verificationCode: otp },
        { withCredentials: true },
      );
      if (data.success) {
        toast.success(data.message || "OTP verified successfully");
        if (data.tempToken) {
          setTempToken(data.tempToken);
          localStorage.setItem("forgotPasswordTempToken", data.tempToken);
        }
        setStep(3);
      } else {
        toast.error(data.message || "OTP verification failed.");
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        "Failed to verify OTP. Please try again.";
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSetNewPassword = async (e) => {
    e.preventDefault();
    if (!newPassword || !confirmNewPassword) {
      toast.error("Please fill in all fields");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    setIsSubmitting(true);
    try {
      const tempTokenToSend =
        tempToken || localStorage.getItem("forgotPasswordTempToken");
      const { data } = await axiosInstance.post(
        `${import.meta.env.VITE_BACKEND_URL}/userAccount/forgotpassword/reset`,
        {
          email,
          newPassword,
          tempToken: tempTokenToSend,
        },
        { withCredentials: true },
      );
      if (data.success) {
        toast.success(data.message || "Password reset successfully!");
        setStep(1);
        setOtp("");
        setTempToken("");
        setNewPassword("");
        setConfirmNewPassword("");
        localStorage.removeItem("forgotPasswordTempToken");
        logOutUser();
        navigate("/login");
      } else {
        toast.error(data.message || "Failed to reset password.");
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        "Failed to reset password. Please try again.";
      toast.error(errorMsg);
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
            {step === 1
              ? "Forgot Password"
              : step === 2
              ? "Verify OTP"
              : "Create New Password"}
          </h1>
          <p className="text-[13px] text-secondary">
            {step === 1
              ? "Enter your email to receive a verification code"
              : step === 2
              ? "Enter the OTP sent to your email"
              : "Set a new secure password"}
          </p>
        </div>

        {/* Step Progress */}
        <StepProgress currentStep={step} />

        {/* Step 1: Email */}
        {step === 1 && (
          <form onSubmit={handleSendOtp} className="p-6 pt-3 space-y-5">
            <Input
              id="email"
              name="email"
              type="email"
              label="Email Address"
              labelIcon={LuMail}
              autoComplete="email"
              required
              onChange={(e) => setEmail(e.target.value)}
              value={email}
              disabled={Boolean(user?.email)}
              placeholder="Enter your email address"
            />

            <Button
              type="submit"
              variant="accent"
              size="lg"
              loading={isSubmitting}
              className="w-full"
            >
              {isSubmitting ? "Sending OTP..." : "Send OTP"}
            </Button>

            {!loggedIn && (
              <div className="text-center">
                <Link
                  to="/login"
                  className="text-[13px] font-medium text-accent hover:underline sense-focus-ring rounded-pill px-2 py-1"
                >
                  Back to Sign in
                </Link>
              </div>
            )}
          </form>
        )}

        {/* Step 2: Verify OTP */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="p-6 pt-3 space-y-5">
            <Input
              id="otp"
              name="otp"
              type="text"
              label="Verification Code"
              labelIcon={LuKey}
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              inputClassName="text-center tracking-widest text-[16px] font-semibold"
              placeholder="Enter OTP"
              helperText={`Code sent to ${email}`}
            />

            <Button
              type="submit"
              variant="accent"
              size="lg"
              loading={isSubmitting}
              className="w-full"
            >
              {isSubmitting ? "Verifying..." : "Verify OTP"}
            </Button>

            <div className="text-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setStep(1);
                  setOtp("");
                }}
              >
                Resend or change email
              </Button>
            </div>
          </form>
        )}

        {/* Step 3: New Password */}
        {step === 3 && (
          <form onSubmit={handleSetNewPassword} className="p-6 pt-3 space-y-4">
            <Input
              id="newPassword"
              name="newPassword"
              type={showNewPassword ? "text" : "password"}
              label="New Password"
              labelIcon={LuLock}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Create a new password"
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
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              placeholder="Confirm new password"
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

            <Button
              type="submit"
              variant="accent"
              size="lg"
              loading={isSubmitting}
              className="w-full"
            >
              {isSubmitting ? "Resetting Password..." : "Set New Password"}
            </Button>
          </form>
        )}
      </GlassCard>
    </div>
  );
}
