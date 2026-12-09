-- Retención de datos (aviso de privacidad, sección 6) y registro de actividad.

alter table public.candidatos add column if not exists aviso_retencion_at timestamptz;

-- El candidato registra actividad al iniciar sesión (no tiene permiso de escribir estas columnas).
create or replace function public.registrar_actividad()
returns void
language sql security definer
set search_path = ''
as $$
  update public.candidatos
     set ultima_actividad_at = now(), aviso_retencion_at = null
   where id = (select auth.uid());
$$;
revoke all on function public.registrar_actividad() from public, anon;
grant execute on function public.registrar_actividad() to authenticated;

-- Candidatos inactivos con un proceso de selección abierto no se avisan ni se eliminan.
create or replace function public.candidato_en_proceso(cid uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.postulaciones p join public.vacantes v on v.id = p.vacante_id
     where p.candidato_id = cid
       and p.etapa in ('recibida', 'en_revision', 'entrevista', 'finalista')
       and v.estatus in ('publicada', 'pausada', 'en_aprobacion')
  )
$$;
revoke all on function public.candidato_en_proceso(uuid) from public, anon, authenticated;
grant execute on function public.candidato_en_proceso(uuid) to service_role;
