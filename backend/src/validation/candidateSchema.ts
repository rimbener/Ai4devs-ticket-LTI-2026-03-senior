import { z } from 'zod';

const PHONE_REGEX = /^[+]?[\d\s()-]{7,20}$/;

const emptyToUndefined = (value: unknown): unknown => (value === '' ? undefined : value);

export const educationSchema = z.object({
  institution: z.string().min(1, 'institution is required'),
  title: z.string().min(1, 'title is required'),
  startDate: z.coerce.date(),
  endDate: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
});

export const workExperienceSchema = z.object({
  company: z.string().min(1, 'company is required'),
  position: z.string().min(1, 'position is required'),
  description: z.preprocess(emptyToUndefined, z.string().optional()),
  startDate: z.coerce.date(),
  endDate: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
});

export const candidateSchema = z.object({
  firstName: z.string().min(1, 'firstName is required'),
  lastName: z.string().min(1, 'lastName is required'),
  email: z.string().min(1, 'email is required').email('invalid email format'),
  phone: z.preprocess(emptyToUndefined, z.string().regex(PHONE_REGEX, 'invalid phone format').optional()),
  address: z.preprocess(emptyToUndefined, z.string().optional()),
  education: z.array(educationSchema),
  workExperience: z.array(workExperienceSchema),
});

export type CandidateInput = z.infer<typeof candidateSchema>;
