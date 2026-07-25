import React, { useRef, useState } from 'react';
import { ApiError, createCandidate } from '../api/candidates';
import './AddCandidateForm.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s()-]{7,20}$/;
const ALLOWED_EXTENSIONS = ['.pdf', '.docx'];

interface EducationEntry {
  id: number;
  institution: string;
  title: string;
  startDate: string;
  endDate: string;
}

interface WorkExperienceEntry {
  id: number;
  company: string;
  position: string;
  description: string;
  startDate: string;
  endDate: string;
}

interface AddCandidateFormProps {
  onClose: () => void;
  onSuccess?: () => void;
}

function isAllowedFile(file: File): boolean {
  const name = file.name.toLowerCase();
  return ALLOWED_EXTENSIONS.some((extension) => name.endsWith(extension));
}

function AddCandidateForm({ onClose, onSuccess }: AddCandidateFormProps): JSX.Element {
  const nextId = useRef(0);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [education, setEducation] = useState<EducationEntry[]>([]);
  const [workExperience, setWorkExperience] = useState<WorkExperienceEntry[]>([]);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const [serverError, setServerError] = useState<string | null>(null);

  function addEducationRow(): void {
    const id = nextId.current++;
    setEducation((prev) => [...prev, { id, institution: '', title: '', startDate: '', endDate: '' }]);
  }

  function removeEducationRow(id: number): void {
    setEducation((prev) => prev.filter((entry) => entry.id !== id));
  }

  function updateEducationField(id: number, field: keyof EducationEntry, value: string): void {
    setEducation((prev) => prev.map((entry) => (entry.id === id ? { ...entry, [field]: value } : entry)));
  }

  function addWorkExperienceRow(): void {
    const id = nextId.current++;
    setWorkExperience((prev) => [
      ...prev,
      { id, company: '', position: '', description: '', startDate: '', endDate: '' },
    ]);
  }

  function removeWorkExperienceRow(id: number): void {
    setWorkExperience((prev) => prev.filter((entry) => entry.id !== id));
  }

  function updateWorkExperienceField(id: number, field: keyof WorkExperienceEntry, value: string): void {
    setWorkExperience((prev) => prev.map((entry) => (entry.id === id ? { ...entry, [field]: value } : entry)));
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files && event.target.files[0] ? event.target.files[0] : null;

    if (file && !isAllowedFile(file)) {
      setErrors((prev) => ({ ...prev, resume: 'Solo se permiten archivos PDF o DOCX.' }));
      setResumeFile(null);
      event.target.value = '';
      return;
    }

    setErrors((prev) => {
      const next = { ...prev };
      delete next.resume;
      return next;
    });
    setResumeFile(file);
  }

  function validate(): Record<string, string> {
    const newErrors: Record<string, string> = {};

    if (!firstName.trim()) newErrors.firstName = 'El nombre es obligatorio.';
    if (!lastName.trim()) newErrors.lastName = 'El apellido es obligatorio.';

    if (!email.trim()) {
      newErrors.email = 'El correo electrónico es obligatorio.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      newErrors.email = 'El correo electrónico no tiene un formato válido.';
    }

    if (phone.trim() && !PHONE_REGEX.test(phone.trim())) {
      newErrors.phone = 'El teléfono no tiene un formato válido.';
    }

    education.forEach((entry, index) => {
      const hasAnyValue = entry.institution || entry.title || entry.startDate || entry.endDate;
      if (!hasAnyValue) return;
      if (!entry.institution.trim()) newErrors[`education.${index}.institution`] = 'La institución es obligatoria.';
      if (!entry.title.trim()) newErrors[`education.${index}.title`] = 'El título es obligatorio.';
      if (!entry.startDate) newErrors[`education.${index}.startDate`] = 'La fecha de inicio es obligatoria.';
    });

    workExperience.forEach((entry, index) => {
      const hasAnyValue = entry.company || entry.position || entry.description || entry.startDate || entry.endDate;
      if (!hasAnyValue) return;
      if (!entry.company.trim()) newErrors[`workExperience.${index}.company`] = 'La empresa es obligatoria.';
      if (!entry.position.trim()) newErrors[`workExperience.${index}.position`] = 'El puesto es obligatorio.';
      if (!entry.startDate) newErrors[`workExperience.${index}.startDate`] = 'La fecha de inicio es obligatoria.';
    });

    if (resumeFile && !isAllowedFile(resumeFile)) {
      newErrors.resume = 'Solo se permiten archivos PDF o DOCX.';
    }

    return newErrors;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setServerError(null);

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const validEducation = education
      .filter((entry) => entry.institution.trim() && entry.title.trim())
      .map(({ id, ...rest }) => rest);
    const validWorkExperience = workExperience
      .filter((entry) => entry.company.trim() && entry.position.trim())
      .map(({ id, ...rest }) => rest);

    const formData = new FormData();
    formData.append('firstName', firstName.trim());
    formData.append('lastName', lastName.trim());
    formData.append('email', email.trim());
    if (phone.trim()) formData.append('phone', phone.trim());
    if (address.trim()) formData.append('address', address.trim());
    if (validEducation.length > 0) formData.append('education', JSON.stringify(validEducation));
    if (validWorkExperience.length > 0) formData.append('workExperience', JSON.stringify(validWorkExperience));
    if (resumeFile) formData.append('resume', resumeFile);

    setStatus('submitting');
    try {
      await createCandidate(formData);
      setStatus('success');
      if (onSuccess) onSuccess();
    } catch (error) {
      setStatus('idle');
      if (error instanceof ApiError) {
        const details = error.details;
        if (details) {
          setErrors((prev) => ({ ...prev, ...details }));
        }
        setServerError(error.message);
      } else {
        setServerError('Ha ocurrido un error inesperado.');
      }
    }
  }

  if (status === 'success') {
    return (
      <div className="AddCandidateForm-overlay">
        <div className="AddCandidateForm" role="dialog" aria-modal="true" aria-label="Confirmación">
          <p role="status" aria-live="polite" className="AddCandidateForm-success">
            Candidato añadido correctamente.
          </p>
          <button type="button" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="AddCandidateForm-overlay">
      <form
        className="AddCandidateForm"
        role="dialog"
        aria-modal="true"
        aria-label="Añadir candidato"
        onSubmit={handleSubmit}
        noValidate
      >
        <h2>Añadir candidato</h2>

        {serverError && (
          <div role="alert" aria-live="assertive" className="AddCandidateForm-serverError">
            {serverError}
          </div>
        )}

        <div className="AddCandidateForm-field">
          <label htmlFor="firstName">Nombre</label>
          <input
            id="firstName"
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            aria-invalid={Boolean(errors.firstName)}
            aria-describedby={errors.firstName ? 'firstName-error' : undefined}
          />
          {errors.firstName && (
            <span id="firstName-error" role="alert" className="AddCandidateForm-error">
              {errors.firstName}
            </span>
          )}
        </div>

        <div className="AddCandidateForm-field">
          <label htmlFor="lastName">Apellido</label>
          <input
            id="lastName"
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            aria-invalid={Boolean(errors.lastName)}
            aria-describedby={errors.lastName ? 'lastName-error' : undefined}
          />
          {errors.lastName && (
            <span id="lastName-error" role="alert" className="AddCandidateForm-error">
              {errors.lastName}
            </span>
          )}
        </div>

        <div className="AddCandidateForm-field">
          <label htmlFor="email">Correo electrónico</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
          {errors.email && (
            <span id="email-error" role="alert" className="AddCandidateForm-error">
              {errors.email}
            </span>
          )}
        </div>

        <div className="AddCandidateForm-field">
          <label htmlFor="phone">Teléfono</label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'phone-error' : undefined}
          />
          {errors.phone && (
            <span id="phone-error" role="alert" className="AddCandidateForm-error">
              {errors.phone}
            </span>
          )}
        </div>

        <div className="AddCandidateForm-field">
          <label htmlFor="address">Dirección</label>
          <input id="address" type="text" value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>

        <fieldset className="AddCandidateForm-fieldset">
          <legend>Educación</legend>
          {education.map((entry, index) => (
            <div className="AddCandidateForm-row" key={entry.id}>
              <div className="AddCandidateForm-field">
                <label htmlFor={`education-institution-${entry.id}`}>Institución</label>
                <input
                  id={`education-institution-${entry.id}`}
                  type="text"
                  value={entry.institution}
                  onChange={(e) => updateEducationField(entry.id, 'institution', e.target.value)}
                  aria-invalid={Boolean(errors[`education.${index}.institution`])}
                />
                {errors[`education.${index}.institution`] && (
                  <span role="alert" className="AddCandidateForm-error">
                    {errors[`education.${index}.institution`]}
                  </span>
                )}
              </div>
              <div className="AddCandidateForm-field">
                <label htmlFor={`education-title-${entry.id}`}>Título</label>
                <input
                  id={`education-title-${entry.id}`}
                  type="text"
                  value={entry.title}
                  onChange={(e) => updateEducationField(entry.id, 'title', e.target.value)}
                  aria-invalid={Boolean(errors[`education.${index}.title`])}
                />
                {errors[`education.${index}.title`] && (
                  <span role="alert" className="AddCandidateForm-error">
                    {errors[`education.${index}.title`]}
                  </span>
                )}
              </div>
              <div className="AddCandidateForm-field">
                <label htmlFor={`education-startDate-${entry.id}`}>Fecha de inicio</label>
                <input
                  id={`education-startDate-${entry.id}`}
                  type="date"
                  value={entry.startDate}
                  onChange={(e) => updateEducationField(entry.id, 'startDate', e.target.value)}
                  aria-invalid={Boolean(errors[`education.${index}.startDate`])}
                />
                {errors[`education.${index}.startDate`] && (
                  <span role="alert" className="AddCandidateForm-error">
                    {errors[`education.${index}.startDate`]}
                  </span>
                )}
              </div>
              <div className="AddCandidateForm-field">
                <label htmlFor={`education-endDate-${entry.id}`}>Fecha de fin</label>
                <input
                  id={`education-endDate-${entry.id}`}
                  type="date"
                  value={entry.endDate}
                  onChange={(e) => updateEducationField(entry.id, 'endDate', e.target.value)}
                />
              </div>
              <button type="button" onClick={() => removeEducationRow(entry.id)}>
                Eliminar educación
              </button>
            </div>
          ))}
          <button type="button" onClick={addEducationRow}>
            Añadir educación
          </button>
        </fieldset>

        <fieldset className="AddCandidateForm-fieldset">
          <legend>Experiencia laboral</legend>
          {workExperience.map((entry, index) => (
            <div className="AddCandidateForm-row" key={entry.id}>
              <div className="AddCandidateForm-field">
                <label htmlFor={`workExperience-company-${entry.id}`}>Empresa</label>
                <input
                  id={`workExperience-company-${entry.id}`}
                  type="text"
                  value={entry.company}
                  onChange={(e) => updateWorkExperienceField(entry.id, 'company', e.target.value)}
                  aria-invalid={Boolean(errors[`workExperience.${index}.company`])}
                />
                {errors[`workExperience.${index}.company`] && (
                  <span role="alert" className="AddCandidateForm-error">
                    {errors[`workExperience.${index}.company`]}
                  </span>
                )}
              </div>
              <div className="AddCandidateForm-field">
                <label htmlFor={`workExperience-position-${entry.id}`}>Puesto</label>
                <input
                  id={`workExperience-position-${entry.id}`}
                  type="text"
                  value={entry.position}
                  onChange={(e) => updateWorkExperienceField(entry.id, 'position', e.target.value)}
                  aria-invalid={Boolean(errors[`workExperience.${index}.position`])}
                />
                {errors[`workExperience.${index}.position`] && (
                  <span role="alert" className="AddCandidateForm-error">
                    {errors[`workExperience.${index}.position`]}
                  </span>
                )}
              </div>
              <div className="AddCandidateForm-field">
                <label htmlFor={`workExperience-description-${entry.id}`}>Descripción</label>
                <textarea
                  id={`workExperience-description-${entry.id}`}
                  value={entry.description}
                  onChange={(e) => updateWorkExperienceField(entry.id, 'description', e.target.value)}
                />
              </div>
              <div className="AddCandidateForm-field">
                <label htmlFor={`workExperience-startDate-${entry.id}`}>Fecha de inicio</label>
                <input
                  id={`workExperience-startDate-${entry.id}`}
                  type="date"
                  value={entry.startDate}
                  onChange={(e) => updateWorkExperienceField(entry.id, 'startDate', e.target.value)}
                  aria-invalid={Boolean(errors[`workExperience.${index}.startDate`])}
                />
                {errors[`workExperience.${index}.startDate`] && (
                  <span role="alert" className="AddCandidateForm-error">
                    {errors[`workExperience.${index}.startDate`]}
                  </span>
                )}
              </div>
              <div className="AddCandidateForm-field">
                <label htmlFor={`workExperience-endDate-${entry.id}`}>Fecha de fin</label>
                <input
                  id={`workExperience-endDate-${entry.id}`}
                  type="date"
                  value={entry.endDate}
                  onChange={(e) => updateWorkExperienceField(entry.id, 'endDate', e.target.value)}
                />
              </div>
              <button type="button" onClick={() => removeWorkExperienceRow(entry.id)}>
                Eliminar experiencia
              </button>
            </div>
          ))}
          <button type="button" onClick={addWorkExperienceRow}>
            Añadir experiencia
          </button>
        </fieldset>

        <div className="AddCandidateForm-field">
          <label htmlFor="resume">CV (PDF o DOCX)</label>
          <input id="resume" type="file" accept=".pdf,.docx" onChange={handleFileChange} />
          {errors.resume && (
            <span role="alert" className="AddCandidateForm-error">
              {errors.resume}
            </span>
          )}
        </div>

        <div className="AddCandidateForm-actions">
          <button type="button" onClick={onClose} disabled={status === 'submitting'}>
            Cancelar
          </button>
          <button type="submit" disabled={status === 'submitting'}>
            {status === 'submitting' ? 'Enviando...' : 'Guardar candidato'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddCandidateForm;
