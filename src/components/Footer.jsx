import { useState } from "react";
import { Link } from "react-router-dom";
import { LuArrowUpRight, LuStar } from "react-icons/lu";
import useUserStore from "../store/useUserStore";
import { Button, Divider, GlassCard, Modal, Orb } from "./ui";

export default function Footer() {
  const [showModal, setShowModal] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const user = useUserStore((u) => u.user);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setShowModal(false);
      setSubmitted(false);
      setRating(0);
    }, 1500);
  };

  return (
    <>
      <footer className="mt-[var(--gap)]">
        <GlassCard dotTexture padding="lg">
          {/* CTA Row */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              <Orb size="md" className="mt-1 sm:mt-0" />
              <div>
                <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-tight text-ink leading-snug">
                  Ready to start managing your expenses?
                </h2>
                <p className="text-[14px] text-secondary mt-1">
                  Create your account today.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Button
                variant="primary"
                size="lg"
                to="/create-account"
                trailingIcon={LuArrowUpRight}
              >
                Get started
              </Button>
              <Button variant="secondary" size="lg" to="/about">
                Learn more
              </Button>
            </div>
          </div>

          <Divider className="my-6" />

          {/* Footer Bottom Links */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-col items-center md:items-start">
              <span className="font-semibold text-[15px] text-ink tracking-tight">
                Spend Manager
              </span>
              <span className="text-[12px] text-muted">
                &copy; {new Date().getFullYear()} All rights reserved.
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-5 text-[13px] font-medium text-secondary">
              <Link
                to="/"
                className="hover:text-ink transition-colors duration-200 sense-focus-ring rounded-pill px-2 py-1"
              >
                Home
              </Link>
              <Link
                to="/about"
                className="hover:text-ink transition-colors duration-200 sense-focus-ring rounded-pill px-2 py-1"
              >
                About
              </Link>
              <Link
                to={!user ? "/login" : "/my-accounts"}
                className="hover:text-ink transition-colors duration-200 sense-focus-ring rounded-pill px-2 py-1"
              >
                My Accounts
              </Link>
            </div>

            <Button
              variant="secondary"
              size="sm"
              leadingIcon={LuStar}
              onClick={() => setShowModal(true)}
            >
              Send Feedback
            </Button>
          </div>
        </GlassCard>

        {/* Feedback Modal */}
        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title="Rate Your Experience"
          subtitle="Tell us how Spend Manager feels"
          icon={<Orb size="md" />}
          maxWidth="xs"
        >
          <form onSubmit={handleSubmit} className="flex flex-col items-center">
            <div className="flex gap-1.5 mb-6">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = (hover || rating) >= star;
                return (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHover(star)}
                    onMouseLeave={() => setHover(0)}
                    aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                    className="w-10 h-10 rounded-pill flex items-center justify-center sense-interactive sense-focus-ring cursor-pointer hover:bg-glass-weak"
                  >
                    <LuStar
                      className={`w-6 h-6 transition-colors duration-150 ${
                        active
                          ? "text-accent fill-accent"
                          : "text-muted"
                      }`}
                      strokeWidth={1.6}
                    />
                  </button>
                );
              })}
            </div>
            <Button
              type="submit"
              variant="accent"
              disabled={rating === 0 || submitted}
              className="w-full"
            >
              {submitted ? "Thank you!" : "Submit"}
            </Button>
          </form>
        </Modal>
      </footer>
    </>
  );
}
