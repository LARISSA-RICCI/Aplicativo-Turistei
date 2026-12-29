// eslint-disable-next-line import/no-unresolved -- import do ambiente Deno do Supabase
import { createClient } from 'npm:@supabase/supabase-js@2.99.2';
import { createDeleteAccountHandler } from './handler.ts';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (req: Request) => Response | Promise<Response>): unknown;
};

Deno.serve(
  createDeleteAccountHandler({
    getEnv: (name) => Deno.env.get(name),
    createClient: (url, key, options) => createClient(url, key, options),
  })
);
