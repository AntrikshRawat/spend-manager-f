import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LuEye,
  LuEyeOff,
  LuIdCard,
  LuLock,
  LuMail,
  LuUser,
} from "react-icons/lu";
import axiosInstance from "../functions/axiosInstance";
import useUserStore from "../store/useUserStore";
import { toast } from "react-toastify";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { Button, Divider, GlassCard, Input, Orb } from "../components/ui";

export default function SignUpPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const fetchUserInfo = useUserStore((u) => u.fetchUserInfo);
  const setToken = useUserStore((u) => u.setToken);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    userName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setIsLoading(true);
    try {
      const { data } = await axiosInstance.post(
        `${import.meta.env.VITE_BACKEND_URL}/auth/v1/register`,
        {
          firstName: formData.firstName,
          lastName: formData.lastName,
          userName: formData.userName,
          email: formData.email,
          password: formData.password,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        },
      );
      toast.success(data?.message);
      if (data?.authToken) {
        await setToken(data.authToken);
      }
      fetchUserInfo().then(() => {
        navigate("/my-accounts");
      });
    } catch (err) {
      const errorMsg =
        err.response?.data?.message[0]?.msg || err.response?.data?.message;
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    const token = credentialResponse.credential;
    setIsLoading(true);
    setError("");
    try {
      const { data } = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/auth/v1/google`,
        { token },
        { withCredentials: true },
      );
      toast.success(data?.message || "Google login successful!");
      if (data?.authToken) {
        await setToken(data.authToken);
      }
      fetchUserInfo().then(() => {
        navigate("/my-accounts");
      });
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        "Google sign up failed. Please try again.";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleError = () => {
    toast.error("Google sign up failed. Please try again.");
  };

  return (
    <div className="max-w-md mx-auto py-4 sm:py-6 sense-enter">
      <GlassCard padding="none" className="overflow-hidden">
        {/* Header */}
        <div className="p-6 pb-5 dot-texture border-b sense-divider text-center space-y-2">
          <Orb size="lg" className="mx-auto mb-1" />
          <h1 className="text-[24px] font-semibold text-ink tracking-tight">
            Create Account
          </h1>
          <p className="text-[13px] text-secondary">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-accent hover:underline underline-offset-2 sense-focus-ring rounded-pill px-1"
            >
              Sign in
            </Link>
          </p>
        </div>

        {/* Form */}
        <form className="p-6 space-y-4" onSubmit={handleSubmit}>
          <div className="google-auth-fullwidth w-full">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              theme="outline"
              size="large"
              shape="pill"
              text="continue_with"
              width="100%"
            />
          </div>

          <Divider label="OR" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              id="firstName"
              name="firstName"
              type="text"
              label="First Name"
              labelIcon={LuUser}
              required
              placeholder="First name"
              value={formData.firstName}
              onChange={handleChange}
            />
            <Input
              id="lastName"
              name="lastName"
              type="text"
              label="Last Name"
              labelIcon={LuUser}
              required
              placeholder="Last name"
              value={formData.lastName}
              onChange={handleChange}
            />
          </div>

          <Input
            id="username"
            name="userName"
            type="text"
            label="Username"
            labelIcon={LuIdCard}
            required
            placeholder="Choose a username"
            value={formData.userName}
            onChange={handleChange}
          />

          <Input
            id="email"
            name="email"
            type="email"
            label="Email Address"
            labelIcon={LuMail}
            required
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
          />

          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            label="Password"
            labelIcon={LuLock}
            required
            placeholder="Create a password"
            value={formData.password}
            onChange={handleChange}
            trailingAction={
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="w-8 h-8 rounded-pill flex items-center justify-center text-muted hover:text-ink hover:bg-glass transition-colors cursor-pointer sense-focus-ring"
              >
                {showPassword ? (
                  <LuEyeOff className="w-4 h-4" strokeWidth={1.65} />
                ) : (
                  <LuEye className="w-4 h-4" strokeWidth={1.65} />
                )}
              </button>
            }
          />

          <Input
            id="confirmPassword"
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            label="Confirm Password"
            labelIcon={LuLock}
            required
            placeholder="Confirm your password"
            value={formData.confirmPassword}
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

          {error && (
            <div
              role="alert"
              className="rounded-tile border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-3 text-error-text text-[12px] font-medium text-center"
            >
              {error}
            </div>
          )}

          <Button
            type="submit"
            variant="accent"
            size="lg"
            loading={isLoading}
            className="w-full"
          >
            {isLoading ? "Creating Account..." : "Create Account"}
          </Button>
        </form>
      </GlassCard>
    </div>
  );
}
