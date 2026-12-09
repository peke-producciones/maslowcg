-- =====================================================================
-- Maslow Consulting Group — esquema inicial
-- Bolsa de empleo, portal de reclutamiento y contenido del sitio.
-- Todas las tablas tienen Row Level Security (RLS).
-- =====================================================================

create extension if not exists unaccent with schema extensions;

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
create type public.rol_usuario as enum ('candidato', 'reclutador', 'admin');
create type public.tipo_vacante as enum ('practicas', 'servicio_social', 'empleo');
create type public.modalidad as enum ('presencial', 'hibrido', 'remoto');
create type public.estatus_vacante as enum ('borrador', 'en_aprobacion', 'publicada', 'pausada', 'cerrada', 'archivada');
create type public.etapa_postulacion as enum ('recibida', 'en_revision', 'entrevista', 'finalista', 'contratado', 'descartado');
create type public.tipo_evento as enum ('vista_vacante', 'postulacion_iniciada', 'postulacion_enviada');

-- Quita acentos de forma "inmutable" para índices de búsqueda.
create or replace function public.f_unaccent(texto text)
returns text
language sql immutable parallel safe strict
set search_path = ''
as $$ select extensions.unaccent('extensions.unaccent'::regdictionary, texto) $$;

-- Une un arreglo de texto (inmutable para índices y columnas generadas).
create or replace function public.f_unir(arr text[])
returns text
language sql immutable parallel safe
set search_path = ''
as $$ select coalesce(pg_catalog.array_to_string(arr, ' '), '') $$;

-- Mantiene updated_at al día.
create or replace function public.tocar_updated_at()
returns trigger language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- Perfiles (1:1 con auth.users)
-- ---------------------------------------------------------------------
create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  rol public.rol_usuario not null default 'candidato',
  nombre text not null default '',
  apellidos text not null default '',
  correo text not null,
  telefono text,
  whatsapp text,
  puesto text,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index perfiles_rol_idx on public.perfiles (rol);
create trigger perfiles_updated before update on public.perfiles
  for each row execute function public.tocar_updated_at();

-- Funciones de rol (security definer: evitan recursión de RLS).
create or replace function public.mi_rol()
returns public.rol_usuario
language sql stable security definer
set search_path = ''
as $$
  select p.rol from public.perfiles p where p.id = (select auth.uid()) and p.activo
$$;

create or replace function public.es_staff()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select coalesce((select p.rol in ('reclutador', 'admin') from public.perfiles p
                   where p.id = (select auth.uid()) and p.activo), false)
$$;

create or replace function public.es_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select coalesce((select p.rol = 'admin' from public.perfiles p
                   where p.id = (select auth.uid()) and p.activo), false)
$$;

-- ---------------------------------------------------------------------
-- Candidatos
-- ---------------------------------------------------------------------
create table public.candidatos (
  id uuid primary key references public.perfiles (id) on delete cascade,
  fecha_nacimiento date,
  nivel_estudios text,              -- bachillerato, tecnico, licenciatura, posgrado
  carrera text,
  semestre smallint check (semestre between 1 and 14),
  universidad text,
  idiomas jsonb not null default '[]'::jsonb,   -- [{ "idioma": "Inglés", "nivel": "Intermedio" }]
  habilidades text[] not null default '{}',
  busca public.tipo_vacante[] not null default '{}',
  modalidades public.modalidad[] not null default '{}',
  ciudad text,
  estado text,
  linkedin_url text,
  presentacion text check (char_length(presentacion) <= 1200),
  foto_path text,
  cv_path text,
  cv_nombre text,
  cv_actualizado_at timestamptz,
  consentimiento_at timestamptz,
  consentimiento_version text,
  ultima_actividad_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger candidatos_updated before update on public.candidatos
  for each row execute function public.tocar_updated_at();
create index candidatos_busqueda_idx on public.candidatos using gin (
  to_tsvector('spanish', public.f_unaccent(
    coalesce(carrera, '') || ' ' || coalesce(universidad, '') || ' ' ||
    coalesce(ciudad, '') || ' ' || public.f_unir(habilidades)))
);

-- Alta automática de perfil al registrarse (siempre como candidato;
-- el equipo de Maslow se promueve con el script de equipo).
create or replace function public.alta_usuario()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  insert into public.perfiles (id, correo, nombre, apellidos)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'nombre', new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'apellidos', '')
  );
  insert into public.candidatos (id, consentimiento_at, consentimiento_version)
  values (
    new.id,
    case when new.raw_user_meta_data ? 'consentimiento_version' then now() end,
    new.raw_user_meta_data ->> 'consentimiento_version'
  );
  return new;
