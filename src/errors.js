class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.name = 'HttpError';
    this.expose = true;
  }
}

function safeJsonParse(value, fallback, label) {
  try {
    return JSON.parse(value);
  } catch (error) {
    console.warn(`Could not parse ${label}: ${error.message}`);
    return fallback;
  }
}

function isUniqueConstraintError(error) {
  return Boolean(error && (
    error.code === 'SQLITE_CONSTRAINT_UNIQUE' ||
    error.errcode === 2067 ||
    /UNIQUE constraint failed/i.test(String(error.message || ''))
  ));
}

module.exports = { HttpError, safeJsonParse, isUniqueConstraintError };
