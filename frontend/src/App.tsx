import React, { useState } from 'react';
import logo from './logo.svg';
import './App.css';
import AddCandidateForm from './components/AddCandidateForm';

function App() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  function handleOpenForm(): void {
    setSuccessMessage(null);
    setIsFormOpen(true);
  }

  function handleCloseForm(): void {
    setIsFormOpen(false);
  }

  function handleCandidateCreated(): void {
    setSuccessMessage('Candidato añadido correctamente.');
  }

  return (
    <div className="App">
      <header className="App-header">
        <img src={logo} className="App-logo" alt="logo" />
        <p>
          Edit <code>src/App.tsx</code> and save to reload.
        </p>
        <a
          className="App-link"
          href="https://reactjs.org"
          target="_blank"
          rel="noopener noreferrer"
        >
          Learn React
        </a>
      </header>
      <main className="Dashboard">
        <h1>Panel de reclutamiento</h1>
        <button type="button" onClick={handleOpenForm}>
          Añadir candidato
        </button>
        {successMessage && (
          <div role="status" aria-live="polite" className="Dashboard-success">
            {successMessage}
          </div>
        )}
        {isFormOpen && <AddCandidateForm onClose={handleCloseForm} onSuccess={handleCandidateCreated} />}
      </main>
    </div>
  );
}

export default App;