end $$;

create trigger al_crear_usuario after insert on auth.users
  for each row execute function public.alta_usuario();

-- Mantiene el correo del perfil sincronizado.
create or replace function public.sincronizar_correo()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  if new.email is distinct from old.email then
    update public.perfiles set correo = new.email where id = new.id;
  end if;
  return new;
end $$;

create trigger al_cambiar_correo after update of email on auth.users
  for each row execute function public.sincronizar_correo();

-- ---------------------------------------------------------------------
-- Catálogos y ajustes
-- ---------------------------------------------------------------------
create table public.areas (
  id smallint generated always as identity primary key,
  nombre text not null unique,
  slug text not null unique,
  orden smallint not null default 0
);

create table public.ajustes (
  clave text primary key,
  valor jsonb not null,
  descripcion text,
  updated_at timestamptz not null default now()
);

insert into public.ajustes (clave, valor, descripcion) values
  ('limite_vacantes_activas', '20', 'Máximo de vacantes publicadas al mismo tiempo.'),
  ('requiere_aprobacion', 'false', 'Si es true, las vacantes de reclutadoras pasan por "En aprobación" antes de publicarse.'),
  ('retencion_meses', '24', 'Meses sin actividad tras los cuales se eliminan CV y datos del candidato.');

-- ---------------------------------------------------------------------
-- Vacantes
-- ---------------------------------------------------------------------
create table public.vacantes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  titulo text not null check (char_length(titulo) between 4 and 120),
  area_id smallint references public.areas (id),
  tipo public.tipo_vacante not null,
  modalidad public.modalidad not null default 'presencial',
  ciudad text not null,
  estado text not null default 'Nuevo León',
  horario text,
  apoyo_min integer check (apoyo_min >= 0),
  apoyo_max integer check (apoyo_max >= 0),
  apoyo_a_convenir boolean not null default false,
  descripcion_empresa text not null default 'Empresa líder en su sector',
  resumen text,
  actividades text,
  requisitos text,
  prestaciones text,
  carreras text[] not null default '{}',
  vacantes_disponibles smallint not null default 1 check (vacantes_disponibles > 0),
  reclutador_id uuid references public.perfiles (id) on delete set null,
  estatus public.estatus_vacante not null default 'borrador',
  publicada_at timestamptz,
  cerrada_at timestamptz,
  vence_at date,
  legacy_id integer unique,          -- id del portal anterior (job_details.php?id=N)
  es_demo boolean not null default false,
  creada_por uuid references public.perfiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint apoyo_rango check (apoyo_min is null or apoyo_max is null or apoyo_max >= apoyo_min),
  busqueda tsvector generated always as (
    setweight(to_tsvector('spanish', public.f_unaccent(coalesce(titulo, ''))), 'A') ||
    setweight(to_tsvector('spanish', public.f_unaccent(coalesce(resumen, '') || ' ' || public.f_unir(carreras))), 'B') ||
    setweight(to_tsvector('spanish', public.f_unaccent(coalesce(actividades, '') || ' ' || coalesce(requisitos, '') || ' ' || coalesce(ciudad, ''))), 'C')
  ) stored
);
create index vacantes_estatus_idx on public.vacantes (estatus, publicada_at desc);
create index vacantes_reclutador_idx on public.vacantes (reclutador_id);
create index vacantes_busqueda_idx on public.vacantes using gin (busqueda);
create trigger vacantes_updated before update on public.vacantes
  for each row execute function public.tocar_updated_at();

