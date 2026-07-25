import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../App';

test('renders learn react link', () => {
  render(<App />);
  const linkElement = screen.getByText(/learn react/i);
  expect(linkElement).toBeInTheDocument();
});

test('shows the "Añadir candidato" button on the dashboard', () => {
  render(<App />);
  expect(screen.getByRole('button', { name: 'Añadir candidato' })).toBeInTheDocument();
});

test('opens the add-candidate form when the button is clicked', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Añadir candidato' }));
  expect(screen.getByRole('dialog', { name: 'Añadir candidato' })).toBeInTheDocument();
});
