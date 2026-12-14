import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import firebaseConfig from './firebase-applet-config.json';

dotenv.config();

const PORT = 3000;
const PRIVATE_UPLOAD_DIR = path.resolve(process.cwd(), 'private_uploads');
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_FILES_PER_REQUEST = 5;
const BOOTSTRAPPED_OWNER_EMAIL = 'emanueldejesus617@gmail.com';

if (!fs.existsSync(PRIVATE_UPLOAD_DIR)) {
  fs.mkdirSync(PRIVATE_UPLOAD_DIR, { recursive: true });
}

const adminApp = getApps().length
  ? getApp()
  : initializeApp({
      projectId: firebaseConfig.projectId,
    });
const adminAuth = getAuth(adminApp);

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
};

const EXT_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  pdf: 'application/pdf',
};

function matchesMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (mimeType === 'application/pdf') {
    return buffer.subarray(0, 4).toString('ascii') === '%PDF';
  }
  return false;
}

// Simple in-memory rate limiter for public upload endpoint
const uploadRateMap = new Map<string, { count: number; resetAt: number }>();
function checkUploadRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxRequests = 20;
  const entry = uploadRateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    uploadRateMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: MAX_FILES_PER_REQUEST,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TO_EXT[file.mimetype]) {
      cb(new Error('Formato de ficheiro não permitido. Utilize JPG, PNG, WEBP ou PDF.'));
      return;
    }
    cb(null, true);
  },
});

async function isActiveStaffMember(uid: string, email: string | undefined, emailVerified: boolean | undefined, idToken: string): Promise<boolean> {
  if (!emailVerified || !email) return false;
  if (email.toLowerCase() === BOOTSTRAPPED_OWNER_EMAIL) {
    return true;
  }
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseConfig.projectId,
    )}/databases/${encodeURIComponent(firebaseConfig.firestoreDatabaseId)}/documents/users/${encodeURIComponent(uid)}`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    if (!response.ok) return false;
    const data = (await response.json()) as {
      fields?: {
        active?: { booleanValue?: boolean };
        role?: { stringValue?: string };
      };
    };
    const isActive = data.fields?.active?.booleanValue === true;
    const role = data.fields?.role?.stringValue ?? '';
    return isActive && ['admin', 'analyst', 'viewer'].includes(role);
  } catch (error) {
    console.error('Staff authorization check error:', error);
    return false;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'sos-fly' });
  });

  // Public private-storage upload endpoint (stores outside static root; never publicly readable)
  app.post('/api/uploads', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkUploadRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Demasiados envios a partir deste endereço. Aguarde alguns minutos e tente novamente.',
      });
      return;
    }

    upload.array('files', MAX_FILES_PER_REQUEST)(req, res, (err: unknown) => {
      if (err) {
        const message =
          err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE'
            ? 'Cada ficheiro deve ter no máximo 5 MB.'
            : err instanceof multer.MulterError && err.code === 'LIMIT_FILE_COUNT'
              ? 'Pode anexar no máximo 5 ficheiros por pedido.'
              : err instanceof Error
                ? err.message
                : 'Erro ao processar ficheiros anexados.';
        res.status(400).json({ error: message });
        return;
      }

      // Honeypot check against automated bots
      if (typeof req.body?.website_url === 'string' && req.body.website_url.trim() !== '') {
        res.status(400).json({ error: 'Submissão rejeitada.' });
        return;
      }

      const files = (req.files as Express.Multer.File[]) || [];
      if (files.length === 0) {
        res.status(400).json({ error: 'Nenhum ficheiro válido recebido.' });
        return;
      }

      const savedFiles: Array<{
        fileName: string;
        fileType: string;
        fileSize: number;
        storagePath: string;
      }> = [];

      try {
        for (const file of files) {
          const ext = ALLOWED_MIME_TO_EXT[file.mimetype];
          if (!ext || !matchesMagicBytes(file.buffer, file.mimetype)) {
            res.status(400).json({
              error: `O ficheiro "${file.originalname}" não corresponde a um formato válido (JPG, PNG, WEBP ou PDF).`,
            });
            return;
          }

          const safeFileId = crypto.randomUUID();
          const storageName = `${safeFileId}.${ext}`;
          const resolvedPath = path.resolve(PRIVATE_UPLOAD_DIR, storageName);
          if (!resolvedPath.startsWith(PRIVATE_UPLOAD_DIR + path.sep)) {
            res.status(400).json({ error: 'Caminho de armazenamento inválido.' });
            return;
          }

          fs.writeFileSync(resolvedPath, file.buffer, { mode: 0o600 });

          const sanitizedOriginal = path
            .basename(file.originalname)
            .replace(/[^\w.\-\s()]/g, '_')
            .slice(0, 180);

          savedFiles.push({
            fileName: sanitizedOriginal || storageName,
            fileType: file.mimetype,
            fileSize: file.size,
            storagePath: storageName,
          });
        }

        res.status(201).json({ files: savedFiles });
      } catch (writeErr) {
        console.error('Upload persistence error:', writeErr);
        res.status(500).json({ error: 'Não foi possível guardar os ficheiros enviados.' });
      }
    });
  });

  // Protected private attachment access (Staff Only)
  app.get('/api/attachments/:storagePath', async (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Acesso não autorizado. Autenticação obrigatória.' });
      return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      res.status(401).json({ error: 'Token de autenticação em falta.' });
      return;
    }

    try {
      const decoded = await adminAuth.verifyIdToken(token);
      const authorized = await isActiveStaffMember(
        decoded.uid,
        decoded.email,
        decoded.email_verified,
        token,
      );
      if (!authorized) {
        res.status(403).json({ error: 'Acesso restrito a membros autorizados da equipa SOS FLY.' });
        return;
      }

      const rawStoragePath = req.params.storagePath;
      const storagePattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|pdf)$/;
      if (typeof rawStoragePath !== 'string' || !storagePattern.test(rawStoragePath)) {
        res.status(400).json({ error: 'Identificador de ficheiro inválido.' });
        return;
      }

      const resolvedPath = path.resolve(PRIVATE_UPLOAD_DIR, rawStoragePath);
      if (!resolvedPath.startsWith(PRIVATE_UPLOAD_DIR + path.sep)) {
        res.status(400).json({ error: 'Caminho de ficheiro inválido.' });
        return;
      }

      if (!fs.existsSync(resolvedPath)) {
        res.status(404).json({ error: 'Ficheiro não encontrado.' });
        return;
      }

      const ext = path.extname(rawStoragePath).slice(1);
      const mimeType = EXT_TO_MIME[ext] || 'application/octet-stream';

      res.setHeader('Content-Type', mimeType);
      res.setHeader('Cache-Control', 'private, no-store');
      res.setHeader('Content-Security-Policy', "default-src 'none'");
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.sendFile(resolvedPath);
    } catch (error) {
      console.error('Attachment verification error:', error);
      res.status(401).json({ error: 'Sessão inválida ou expirada.' });
    }
  });

  // Error handler for API routes
  app.use('/api', (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('API error:', err);
    res.status(500).json({ error: 'Erro interno do servidor.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SOS FLY server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