-- Datos internos: NUNCA se publican.
create table public.vacantes_privado (
  vacante_id uuid primary key references public.vacantes (id) on delete cascade,
  empresa_cliente text,
  contacto_nombre text,
  contacto_correo text,
  contacto_telefono text,
  notas text,
  fecha_objetivo date,
  updated_at timestamptz not null default now()
);
create trigger vacantes_privado_updated before update on public.vacantes_privado
  for each row execute function public.tocar_updated_at();

-- Reglas al cambiar el estatus: fechas, aprobación y tope de vacantes activas.
create or replace function public.reglas_estatus_vacante()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  limite integer;
  activas integer;
  requiere boolean;
begin
  if new.estatus = 'publicada' and (tg_op = 'INSERT' or old.estatus is distinct from 'publicada') then
    select coalesce((valor)::text::boolean, false) into requiere from public.ajustes where clave = 'requiere_aprobacion';
    if requiere and not public.es_admin() and (select auth.uid()) is not null then
      raise exception 'Esta vacante requiere aprobación de un administrador antes de publicarse.'
        using errcode = 'P0001';
    end if;
    select coalesce((valor)::text::integer, 20) into limite from public.ajustes where clave = 'limite_vacantes_activas';
    select count(*) into activas from public.vacantes where estatus = 'publicada' and id <> new.id and not es_demo;
    if not new.es_demo and activas >= limite then
      raise exception 'Se alcanzó el límite de % vacantes publicadas. Pause o cierre alguna antes de publicar otra.', limite
        using errcode = 'P0001';
    end if;
    if new.publicada_at is null or (tg_op = 'UPDATE' and old.estatus in ('cerrada', 'archivada')) then
      new.publicada_at = now();
    end if;
    new.cerrada_at = null;
  end if;
  if new.estatus in ('cerrada', 'archivada') and (tg_op = 'INSERT' or old.estatus not in ('cerrada', 'archivada')) then
    new.cerrada_at = now();
  end if;
  return new;
end $$;

create trigger vacantes_reglas_estatus before insert or update of estatus on public.vacantes
  for each row execute function public.reglas_estatus_vacante();

-- ---------------------------------------------------------------------
-- Postulaciones
-- ---------------------------------------------------------------------
create table public.postulaciones (
  id uuid primary key default gen_random_uuid(),
  vacante_id uuid not null references public.vacantes (id) on delete cascade,
  candidato_id uuid not null references public.candidatos (id) on delete cascade,
  etapa public.etapa_postulacion not null default 'recibida',
  mensaje text check (char_length(mensaje) <= 1000),
  cv_path text,
  fuente text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  consentimiento_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (vacante_id, candidato_id)
);
create index postulaciones_vacante_idx on public.postulaciones (vacante_id, etapa);
create index postulaciones_candidato_idx on public.postulaciones (candidato_id);
create trigger postulaciones_updated before update on public.postulaciones
  for each row execute function public.tocar_updated_at();

