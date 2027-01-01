import fs from 'node:fs';
import path from 'node:path';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import multipart from '@fastify/multipart';
import rateLimit from '@fastify/rate-limit';
import fastifyStatic from '@fastify/static';
import { env } from './env.js';
import { MAX_UPLOAD_BYTES } from './security/upload.js';
import { attachOptionalUser } from './security/authMiddleware.js';
import { healthRoutes } from './routes/health.js';
import { authRoutes } from './routes/auth.js';
import { catalogRoutes } from './routes/catalog.js';
import { progressRoutes } from './routes/progress.js';
import { quizRoutes } from './routes/quiz.js';
import { adminRoutes } from './routes/admin.js';
import { pool } from './db/pool.js';

const app = Fastify({
  logger: {
    level: env.isProd ? 'info' : 'debug',
  },
  trustProxy: env.trustProxy,
  bodyLimit: 2 * 1024 * 1024,
});

await app.register(helmet, {
  contentSecurityPolicy: false, // Allows Vite inline zero-FOUC script & Shiki/KaTeX styles
  crossOriginEmbedderPolicy: false,
});

await app.register(cors, {
  origin: (origin, cb) => {
    if (!origin) {
      cb(null, true);
      return;
    }
    if (env.allowedOrigins.includes(origin) || !env.isProd) {
      cb(null, true);
      return;
    }
    cb(new Error('Origin tidak diizinkan oleh kebijakan CORS.'), false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
});

await app.register(cookie, {
  secret: env.SESSION_SECRET,
});

await app.register(rateLimit, {
  max: 180,
  timeWindow: '1 minute',
});

await app.register(multipart, {
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 1,
  },
});

// CSRF origin check on state-changing API requests
app.addHook('onRequest', async (request, reply) => {
  if (
    request.url.startsWith('/api/') &&
    ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)
  ) {
    const origin = request.headers.origin;
    if (origin && env.isProd && !env.allowedOrigins.includes(origin)) {
      return reply.code(403).send({ error: 'Permintaan lintas origin ditolak.' });
    }
  }
});

app.addHook('preHandler', async (request) => {
  if (request.url.startsWith('/api/')) {
    await attachOptionalUser(request);
  }
});

await app.register(healthRoutes);
await app.register(authRoutes);
await app.register(catalogRoutes);
await app.register(progressRoutes);
await app.register(quizRoutes);
await app.register(adminRoutes);

// Single-server production mode: serve apps/web/dist/ directly from Node.js
if (fs.existsSync(env.webDistDir)) {
  await app.register(fastifyStatic, {
    root: env.webDistDir,
    prefix: '/',
    decorateReply: true,
  });

  app.setNotFoundHandler((request, reply) => {
    if (request.url.startsWith('/api/')) {
      reply.code(404).send({ error: 'Endpoint API tidak ditemukan.' });
      return;
    }
    const indexPath = path.join(env.webDistDir, 'index.html');
    if (fs.existsSync(indexPath)) {
      reply.type('text/html; charset=utf-8').send(fs.readFileSync(indexPath));
      return;
    }
    reply.code(404).send({ error: 'Frontend dist belum dibangun.' });
  });
}

// Graceful shutdown
const close = async () => {
  await app.close();
  await pool.end();
  process.exit(0);
};
process.on('SIGINT', close);
process.on('SIGTERM', close);

app.listen({ port: env.PORT, host: env.HOST })
  .then((address) => {
    app.log.info(`Server StudyHub berjalan di ${address}`);
  })
  .catch((err) => {
    app.log.error(err);
    process.exit(1);
  });
