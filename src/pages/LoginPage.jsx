import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LuEye, LuEyeOff, LuLock, LuMail } from "react-icons/lu";
import axiosInstance from "../functions/axiosInstance";
import useUserStore from "../store/useUserStore";
import { toast } from "react-toastify";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import {
  Button,
  Checkbox,
  Divider,
  GlassCard,
  Input,
  Orb,
} from "../components/ui";

export default function LoginPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const fetchUserInfo = useUserStore((u) => u.fetchUserInfo);
  const setToken = useUserStore((u) => u.setToken);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    rememberMe: false,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const { data } = await axiosInstance.post(
        `${import.meta.env.VITE_BACKEND_URL}/auth/v1/login`,
        {
          userName: formData.username,
          password: formData.password,
          rememberMe: formData.rememberMe,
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
        err.response?.data?.message || "Login failed. Please try again.";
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
        err.response?.data?.message || "Google login failed. Please try again.";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleError = () => {
    toast.error("Google login failed. Please try again.");
  };

  return (
    <div className="max-w-md mx-auto py-4 sm:py-8 sense-enter">
      <GlassCard padding="none" className="overflow-hidden">
        {/* Header */}
        <div className="p-6 pb-5 dot-texture border-b sense-divider text-center space-y-2">
          <Orb size="lg" className="mx-auto mb-1" />
          <h1 className="text-[24px] font-semibold text-ink tracking-tight">
            Welcome Back
          </h1>
          <p className="text-[13px] text-secondary">
            Don&apos;t have an account?{" "}
            <Link
              to="/signup"
              className="font-semibold text-accent hover:underline underline-offset-2 sense-focus-ring rounded-pill px-1"
            >
              Sign up now
            </Link>
          </p>
        </div>

        {/* Form */}
        <form className="p-6 space-y-5" onSubmit={handleSubmit}>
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

          <Input
            id="username"
            name="username"
            type="text"
            label="Username / Email"
            labelIcon={LuMail}
            required
            placeholder="Enter your username or email"
            value={formData.username}
            onChange={handleChange}
          />

          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            label="Password"
            labelIcon={LuLock}
            required
            placeholder="Enter your password"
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

          <div className="flex items-center justify-between gap-2">
            <Checkbox
              id="remember-me"
              name="rememberMe"
              checked={formData.rememberMe}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  rememberMe: e.target.checked,
                }))
              }
              label="Remember me"
            />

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

          <Button
            type="submit"
            variant="accent"
            size="lg"
            loading={isLoading}
            className="w-full"
          >
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </GlassCard>
    </div>
  );
}
