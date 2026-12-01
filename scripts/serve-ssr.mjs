import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { join } from 'node:path';
import proxyConfig from '../proxy.conf.json' with { type: 'json' };

const app = express();
const angularApp = new AngularNodeAppEngine();
app.use(
  '/api',
  createProxyMiddleware({
    target: process.env.API_ORIGIN || proxyConfig['/api/**'].target,
    changeOrigin: true,
  }),
);
app.use(express.static(join(import.meta.dirname, '../browser'), {
  maxAge: '1y',
  index: false,
  redirect: false,
}));
app.use(async (req, res, next) => {
  const response = await angularApp.handle(req);
  if (response) return writeResponseToNodeResponse(response, res);
  next();
});

if (isMainModule(import.meta.url) || process.env.pm_id) {
  const port = process.env.PORT || 4000;
  app.listen(port, (error) => {
    if (error) throw error;
    console.log(`Event Manager is running at http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);
