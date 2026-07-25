import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AddCandidateForm from '../components/AddCandidateForm';

function renderForm() {
  const onClose = jest.fn();
  const onSuccess = jest.fn();
  render(<AddCandidateForm onClose={onClose} onSuccess={onSuccess} />);
  return { onClose, onSuccess };
}

describe('AddCandidateForm', () => {
  beforeEach(() => {
    (global as any).fetch = jest.fn();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('renders all required fields', () => {
    renderForm();

    expect(screen.getByLabelText('Nombre')).toBeInTheDocument();
    expect(screen.getByLabelText('Apellido')).toBeInTheDocument();
    expect(screen.getByLabelText('Correo electrónico')).toBeInTheDocument();
    expect(screen.getByLabelText('Teléfono')).toBeInTheDocument();
    expect(screen.getByLabelText('Dirección')).toBeInTheDocument();
    expect(screen.getByLabelText('CV (PDF o DOCX)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Guardar candidato' })).toBeInTheDocument();
  });

  it('shows validation errors for empty required fields without calling the backend', async () => {
    renderForm();

    fireEvent.click(screen.getByRole('button', { name: 'Guardar candidato' }));

    expect(await screen.findByText('El nombre es obligatorio.')).toBeInTheDocument();
    expect(screen.getByText('El apellido es obligatorio.')).toBeInTheDocument();
    expect(screen.getByText('El correo electrónico es obligatorio.')).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('rejects an invalid email format on the client', async () => {
    renderForm();

    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Jane' } });
    fireEvent.change(screen.getByLabelText('Apellido'), { target: { value: 'Doe' } });
    fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'not-an-email' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar candidato' }));

    expect(await screen.findByText('El correo electrónico no tiene un formato válido.')).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('rejects a file that is not PDF/DOCX before submitting', async () => {
    renderForm();

    const file = new File(['content'], 'cv.txt', { type: 'text/plain' });
    fireEvent.change(screen.getByLabelText('CV (PDF o DOCX)'), { target: { files: [file] } });

    expect(await screen.findByText('Solo se permiten archivos PDF o DOCX.')).toBeInTheDocument();
  });

  it('shows a success message when submission succeeds', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({ id: 1, email: 'jane@example.com' }),
    });

    const { onSuccess } = renderForm();

    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Jane' } });
    fireEvent.change(screen.getByLabelText('Apellido'), { target: { value: 'Doe' } });
    fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'jane@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar candidato' }));

    expect(await screen.findByText('Candidato añadido correctamente.')).toBeInTheDocument();
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it('shows the server error message on a 409 duplicate email response', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 409,
      json: async () => ({ error: 'A candidate with this email already exists.' }),
    });

    renderForm();

    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Jane' } });
    fireEvent.change(screen.getByLabelText('Apellido'), { target: { value: 'Doe' } });
    fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'jane@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar candidato' }));

    expect(await screen.findByText('A candidate with this email already exists.')).toBeInTheDocument();
  });

  it('shows a network error message when the request fails to connect', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new TypeError('Failed to fetch'));

    renderForm();

    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Jane' } });
    fireEvent.change(screen.getByLabelText('Apellido'), { target: { value: 'Doe' } });
    fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'jane@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar candidato' }));

    await waitFor(() => {
      expect(
        screen.getByText('No se pudo conectar con el servidor. Verifica tu conexión e inténtalo de nuevo.'),
      ).toBeInTheDocument();
    });
  });

  it('calls onClose when the cancel button is clicked', () => {
    const { onClose } = renderForm();

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
