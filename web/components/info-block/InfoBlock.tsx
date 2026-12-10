import Link from "next/link";
import type { ReactNode } from "react";
import { Card } from "../layout/card/Card";
import { ArrowUpRight } from "lucide-react";
import { WhatsAppQr } from "./WhatsAppQr";
import { loadSiteCopy } from "@/lib/siteCopy";

function isExternalUrl(url: string) {
  return url.startsWith("http://") || url.startsWith("https://");
}

function InfoAnchor({
  href,
  className,
  children,
}: Readonly<{
  href: string;
  className: string;
  children: ReactNode;
}>) {
  if (isExternalUrl(href)) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export async function InfoBlock() {
  const site = await loadSiteCopy();

  return (
    <Card className="bg-card">
      <h3>WhatsApp Links</h3>
      <ul className="mb-9 flex flex-wrap justify-between">
        {site.infoQrCodes.map(({ title, url }) => (
          <li key={`${title}-${url}`} className="w-42 m-1">
            <InfoAnchor
              href={url}
              className="flex flex-col items-center gap-2 text-center no-underline"
            >
              <span className="text-sm leading-tight">{title}</span>
              <span className="block w-full rounded-sm bg-white p-1.5 no-underline">
                <WhatsAppQr value={url} />
              </span>
            </InfoAnchor>
          </li>
        ))}
      </ul>
      <ul className="mb-9 border-b-2 border-text-muted">
        {site.infoLinks.map(({ title, url }) => (
          <li key={`${title}-${url}`}>
            <InfoAnchor
              href={url}
              className="flex gap-1.5 mb-2 pt-2 px-3 border-t-2 border-text-muted"
            >
              {title} <ArrowUpRight className="self-center stroke-background" />
            </InfoAnchor>
          </li>
        ))}
      </ul>
    </Card>
  );
}
