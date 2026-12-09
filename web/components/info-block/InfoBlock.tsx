import Link from "next/link";
import { Card } from "../layout/card/Card";
import { ArrowUpRight } from "lucide-react";
import { venueAddress } from "./venue";
import { VenueMapBoundary } from "./VenueMapBoundary";
import { WhatsAppQr } from "./WhatsAppQr";

type infoProps = {
  title: string;
  url: string
}[]

const groups: infoProps = [
  { title: "TFVM Turniere", url: "https://chat.whatsapp.com/JTFKNj7SOGCFgFgKe1qMkj" },
  { title: "TFVM-Smalltalk", url: "https://chat.whatsapp.com/FW49Yl9Iace7KdH13TiVBF" },
]

const infos: infoProps = [
  { title: "Mitglied werden", url: "/turniere-und-trainings/doppelturnierserie" },
  { title: "Infos zum Jugendtraining", url: "/tfvm/mitglied-werden" },
  { title: "Monster DYP am Montag", url: "/turniere-und-trainings/doppelturnierserie" },
]


export function InfoBlock() {
  return (
    <Card className="bg-card">
      <h3>WhatsApp Links</h3>
      <ul className="mb-9 flex flex-wrap justify-between">
        {groups.map(({ title, url }) => (
          <li key={url} className="w-42 m-1">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-2 text-center no-underline"
            >
              <span className="text-sm leading-tight">{title}</span>
              <span className="block w-full rounded-sm bg-white p-1.5 no-underline">
                <WhatsAppQr value={url} />
              </span>
            </a>
          </li>
        ))}
      </ul>
      <ul>
        {
          infos.map(({ title, url }) =>
            <li key={title}>
              <Link href={url} className="flex gap-1.5 mb-2 pt-2 px-3 border-t-2 border-text-muted">
                {title} <ArrowUpRight className="self-center stroke-background" />
              </Link>
            </li>)
        }
      </ul>
      <address className="mt-9 text-sm leading-snug not-italic">
        {venueAddress.map((line, index) => (
          <span key={line}>
            {index > 0 && <br />}
            {line}
          </span>
        ))}
      </address>
      <VenueMapBoundary />
    </Card>
  )
}
