class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function requireValue(condition, message, status = 400) {
  if (!condition) throw new ApiError(status, message);
}

function field(body, name, max) {
  const value = body?.[name];
  requireValue(typeof value === 'string' && value.trim().length > 0,
    `Kolom ${name} wajib diisi.`);
  requireValue(value.trim().length <= max, `Kolom ${name} maksimal ${max} karakter.`);
  return value.trim();
}

module.exports = { ApiError, requireValue, field };
