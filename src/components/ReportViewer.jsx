import ReactMarkdown from "react-markdown";
import { GlassCard } from "./ui";

export default function ReportViewer({ text }) {
  return (
    <GlassCard variant="weak" padding="md" className="max-w-3xl mx-auto">
      <ReactMarkdown
        children={text}
        components={{
          p: ({ ...props }) => (
            <p className="my-3 text-[13px] sm:text-[14px] leading-relaxed text-ink" {...props} />
          ),
          strong: ({ ...props }) => (
            <strong className="font-semibold text-ink" {...props} />
          ),
          h1: ({ ...props }) => (
            <h1
              className="text-[20px] sm:text-[22px] font-semibold text-ink mt-5 mb-3 pb-2 border-b sense-divider"
              {...props}
            />
          ),
          h2: ({ ...props }) => (
            <h2
              className="text-[16px] sm:text-[18px] font-semibold text-ink mt-4 mb-2.5"
              {...props}
            />
          ),
          li: ({ ...props }) => (
            <li
              className="ml-5 my-1.5 list-disc text-[13px] sm:text-[14px] text-secondary leading-relaxed"
              {...props}
            />
          ),
        }}
      />
    </GlassCard>
  );
}
