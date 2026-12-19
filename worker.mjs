import { onRequestGet } from './functions/nearest.json.js'

export default {
  fetch(request, env) {
    if (new URL(request.url).pathname === '/nearest.json' && request.method === 'GET') {
      return onRequestGet()
    }
    return env.ASSETS.fetch(request)
  },
}
