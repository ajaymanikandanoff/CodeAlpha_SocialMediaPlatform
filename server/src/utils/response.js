export function success(res, data, statusCode = 200, message) {
  const body = { success: true, data };
  if (message) body.message = message;
  return res.status(statusCode).json(body);
}

export function paginate(page, limit, total) {
  const currentPage = Math.max(Number(page) || 1, 1);
  const perPage = Math.min(Math.max(Number(limit) || 12, 1), 50);
  return {
    page: currentPage,
    limit: perPage,
    total,
    hasMore: currentPage * perPage < total,
  };
}
