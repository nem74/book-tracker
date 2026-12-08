import app from '../backend/app.js';

export default function handler(req, res) {
  const incoming = new URL(req.url, 'http://localhost');
  if (incoming.pathname === '/api/handler') {
    const route = incoming.searchParams.get('route') ?? '';
    req.url = '/api/books' + (route ? '/' + route.split('/').map(encodeURIComponent).join('/') : '');
  }
  return app(req, res);
}
