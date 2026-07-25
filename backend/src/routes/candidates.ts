import fs from 'fs/promises';
import { Router, Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { prisma } from '../lib/prisma';
import { candidateSchema } from '../validation/candidateSchema';
import { InvalidFileTypeError, resumeUpload } from '../middleware/upload';
import multer from 'multer';

export const candidatesRouter = Router();

async function removeUploadedFile(filePath: string): Promise<void> {
  try {
    await fs.unlink(filePath);
  } catch {
    // best-effort cleanup, ignore errors
  }
}

function formatZodErrors(error: ZodError): Record<string, string> {
  const details: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'root';
    if (!details[key]) {
      details[key] = issue.message;
    }
  }
  return details;
}

function parseJsonArrayField(rawValue: unknown): unknown[] {
  if (rawValue === undefined || rawValue === null || rawValue === '') {
    return [];
  }
  if (Array.isArray(rawValue)) {
    return rawValue;
  }
  if (typeof rawValue === 'string') {
    return JSON.parse(rawValue);
  }
  throw new Error('INVALID_JSON_FIELD');
}

candidatesRouter.post(
  '/',
  (req: Request, res: Response, next: NextFunction) => {
    resumeUpload(req, res, (err: unknown) => {
      if (err instanceof InvalidFileTypeError) {
        res.status(400).json({ error: 'Invalid file type. Only PDF and DOCX files are allowed.' });
        return;
      }
      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({ error: 'File exceeds the 1MB size limit.' });
        return;
      }
      if (err) {
        next(err);
        return;
      }
      next();
    });
  },
  async (req: Request, res: Response) => {
    let education: unknown[];
    let workExperience: unknown[];
    try {
      education = parseJsonArrayField(req.body.education);
      workExperience = parseJsonArrayField(req.body.workExperience);
    } catch {
      if (req.file) await removeUploadedFile(req.file.path);
      res.status(400).json({ error: 'education and workExperience must be valid JSON arrays' });
      return;
    }

    const parseResult = candidateSchema.safeParse({
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      email: req.body.email,
      phone: req.body.phone,
      address: req.body.address,
      education,
      workExperience,
    });

    if (!parseResult.success) {
      if (req.file) await removeUploadedFile(req.file.path);
      res.status(400).json({ error: 'Validation failed', details: formatZodErrors(parseResult.error) });
      return;
    }

    const data = parseResult.data;

    try {
      const candidate = await prisma.$transaction(async (tx) => {
        return tx.candidate.create({
          data: {
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            phone: data.phone,
            address: data.address,
            education: { create: data.education },
            workExperience: { create: data.workExperience },
            ...(req.file
              ? {
                  resumes: {
                    create: {
                      fileName: req.file.originalname,
                      filePath: req.file.filename,
                      mimeType: req.file.mimetype,
                    },
                  },
                }
              : {}),
          },
          include: { education: true, workExperience: true, resumes: true },
        });
      });

      res.status(201).json(candidate);
    } catch (error) {
      if (req.file) await removeUploadedFile(req.file.path);

      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        res.status(409).json({ error: 'A candidate with this email already exists.' });
        return;
      }

      console.error('Error creating candidate:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },
);
