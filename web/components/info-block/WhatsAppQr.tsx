import QRCode from "qrcode";


export const quietZone = 4

export function WhatsAppQr({ value }: Readonly<{ value: string; }>) {
  const { modules } = QRCode.create(value, { errorCorrectionLevel: "M" });
  const dim = modules.size + quietZone * 2;
  let path = "";

  for (let row = 0; row < modules.size; row++) {
    for (let col = 0; col < modules.size; col++) {
      if (!modules.get(row, col)) {
        continue;
      }
      const x = col + quietZone;
      const y = row + quietZone;
      path += `M${x} ${y}h1v1H${x}z`;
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
  );
}