create table public.historial_etapas (
  id bigint generated always as identity primary key,
  postulacion_id uuid not null references public.postulaciones (id) on delete cascade,
  de public.etapa_postulacion,
  a public.etapa_postulacion not null,
  autor_id uuid references public.perfiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index historial_postulacion_idx on public.historial_etapas (postulacion_id);

create or replace function public.registrar_etapa()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.historial_etapas (postulacion_id, de, a, autor_id)
    values (new.id, null, new.etapa, (select auth.uid()));
  elsif new.etapa is distinct from old.etapa then
    insert into public.historial_etapas (postulacion_id, de, a, autor_id)
    values (new.id, old.etapa, new.etapa, (select auth.uid()));
  end if;
  return new;
end $$;

create trigger postulaciones_etapa after insert or update of etapa on public.postulaciones
  for each row execute function public.registrar_etapa();

create table public.notas_postulacion (
  id uuid primary key default gen_random_uuid(),
  postulacion_id uuid not null references public.postulaciones (id) on delete cascade,
  autor_id uuid references public.perfiles (id) on delete set null default auth.uid(),
  texto text not null check (char_length(texto) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index notas_postulacion_idx on public.notas_postulacion (postulacion_id);

create table public.etiquetas_postulacion (
  postulacion_id uuid not null references public.postulaciones (id) on delete cascade,
  etiqueta text not null check (char_length(etiqueta) between 1 and 40),
  autor_id uuid references public.perfiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  primary key (postulacion_id, etiqueta)
);

-- ¿La postulación pertenece a una vacante que el usuario puede gestionar?
create or replace function public.gestiona_vacante(vid uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select public.es_admin() or exists (
    select 1 from public.vacantes v
    where v.id = vid and v.reclutador_id = (select auth.uid()) and public.es_staff()
  )
$$;

create or replace function public.gestiona_postulacion(pid uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.postulaciones p where p.id = pid and public.gestiona_vacante(p.vacante_id)
  )
$$;

-- Funciones auxiliares (security definer) para evitar recursión entre políticas.
create or replace function public.vacante_publicada(vid uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.vacantes v where v.id = vid and v.estatus = 'publicada')
$$;

-- ---------------------------------------------------------------------
-- Favoritos y alertas
-- ---------------------------------------------------------------------
create table public.favoritos (
  candidato_id uuid not null references public.candidatos (id) on delete cascade,
  vacante_id uuid not null references public.vacantes (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (candidato_id, vacante_id)
);

create table public.alertas (
  id uuid primary key default gen_random_uuid(),
  candidato_id uuid not null references public.candidatos (id) on delete cascade,
  nombre text not null default 'Mi alerta',
  texto text,
  areas smallint[] not null default '{}',
  ciudades text[] not null default '{}',
  tipos public.tipo_vacante[] not null default '{}',
  modalidades public.modalidad[] not null default '{}',
  frecuencia text not null default 'semanal' check (frecuencia in ('diaria', 'semanal')),
  activa boolean not null default true,
  ultima_enviada_at timestamptz,
  created_at timestamptz not null default now()
);
create index alertas_candidato_idx on public.alertas (candidato_id);

-- ---------------------------------------------------------------------
-- Correos
-- ---------------------------------------------------------------------
create table public.plantillas_correo (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  asunto text not null,
  cuerpo text not null,     -- admite {{nombre}}, {{vacante}}, {{reclutador}}, {{whatsapp}}
  etapa public.etapa_postulacion,
  activa boolean not null default true,
  creada_por uuid references public.perfiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger plantillas_updated before update on public.plantillas_correo
  for each row execute function public.tocar_updated_at();

create table public.correos (
  id uuid primary key default gen_random_uuid(),
  para text not null,
  asunto text not null,
  tipo text not null,                 -- plantilla, confirmacion_postulacion, alerta, contacto, sistema
  plantilla_id uuid references public.plantillas_correo (id) on delete set null,
  postulacion_id uuid references public.postulaciones (id) on delete set null,
  enviado_por uuid references public.perfiles (id) on delete set null,
  estado text not null default 'enviado' check (estado in ('enviado', 'simulado', 'error')),
  proveedor_id text,
  error text,
  created_at timestamptz not null default now()
);
create index correos_postulacion_idx on public.correos (postulacion_id);

-- ---------------------------------------------------------------------
-- Eventos de analítica (sin IP ni datos personales)
-- ---------------------------------------------------------------------
create table public.eventos (
  id bigint generated always as identity primary key,
  tipo public.tipo_evento not null,
  vacante_id uuid references public.vacantes (id) on delete cascade,
  fuente text not null default 'directo',
  utm_source text,
  utm_medium text,
  utm_campaign text,
  referente text,
  visitante text,
  created_at timestamptz not null default now()
);
create index eventos_vacante_idx on public.eventos (vacante_id, tipo, created_at);
create index eventos_fecha_idx on public.eventos (created_at);

-- ---------------------------------------------------------------------
-- Contacto / cotizaciones
-- ---------------------------------------------------------------------
create table public.contactos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  empresa text,
  correo text not null,
  telefono text,
  ciudad text,
  servicio text,
  mensaje text not null check (char_length(mensaje) <= 3000),
  consentimiento_at timestamptz not null default now(),
  atendido boolean not null default false,
  atendido_por uuid references public.perfiles (id) on delete set null,
  notas text,
  utm_source text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Contenido editable: blog y textos del sitio
-- ---------------------------------------------------------------------
create table public.articulos (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  titulo text not null,
  resumen text,
  contenido text not null default '',     -- Markdown
  autor text,
  autor_cargo text,
  imagen_url text,
  imagen_alt text,
  categoria text,
  publicado boolean not null default false,
  publicado_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger articulos_updated before update on public.articulos
  for each row execute function public.tocar_updated_at();

create table public.contenido_sitio (
  clave text primary key,
  valor text not null,
  descripcion text,
  actualizado_por uuid references public.perfiles (id) on delete set null default auth.uid(),
  updated_at timestamptz not null default now()
);
create trigger contenido_updated before update on public.contenido_sitio
  for each row execute function public.tocar_updated_at();

-- ---------------------------------------------------------------------
-- Bitácora (solo escritura por triggers)
-- ---------------------------------------------------------------------
create table public.bitacora (
  id bigint generated always as identity primary key,
  actor_id uuid references public.perfiles (id) on delete set null,
  accion text not null,
  entidad text not null,
  entidad_id text,
  detalle jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index bitacora_fecha_idx on public.bitacora (created_at desc);

create or replace function public.registrar_bitacora()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  fila jsonb;
  previa jsonb;
  cambios jsonb := '{}'::jsonb;
  k text;
  accion text;
  resumen jsonb := '{}'::jsonb;
begin
  if (select auth.uid()) is null then
    -- Cambios hechos por el sistema (scripts, importaciones) también se registran.
    null;
  end if;
  fila := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  previa := case when tg_op = 'UPDATE' then to_jsonb(old) else null end;

  if tg_op = 'UPDATE' then
    for k in select jsonb_object_keys(fila) loop
      if k not in ('updated_at', 'busqueda') and fila -> k is distinct from previa -> k then
        cambios := cambios || jsonb_build_object(k, jsonb_build_object('de', previa -> k, 'a', fila -> k));
      end if;
    end loop;
    if cambios = '{}'::jsonb then
      return null;
    end if;
  end if;

  accion := lower(tg_op);
  if tg_table_name = 'vacantes' then
    resumen := jsonb_build_object('titulo', fila ->> 'titulo');
    if tg_op = 'UPDATE' and cambios ? 'estatus' then
      accion := 'estatus:' || (fila ->> 'estatus');
    end if;
  elsif tg_table_name = 'postulaciones' then
    resumen := jsonb_build_object('vacante_id', fila ->> 'vacante_id');
    if tg_op = 'UPDATE' and cambios ? 'etapa' then
      accion := 'etapa:' || (fila ->> 'etapa');
      cambios := jsonb_build_object('etapa', cambios -> 'etapa');
    end if;
  elsif tg_table_name = 'perfiles' then
    resumen := jsonb_build_object('correo', fila ->> 'correo');
    -- Solo interesan cambios de rol o de estado activo.
    if tg_op = 'UPDATE' then
      cambios := (select coalesce(jsonb_object_agg(key, value), '{}'::jsonb)
                  from jsonb_each(cambios) where key in ('rol', 'activo'));
      if cambios = '{}'::jsonb then return null; end if;
    elsif tg_op = 'INSERT' then
      return null;
    end if;
  elsif tg_table_name = 'articulos' then
    resumen := jsonb_build_object('titulo', fila ->> 'titulo');
  elsif tg_table_name = 'vacantes_privado' then
    -- No copiar los datos del cliente a la bitácora: solo qué campos cambiaron.
    cambios := (select coalesce(jsonb_agg(key), '[]'::jsonb) from jsonb_object_keys(cambios) key);
  end if;

  insert into public.bitacora (actor_id, accion, entidad, entidad_id, detalle)
  values (
    (select auth.uid()),
    accion,
    tg_table_name,
    coalesce(fila ->> 'id', fila ->> 'vacante_id', fila ->> 'clave'),
    resumen || case when tg_op = 'UPDATE' then jsonb_build_object('cambios', cambios) else '{}'::jsonb end
  );
  return null;
end $$;

create trigger bitacora_vacantes after insert or update or delete on public.vacantes
  for each row execute function public.registrar_bitacora();
create trigger bitacora_vacantes_privado after update on public.vacantes_privado
  for each row execute function public.registrar_bitacora();
create trigger bitacora_postulaciones after update of etapa on public.postulaciones
  for each row execute function public.registrar_bitacora();
create trigger bitacora_perfiles after update on public.perfiles
  for each row execute function public.registrar_bitacora();
create trigger bitacora_articulos after insert or update or delete on public.articulos
  for each row execute function public.registrar_bitacora();
create trigger bitacora_contenido after update on public.contenido_sitio
  for each row execute function public.registrar_bitacora();

-- ---------------------------------------------------------------------
-- Rate limiting (solo lo usa el servidor con la llave de servicio)
-- ---------------------------------------------------------------------
create table public.rate_limits (
  clave text not null,
  ventana timestamptz not null,
  conteo integer not null default 0,
  primary key (clave, ventana)
);

create or replace function public.consumir_rate_limit(p_clave text, p_maximo integer, p_ventana_segundos integer)
returns boolean
language plpgsql security definer
set search_path = ''
as $$
declare
  inicio timestamptz := to_timestamp(floor(extract(epoch from now()) / p_ventana_segundos) * p_ventana_segundos);
  actual integer;
begin
  insert into public.rate_limits (clave, ventana, conteo)
  values (p_clave, inicio, 1)
  on conflict (clave, ventana) do update set conteo = public.rate_limits.conteo + 1
  returning conteo into actual;
  -- Limpieza oportunista de ventanas viejas.
  if random() < 0.01 then
    delete from public.rate_limits where ventana < now() - interval '1 day';
  end if;
  return actual <= p_maximo;
end $$;

revoke all on function public.consumir_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consumir_rate_limit(text, integer, integer) to service_role;

-- ---------------------------------------------------------------------
-- Vista pública de vacantes (solo publicadas y solo campos públicos)
-- ---------------------------------------------------------------------
create view public.vacantes_publicas
with (security_barrier = true)
as
select
  v.id, v.slug, v.titulo, v.tipo, v.modalidad, v.ciudad, v.estado, v.horario,
  v.apoyo_min, v.apoyo_max, v.apoyo_a_convenir, v.descripcion_empresa, v.resumen,
  v.actividades, v.requisitos, v.prestaciones, v.carreras, v.vacantes_disponibles,
  v.publicada_at, v.vence_at, v.legacy_id, v.es_demo, v.busqueda, v.estatus, v.updated_at,
  v.area_id, a.nombre as area_nombre, a.slug as area_slug,
  r.id as reclutador_id,
  nullif(trim(r.nombre || ' ' || r.apellidos), '') as reclutador_nombre,
  r.whatsapp as reclutador_whatsapp,
  r.correo as reclutador_correo
from public.vacantes v
left join public.areas a on a.id = v.area_id
left join public.perfiles r on r.id = v.reclutador_id and r.rol in ('reclutador', 'admin')
where v.estatus = 'publicada';

comment on view public.vacantes_publicas is
  'Vacantes publicadas con los únicos campos que pueden verse en público. Nunca incluye datos de vacantes_privado.';

-- Página "vacante no disponible": permite resolver slug y legacy_id de vacantes cerradas
-- sin exponer su contenido.
create or replace function public.resolver_vacante(p_slug text default null, p_legacy integer default null)
returns table (slug text, titulo text, estatus public.estatus_vacante, area_id smallint, ciudad text)
language sql stable security definer
set search_path = ''
as $$
  select v.slug, v.titulo, v.estatus, v.area_id, v.ciudad
  from public.vacantes v
  where (p_slug is not null and v.slug = p_slug)
     or (p_legacy is not null and v.legacy_id = p_legacy)
  limit 1
$$;

create or replace function public.candidato_relacionado(vid uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.postulaciones p where p.vacante_id = vid and p.candidato_id = (select auth.uid()))
      or exists (select 1 from public.favoritos f where f.vacante_id = vid and f.candidato_id = (select auth.uid()))
$$;

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.perfiles enable row level security;
alter table public.candidatos enable row level security;
alter table public.areas enable row level security;
alter table public.ajustes enable row level security;
alter table public.vacantes enable row level security;
alter table public.vacantes_privado enable row level security;
alter table public.postulaciones enable row level security;
alter table public.historial_etapas enable row level security;
alter table public.notas_postulacion enable row level security;
alter table public.etiquetas_postulacion enable row level security;
alter table public.favoritos enable row level security;
alter table public.alertas enable row level security;
alter table public.plantillas_correo enable row level security;
alter table public.correos enable row level security;
alter table public.eventos enable row level security;
alter table public.contactos enable row level security;
alter table public.articulos enable row level security;
alter table public.contenido_sitio enable row level security;
alter table public.bitacora enable row level security;
alter table public.rate_limits enable row level security;

-- Perfiles: cada quien ve el suyo; el staff ve todos. Solo se editan columnas seguras.
create policy "perfiles: ver propio o staff" on public.perfiles for select to authenticated
  using (id = (select auth.uid()) or public.es_staff());
create policy "perfiles: editar propio" on public.perfiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
revoke update on public.perfiles from authenticated, anon;
grant update (nombre, apellidos, telefono, whatsapp) on public.perfiles to authenticated;

-- Candidatos
create policy "candidatos: ver propio o staff" on public.candidatos for select to authenticated
  using (id = (select auth.uid()) or public.es_staff());
create policy "candidatos: editar propio" on public.candidatos for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
revoke update on public.candidatos from authenticated, anon;
grant update (fecha_nacimiento, nivel_estudios, carrera, semestre, universidad, idiomas, habilidades,
  busca, modalidades, ciudad, estado, linkedin_url, presentacion, foto_path, cv_path, cv_nombre,
  cv_actualizado_at, consentimiento_at, consentimiento_version, ultima_actividad_at)
  on public.candidatos to authenticated;

-- Catálogos
create policy "areas: lectura pública" on public.areas for select to anon, authenticated using (true);
create policy "areas: admin escribe" on public.areas for all to authenticated
  using (public.es_admin()) with check (public.es_admin());
create policy "ajustes: staff lee" on public.ajustes for select to authenticated using (public.es_staff());
create policy "ajustes: admin escribe" on public.ajustes for update to authenticated
  using (public.es_admin()) with check (public.es_admin());

-- Vacantes
create policy "vacantes: publicadas visibles" on public.vacantes for select to anon, authenticated
  using (estatus = 'publicada');
create policy "vacantes: staff ve todas" on public.vacantes for select to authenticated
  using (public.es_staff());
create policy "vacantes: candidato ve donde se postuló o guardó" on public.vacantes for select to authenticated
  using (public.candidato_relacionado(id));
create policy "vacantes: staff crea" on public.vacantes for insert to authenticated
  with check (public.es_staff() and (public.es_admin() or reclutador_id = (select auth.uid())));
create policy "vacantes: responsable o admin edita" on public.vacantes for update to authenticated
  using (public.gestiona_vacante(id))
  with check (public.es_admin() or reclutador_id = (select auth.uid()));
create policy "vacantes: admin borra" on public.vacantes for delete to authenticated
  using (public.es_admin());

create policy "vacantes_privado: responsable o admin" on public.vacantes_privado for all to authenticated
  using (public.gestiona_vacante(vacante_id)) with check (public.gestiona_vacante(vacante_id));

-- Postulaciones
create policy "postulaciones: candidato ve las suyas" on public.postulaciones for select to authenticated
  using (candidato_id = (select auth.uid()));
create policy "postulaciones: responsable o admin" on public.postulaciones for select to authenticated
  using (public.gestiona_vacante(vacante_id));
create policy "postulaciones: candidato se postula" on public.postulaciones for insert to authenticated
  with check (
    candidato_id = (select auth.uid())
    and public.mi_rol() = 'candidato'
    and public.vacante_publicada(vacante_id)
  );
create policy "postulaciones: responsable cambia etapa" on public.postulaciones for update to authenticated
  using (public.gestiona_vacante(vacante_id)) with check (public.gestiona_vacante(vacante_id));
revoke update on public.postulaciones from authenticated, anon;
grant update (etapa) on public.postulaciones to authenticated;
create policy "postulaciones: candidato retira" on public.postulaciones for delete to authenticated
  using (candidato_id = (select auth.uid()) and etapa = 'recibida');

create policy "historial: responsable o admin" on public.historial_etapas for select to authenticated
  using (public.gestiona_postulacion(postulacion_id));

create policy "notas: responsable o admin" on public.notas_postulacion for all to authenticated
  using (public.gestiona_postulacion(postulacion_id))
  with check (public.gestiona_postulacion(postulacion_id) and autor_id = (select auth.uid()));

create policy "etiquetas: responsable o admin" on public.etiquetas_postulacion for all to authenticated
  using (public.gestiona_postulacion(postulacion_id))
  with check (public.gestiona_postulacion(postulacion_id));

-- Favoritos y alertas: solo el dueño
create policy "favoritos: dueño" on public.favoritos for all to authenticated
  using (candidato_id = (select auth.uid())) with check (candidato_id = (select auth.uid()));
create policy "alertas: dueño" on public.alertas for all to authenticated
  using (candidato_id = (select auth.uid())) with check (candidato_id = (select auth.uid()));

-- Correos
create policy "plantillas: staff" on public.plantillas_correo for all to authenticated
  using (public.es_staff()) with check (public.es_staff());
create policy "correos: staff ve" on public.correos for select to authenticated
  using (public.es_admin() or enviado_por = (select auth.uid())
         or (postulacion_id is not null and public.gestiona_postulacion(postulacion_id)));

-- Eventos: se insertan desde el servidor; el staff los consulta.
create policy "eventos: staff ve" on public.eventos for select to authenticated using (public.es_staff());

-- Contactos: se insertan desde el servidor; el staff los atiende.
create policy "contactos: staff ve" on public.contactos for select to authenticated using (public.es_staff());
create policy "contactos: staff actualiza" on public.contactos for update to authenticated
  using (public.es_staff()) with check (public.es_staff());

-- Contenido
create policy "articulos: publicados visibles" on public.articulos for select to anon, authenticated
  using (publicado);
create policy "articulos: admin" on public.articulos for all to authenticated
  using (public.es_admin()) with check (public.es_admin());
create policy "contenido: lectura pública" on public.contenido_sitio for select to anon, authenticated using (true);
create policy "contenido: admin escribe" on public.contenido_sitio for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

-- Bitácora: solo admin lee; nadie escribe directamente.
create policy "bitacora: admin lee" on public.bitacora for select to authenticated using (public.es_admin());

-- rate_limits: sin políticas → solo service_role.

-- Vista pública
grant select on public.vacantes_publicas to anon, authenticated;
grant execute on function public.resolver_vacante(text, integer) to anon, authenticated;

-- =====================================================================
-- Storage
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('cvs', 'cvs', false, 5242880, array['application/pdf']),
  ('fotos', 'fotos', false, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('publico', 'publico', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'])
on conflict (id) do nothing;

create policy "cvs/fotos: dueño lee" on storage.objects for select to authenticated
  using (bucket_id in ('cvs', 'fotos') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "cvs/fotos: staff lee" on storage.objects for select to authenticated
  using (bucket_id in ('cvs', 'fotos') and public.es_staff());
create policy "cvs/fotos: dueño sube" on storage.objects for insert to authenticated
  with check (bucket_id in ('cvs', 'fotos') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "cvs/fotos: dueño reemplaza" on storage.objects for update to authenticated
  using (bucket_id in ('cvs', 'fotos') and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id in ('cvs', 'fotos') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "cvs/fotos: dueño borra" on storage.objects for delete to authenticated
  using (bucket_id in ('cvs', 'fotos') and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "publico: admin escribe" on storage.objects for insert to authenticated
  with check (bucket_id = 'publico' and public.es_admin());
create policy "publico: admin actualiza" on storage.objects for update to authenticated
  using (bucket_id = 'publico' and public.es_admin());
create policy "publico: admin borra" on storage.objects for delete to authenticated
  using (bucket_id = 'publico' and public.es_admin());
