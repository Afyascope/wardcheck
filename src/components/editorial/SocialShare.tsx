import { useState } from "react";
import { Link2, Share2 } from "lucide-react";

interface SocialShareProps {
  title: string;
  path: string;
}

export function SocialShare({ title, path }: SocialShareProps) {
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}${path}`;
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        return;
      }
    }
    void copyLink();
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="meta mr-1">Share</span>
      <a
        href={`https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-9 items-center border border-rule px-2.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
      >
        X
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-9 items-center border border-rule px-2.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
      >
        LinkedIn
      </a>
      <a
        href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-9 items-center border border-rule px-2.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
      >
        WhatsApp
      </a>
      <button
        type="button"
        onClick={share}
        className="inline-flex min-h-9 items-center gap-1.5 border border-rule px-2.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
        aria-label="Share this article"
      >
        <Share2 aria-hidden="true" className="h-3.5 w-3.5" />
        Share
      </button>
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex min-h-9 items-center gap-1.5 border border-rule px-2.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
        aria-label="Copy article link"
      >
        <Link2 aria-hidden="true" className="h-3.5 w-3.5" />
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}
