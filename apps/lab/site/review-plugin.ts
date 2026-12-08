import type { Plugin } from 'vite';
import { InvalidReview, reviewStore } from './review-store.ts';
import { affectApi, serveAffectPreview } from './affect-preview.ts';

const hosts = new Set(['localhost', '127.0.0.1', '[::1]']);
const peers = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

export function localReview(): Plugin {
  const store = reviewStore();
  return {
    name: 'ring-local-review',
    apply: 'serve',
    configureServer(server) {
      const endpoint = server.config.base.replace(/\/$/, '') + '/__component-review';
      server.middlewares.use(async (req, res, next) => {
        const pathname = req.url?.split('?')[0] ?? '';
        const affect = pathname.startsWith(endpoint + '/affect/');
        const api = pathname.startsWith(endpoint + '/affect-api/');
        if (pathname !== endpoint && !affect && !api) return next();
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        const send = (code: number, data: unknown) => {
          res.statusCode = code;
          res.end(JSON.stringify(data));
        };
        try {
          const host = req.headers.host ?? '';
          if (
            !peers.has(req.socket.remoteAddress ?? '') ||
            !hosts.has(new URL('http://' + host).hostname)
          ) {
            return send(403, { error: '本机评审仅在回环地址可用。' });
          }
          if (
            req.headers.origin &&
            req.headers.origin !== 'http://' + host &&
            req.headers.origin !== 'https://' + host
          )
            return send(403, { error: '来源无效。' });
          if (affect || api) {
            if (req.headers['sec-fetch-site'] === 'cross-site')
              return send(403, { error: '仅供本机评审。' });
            if (api) {
              if (req.method !== 'GET') return send(405, { error: '不支持的操作。' });
              return send(200, await affectApi(pathname.slice((endpoint + '/affect-api/').length)));
            }
            return await serveAffectPreview(
              req,
              res,
              pathname.slice((endpoint + '/affect/').length),
            );
          }
          if (req.method === 'GET') return send(200, await store.read());
          if (req.method !== 'POST') return send(405, { error: '不支持的操作。' });
          if (!req.headers.origin || !req.headers['content-type']?.startsWith('application/json')) {
            return send(403, { error: '请在本机评审页提交。' });
          }
          const chunks: Buffer[] = [];
          let length = 0;
          for await (const chunk of req) {
            const part = Buffer.from(chunk);
            length += part.length;
            if (length > 128 * 1024) return send(413, { error: '备注过长。' });
            chunks.push(part);
          }
          await store.append(JSON.parse(Buffer.concat(chunks).toString('utf8')), 'user');
          return send(200, { saved: true });
        } catch (error) {
          if (error instanceof InvalidReview || error instanceof SyntaxError) {
            return send(400, {
              error: error instanceof InvalidReview ? error.message : '提交格式无效。',
            });
          }
          server.config.logger.error('组件评审存储失败：' + String(error));
          return send(500, { error: '本机评审文件读写失败，请重试。' });
        }
      });
    },
  };
}
