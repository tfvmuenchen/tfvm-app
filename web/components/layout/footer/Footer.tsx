import clsx from "clsx";
import Link from "next/link";
import type { IconType } from "react-icons";
import { FaFacebook, FaYoutube, FaInstagram, FaWhatsapp } from "react-icons/fa";

type Social = {
  target?: '_external';
  generic: string;
  label: string;
  icon: IconType
}

type Legal =
  | { label: string; date: boolean; href?: never }
  | { label: string; href: string; date?: never }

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
    <ul className="flex flex-wrap gap-2">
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
  return (
    <ul className="w-full flex flex-wrap lg:gap-4 p-0 lg:p-2 ">
      {
        legal.map((item) => (
          <li key={item.label}>
            <span className={clsx(
              "lg:whitespace-nowrap",
              "border-l",
              item.href ? "px-4" : "mx-auto"
            )}>
              {
                item.href
                  ? <Link href={item.href} title={item.label}>{item.label}</Link>
                  : `© ${new Date().getFullYear()} ${item.label}`
              }
            </span>
          </li>
        ))
      }
    </ul>
  )
}

export function Footer() {
  return (
    <footer className="flex flex-col items-center min-h-40 w-full text-xl text-black bg-brand">
      <SocialFooter />
      <LegalFooter />
    </footer>
  )
};





// <ul class="icons">
//     <li><a href="https://tfvm.de/s/facebook" target="_external" class="icon alt fa-facebook"><span class="label">Facebook</span></a></li>
//     <li><a href="https://tfvm.de/s/youtube" class="icon alt fa-youtube"><span class="label">YouTube</span></a></li>
//     <li><a href="https://tfvm.de/s/instagram" class="icon alt fa-instagram"><span class="label">Instagram</span></a></li>
//     <li><a href="https://tfvm.de/s/whatsapp" class="icon alt fa-whatsapp"><span class="label">WhatsApp</span></a></li>
//     <!--
//     <li><a href="#" class="icon alt fa-twitter"><span class="label">Twitter</span></a></li>
//     <li><a href="#" class="icon alt fa-linkedin"><span class="label">LinkedIn</span></a></li>
//     -->
// </ul>
// <ul class="copyright">
//     <li>&copy; {{ site.published_at|date("Y") }} Tischfussballvereinigung München e.V. All rights reserved.</li>
//     <li><a href="{{'rechtliches/impressum' | page }}">Impressum</a></li>
//     <li><a href="{{'rechtliches/datenschutz' | page }}">Datenschutz</a></li>
//     <li><a href="mailto:vorstand@tischfussballvereinigung.de">Kontakt</a></li>
//     <li><a href="{{'tfvm/foerderer' | page }}">Förderer</a></li>
// </ul>