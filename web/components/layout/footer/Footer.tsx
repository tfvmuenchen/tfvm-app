import { cn } from "cn";
import Link from "next/link";
import type { IconType } from "react-icons";
import { FaFacebook, FaYoutube, FaInstagram, FaWhatsapp } from "react-icons/fa";
import { BasicLayout } from "../ColsLayout";

type Social = {
  target?: '_external';
  generic: string;
  label: string;
  icon: IconType
}

type Copyright = {
  label: string
  date: true
}

type LegalLink = {
  label: string
  href: string
}

type Legal = Copyright | LegalLink

function isLegalLink(item: Legal): item is LegalLink {
  return "href" in item
}

const social: Social[] = [
  {
    target: '_external' as const,
    generic: 'facebook',
    label: 'Facebook',
    icon: FaFacebook,

  },
  {
    generic: 'youtube',
    label: 'YouTube',
    icon: FaYoutube,
  },
  {
    generic: 'instagram',
    label: 'Instagram',
    icon: FaInstagram,
  },
  {
    generic: 'whatsapp',
    label: 'WhatsApp',
    icon: FaWhatsapp,
  },
]

const legal: Legal[] = [
  { label: 'Tischfussballvereinigung München e.V. All rights reserved.', date: true },
  { label: 'Impressum', href: 'rechtliches/impressum' },
  { label: 'Datenschutz', href: 'rechtliches/datenschutz' },
  { label: 'Kontakt', href: 'mailto:vorstand@tischfussballvereinigung.de' },
  { label: 'Förderer', href: 'tfvm/foerderer' },
]

function SocialFooter() {
  return (
    <ul className="flex flex-wrap gap-2 mb-12 mt-8">
      {social.map(
        ({ icon: Icon, generic, label, target }) => (
          <li key={generic}>
            <span className="whitespace-nowrap">
              <Link
                href={`/s/${generic}`} target={target ?? '_self'}
                title={`${target && "Externer Link zu"} ${label}`}
                className={
                  `block px-5.5 my-5 fa-${generic}`
                }
              >
                <span className="text-4xl" aria-hidden="true">
                  <Icon />
                </span>
                <span className="sr-only">{label}</span>
              </Link>
            </span>
          </li>
        )
      )}
    </ul>
  )
}

function LegalFooter() {
  const copyright = legal.find((item): item is Copyright => !isLegalLink(item))
  const links = legal.filter(isLegalLink)

  return (
    <>
      <p>{`© ${new Date().getFullYear()} ${copyright?.label}`}</p>
      <ul className={cn(
        "flex",
        "flex-wrap",
        "lg:gap-4",
        "p-0",
        "lg:p-2",
        "mx-auto"
      )}>

        {
          links.map((item) => (
            <li key={item.label}
              className={cn(
                "not-first:lg:before:content-['|']",
                "lg:before:pr-4",
              )}
            >
              <span className={cn(
                "lg:whitespace-nowrap",
                "border-l",
              )}>
                <Link href={item.href} title={item.label}>{item.label}</Link>
              </span>
            </li>
          ))
        }
      </ul>
    </>
  )
}

export function Footer() {
  return (
    <footer className="bg-background-ink text-brand font-brand text-xl">
      <BasicLayout className="flex flex-col flex-wrap items-center min-h-80 w-full">
        <SocialFooter />
        <LegalFooter />
      </BasicLayout>
    </footer>
  )
};