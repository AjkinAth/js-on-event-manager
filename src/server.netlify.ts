import { AngularAppEngine, createRequestHandler } from '@angular/ssr';
import { getContext } from '@netlify/angular-runtime/app-engine.js';

const angularApp = new AngularAppEngine();

export async function netlifyAppEngineHandler(request: Request): Promise<Response> {
  const context = getContext();
  if (context && new URL(request.url).pathname.startsWith('/api/')) {
    return context.next();
  }

  return (await angularApp.handle(request, context)) ?? new Response(null, { status: 404 });
}

export const reqHandler = createRequestHandler(netlifyAppEngineHandler);
