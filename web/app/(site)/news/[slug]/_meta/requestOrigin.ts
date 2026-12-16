export function requestOrigin(headerList: Headers): URL | undefined {
  const forwardedHost = headerList.get('x-forwarded-host') ?? headerList.get('host')
  const forwardedProto = headerList.get('x-forwarded-proto') ?? 'http'
  const host = forwardedHost?.split(',')[0]?.trim()
  const proto = forwardedProto.split(',')[0]?.trim() || 'http'

  if (!host) {
    return undefined
  }

  try {
    return new URL(`${proto}://${host}`)
  } catch {
    return undefined
  }
}
