const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3010';

export class ApiError extends Error {
  status: number;
  details?: Record<string, string>;

  constructor(status: number, message: string, details?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
    // ES5 target breaks the prototype chain for classes extending Error; restore it explicitly.
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

export async function createCandidate(formData: FormData): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/candidates`, {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor. Verifica tu conexión e inténtalo de nuevo.');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(response.status, data.error || 'Ha ocurrido un error inesperado.', data.details);
  }

  return data;
}
