// Entrypoint del Worker (wrangler.jsonc > main). El `fetch` es el del adapter de
// Astro, sin cambios: sirve el sitio, /api y /admin. Se le suma `scheduled` para
// la tarea diaria del cron (src/lib/tareaDiaria.ts).
import { handle } from '@astrojs/cloudflare/handler';
import { auditar } from './lib/consultas';
import { borrarVencidos, resumenDiario } from './lib/tareaDiaria';

export default {
  fetch: handle,
  async scheduled(_evento, env, ctx) {
    ctx.waitUntil(
      (async () => {
        // Cada paso por separado: si falla el mail, el borrado igual corre.
        try {
          if (env.ARCHIVOS) await borrarVencidos(env.DB, env.ARCHIVOS);
        } catch (e) {
          console.error('[tarea diaria] borrado:', e);
          await auditar(env.DB, 'sistema', 'tarea_fallida', 'borrado', { error: String(e) }).catch(() => {});
        }
        try {
          if (env.EMAIL) await resumenDiario(env.DB, env.EMAIL);
        } catch (e) {
          console.error('[tarea diaria] resumen:', e);
          await auditar(env.DB, 'sistema', 'tarea_fallida', 'resumen', { error: String(e) }).catch(() => {});
        }
      })(),
    );
  },
} satisfies ExportedHandler<Env>;
