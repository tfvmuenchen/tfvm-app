import Link from "next/link";
import QRCode from "qrcode";
import { Card } from "../layout/card/Card";
import { ArrowUpRight } from "lucide-react";

type infoProps = {
  title: string;
  url: string
}[]

const groups: infoProps = [
  { title: "TFVM Turniere", url: "https://chat.whatsapp.com/JTFKNj7SOGCFgFgKe1qMkj" },
  { title: "TFVM-Smalltalk", url: "https://chat.whatsapp.com/FW49Yl9Iace7KdH13TiVBF" },
]

const infos: infoProps = [
  { title: "Infos zum Jugendtraining", url: "/turniere-und-trainings/jugendtraining" },
  { title: "Monster DYP am Montag", url: "/turniere-und-trainings/doppelturnierserie" },
]

const quietZone = 4

function WhatsAppQr({ value }: Readonly<{ value: string }>) {
  const { modules } = QRCode.create(value, { errorCorrectionLevel: "M" })
  const dim = modules.size + quietZone * 2
  let path = ""

  for (let row = 0; row < modules.size; row++) {
    for (let col = 0; col < modules.size; col++) {
      if (!modules.get(row, col)) continue
      const x = col + quietZone
      const y = row + quietZone
      path += `M${x} ${y}h1v1H${x}z`
    }
  }

  return (
    <svg
      viewBox={`0 0 ${dim} ${dim}`}
      role="img"
      aria-hidden="true"
      className="block h-auto w-full"
    >
      <rect width={dim} height={dim} fill="#fff" />
      <path d={path} fill="#111" />
    </svg>
  )
}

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
          infos.map(({ title, url }) => <li key={title}>
            <Link href={url} className="flex gap-1.5 mb-2 pt-2 border-t-2 border-text-muted">{title} <ArrowUpRight /></Link>
          </li>)
        }
      </ul>
    </Card>
  )
}
