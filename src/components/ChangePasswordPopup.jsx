import { useState } from "react";
import { LuLock } from "react-icons/lu";
import { toast } from "react-toastify";
import axiosInstance from "../functions/axiosInstance";
import { Button, Input, Modal, Orb } from "./ui";

const ChangePasswordPopup = ({ isOpen, onClose }) => {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.currentPassword || !form.newPassword || !form.confirmNewPassword) {
      toast.error("Please fill in all fields");
      return;
    }
    if (form.newPassword !== form.confirmNewPassword) {
      toast.error("New passwords do not match");
      return;
    }
    if (form.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }
    try {
      setIsSubmitting(true);
      await axiosInstance.post(
        `${import.meta.env.VITE_BACKEND_URL}/userAccount/updatepass`,
        {
          oldPassword: form.currentPassword,
          newPassword: form.newPassword,
        },
        { withCredentials: true },
      );
      toast.success("Password updated successfully");
      onClose();
    } catch (err) {
      const message = err?.response?.data?.message || "Failed to update password";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Change Password"
      subtitle="Update your account security"
      icon={<Orb size="md" />}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="popup-currentPassword"
          label="Current Password"
          labelIcon={LuLock}
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
          value={form.currentPassword}
          onChange={handleChange}
          placeholder="Enter current password"
        />

        <Input
          id="popup-newPassword"
          label="New Password"
          labelIcon={LuLock}
          name="newPassword"
          type="password"
          autoComplete="new-password"
          required
          value={form.newPassword}
          onChange={handleChange}
          placeholder="Enter new password"
        />

        <Input
          id="popup-confirmNewPassword"
          label="Confirm New Password"
          labelIcon={LuLock}
          name="confirmNewPassword"
          type="password"
          required
          value={form.confirmNewPassword}
          onChange={handleChange}
          placeholder="Confirm new password"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <Button
            variant="secondary"
            onClick={onClose}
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
    </Modal>
  );
};

export default ChangePasswordPopup;
