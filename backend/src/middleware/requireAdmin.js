export function requireAdmin(request, response, next) {
  if (request.user?.role !== 'ADMIN') {
    return response.status(403).json({ error: 'Administrator access required' });
  }
  return next();
}
