export async function onRequestGet() {
  const scheduleUrl = 'https://raw.githubusercontent.com/MikhailFil666/Syndicate/schedule/nearest.json'
  const headers = { 'Cache-Control': 'no-store' }

  try {
    const response = await fetch(scheduleUrl, { signal: AbortSignal.timeout(7000) })
    if (!response.ok) return new Response(null, { status: 503, headers })
    return Response.json(await response.json(), { headers })
  } catch {
    return new Response(null, { status: 503, headers })
  }
}
