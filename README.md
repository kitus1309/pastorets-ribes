# Pastorets de Ribes

App web (PWA) de la colla del Ball de Pastorets de Ribes: assajos, assistència, enquestes, quotes, avisos i notificacions.

- Les dades de la colla són a Supabase i només les poden veure els membres que han entrat amb el seu codi d'invitació. Aquí no hi ha cap dada personal.
- `supabase/esquema.sql`: taules i permisos (RLS). `supabase/functions/notifica`: notificacions push.
- `config-supabase.js` i `config-google.js`: identificadors públics (no són secrets).
