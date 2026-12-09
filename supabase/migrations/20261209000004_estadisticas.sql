-- Estadísticas del portal: todo se agrega en la base de datos y regresa un solo JSON.
-- Fechas en hora de Monterrey. Solo staff.

create index if not exists postulaciones_fecha_idx on public.postulaciones (created_at);
create index if not exists historial_contratado_idx on public.historial_etapas (created_at) where a = 'contratado';

create or replace function public.estadisticas_kpis(
  p_desde timestamptz, p_hasta timestamptz, p_area smallint, p_reclutador uuid, p_demo boolean
) returns jsonb
language sql stable security definer
set search_path = ''
as $$
  with vf as (
    select v.id, v.publicada_at from public.vacantes v
     where (p_area is null or v.area_id = p_area)
       and (p_reclutador is null or v.reclutador_id = p_reclutador)
       and (p_demo or not v.es_demo)
  ),
  ev as (
    select e.tipo, e.visitante from public.eventos e join vf on vf.id = e.vacante_id
     where e.created_at >= p_desde and e.created_at < p_hasta
  ),
  primera as (  -- primera contratación de cada vacante
    select p.vacante_id, min(h.created_at) as fecha, count(*) as n
      from public.historial_etapas h join public.postulaciones p on p.id = h.postulacion_id
     where h.a = 'contratado' group by p.vacante_id
  ),
  contratos as (
    select count(*) as n from public.historial_etapas h
      join public.postulaciones p on p.id = h.postulacion_id join vf on vf.id = p.vacante_id
     where h.a = 'contratado' and h.created_at >= p_desde and h.created_at < p_hasta
  )
  select jsonb_build_object(
    'vistas', (select count(*) from ev where tipo = 'vista_vacante'),
    'visitantes', (select count(distinct visitante) from ev where tipo = 'vista_vacante'),
    'iniciadas', (select count(*) from ev where tipo = 'postulacion_iniciada'),
    'postulaciones', (select count(*) from public.postulaciones p join vf on vf.id = p.vacante_id
                       where p.created_at >= p_desde and p.created_at < p_hasta),
    'contratados', (select n from contratos),
    'dias_para_cubrir', (select round(avg(extract(epoch from pr.fecha - vf.publicada_at) / 86400)::numeric, 1)
                           from primera pr join vf on vf.id = pr.vacante_id
                          where vf.publicada_at is not null and pr.fecha >= p_desde and pr.fecha < p_hasta)
  )
$$;

create or replace function public.estadisticas(
  p_desde date, p_hasta date, p_area smallint default null, p_reclutador uuid default null, p_demo boolean default false
) returns jsonb
language plpgsql stable security definer
set search_path = ''
as $$
declare
  zona constant text := 'America/Monterrey';
  d timestamptz := (p_desde::timestamp at time zone zona);
  h timestamptz := ((p_hasta + 1)::timestamp at time zone zona);
  dias int := p_hasta - p_desde + 1;
  semanal boolean := (p_hasta - p_desde) > 92;
  r jsonb;
begin
  if not public.es_staff() then
    raise exception 'Solo personal de Maslow' using errcode = '42501';
  end if;
  if p_hasta < p_desde or dias > 1100 then
    raise exception 'Rango de fechas no válido' using errcode = '22023';
  end if;

  with vf as (
    select v.id, v.titulo, v.slug, v.ciudad, v.estatus, v.publicada_at, v.area_id, v.reclutador_id
      from public.vacantes v
     where (p_area is null or v.area_id = p_area)
       and (p_reclutador is null or v.reclutador_id = p_reclutador)
       and (p_demo or not v.es_demo)
  ),
  ev as (
    select e.vacante_id, e.tipo, e.fuente, (e.created_at at time zone zona)::date as dia
      from public.eventos e join vf on vf.id = e.vacante_id
     where e.created_at >= d and e.created_at < h
  ),
  po as (
    select p.id, p.vacante_id, p.candidato_id, p.etapa, p.fuente, (p.created_at at time zone zona)::date as dia
      from public.postulaciones p join vf on vf.id = p.vacante_id
     where p.created_at >= d and p.created_at < h
  ),
  co as (  -- contrataciones dentro del rango
    select p.vacante_id, p.candidato_id
      from public.historial_etapas hi join public.postulaciones p on p.id = hi.postulacion_id
      join vf on vf.id = p.vacante_id
     where hi.a = 'contratado' and hi.created_at >= d and hi.created_at < h
  ),
  primera as (
    select p.vacante_id, min(hi.created_at) as fecha
      from public.historial_etapas hi join public.postulaciones p on p.id = hi.postulacion_id
     where hi.a = 'contratado' group by p.vacante_id
  ),
  -- Por vacante: base para área, ciudad y reclutador.
  vxv as (select vacante_id, count(*) as n from ev where tipo = 'vista_vacante' group by 1),
  pxv as (select vacante_id, count(*) as n from po group by 1),
  cxv as (select vacante_id, count(*) as n from co group by 1),
  pv as (
    select vf.*,
           coalesce(vxv.n, 0) as vistas, coalesce(pxv.n, 0) as postulaciones, coalesce(cxv.n, 0) as contratados,
           case when vf.publicada_at is not null
                then round((extract(epoch from pr.fecha - vf.publicada_at) / 86400)::numeric, 1) end as dias_para_cubrir
      from vf
      left join vxv on vxv.vacante_id = vf.id
      left join pxv on pxv.vacante_id = vf.id
      left join cxv on cxv.vacante_id = vf.id
      left join primera pr on pr.vacante_id = vf.id
  ),
  pv_activas as (  -- vacantes con algún movimiento en el rango, o publicadas
    select * from pv where vistas > 0 or postulaciones > 0 or contratados > 0 or estatus = 'publicada'
  ),
  cubos as (
    select g::date as f
      from generate_series(
        case when semanal then date_trunc('week', p_desde::timestamp) else p_desde::timestamp end,
        p_hasta::timestamp,
        case when semanal then interval '1 week' else interval '1 day' end) g
  ),
  vxd as (select case when semanal then date_trunc('week', dia)::date else dia end as f, count(*) as n
            from ev where tipo = 'vista_vacante' group by 1),
  pxd as (select case when semanal then date_trunc('week', dia)::date else dia end as f, count(*) as n
            from po group by 1)
  select jsonb_build_object(
    'agrupacion', case when semanal then 'semana' else 'dia' end,
    'serie', (select coalesce(jsonb_agg(jsonb_build_object(
                'f', c.f, 'vistas', coalesce(vxd.n, 0), 'postulaciones', coalesce(pxd.n, 0)
              ) order by c.f), '[]'::jsonb)
                from cubos c left join vxd on vxd.f = c.f left join pxd on pxd.f = c.f),
    'por_area', (select coalesce(jsonb_agg(x order by x.postulaciones desc, x.vistas desc, x.clave), '[]'::jsonb) from (
                  select coalesce(a.nombre, 'Sin área') as clave, sum(pv.vistas)::int as vistas,
                         sum(pv.postulaciones)::int as postulaciones, sum(pv.contratados)::int as contratados
                    from pv_activas pv left join public.areas a on a.id = pv.area_id group by 1) x),
    'por_ciudad', (select coalesce(jsonb_agg(x order by x.postulaciones desc, x.vistas desc, x.clave), '[]'::jsonb) from (
                  select pv.ciudad as clave, sum(pv.vistas)::int as vistas,
                         sum(pv.postulaciones)::int as postulaciones, sum(pv.contratados)::int as contratados
                    from pv_activas pv group by 1) x),
    'por_reclutador', (select coalesce(jsonb_agg(x order by x.postulaciones desc, x.vistas desc, x.clave), '[]'::jsonb) from (
                  select coalesce(nullif(trim(pe.nombre || ' ' || pe.apellidos), ''), 'Sin asignar') as clave,
                         sum(pv.vistas)::int as vistas, sum(pv.postulaciones)::int as postulaciones,
                         sum(pv.contratados)::int as contratados, count(*)::int as vacantes,
                         round(avg(pv.dias_para_cubrir), 1) as dias_para_cubrir
                    from pv_activas pv left join public.perfiles pe on pe.id = pv.reclutador_id group by 1) x),
    'por_fuente', (select coalesce(jsonb_agg(x order by x.postulaciones desc, x.vistas desc, x.clave), '[]'::jsonb) from (
                  select f.clave,
                         (select count(*) from ev where ev.tipo = 'vista_vacante' and ev.fuente = f.clave)::int as vistas,
                         (select count(*) from po where coalesce(po.fuente, 'directo') = f.clave)::int as postulaciones,
                         (select count(*) from co join public.postulaciones p
                            on p.vacante_id = co.vacante_id and p.candidato_id = co.candidato_id
                           where coalesce(p.fuente, 'directo') = f.clave)::int as contratados
                    from (select fuente as clave from ev where tipo = 'vista_vacante'
                          union select coalesce(fuente, 'directo') from po) f) x),
    'por_universidad', (select coalesce(jsonb_agg(x order by x.postulaciones desc, x.clave), '[]'::jsonb) from (
                  select coalesce(nullif(trim(ca.universidad), ''), 'Sin dato') as clave,
                         count(*)::int as postulaciones,
                         count(*) filter (where exists (select 1 from co where co.vacante_id = po.vacante_id
                                                          and co.candidato_id = po.candidato_id))::int as contratados
                    from po left join public.candidatos ca on ca.id = po.candidato_id group by 1) x),
    'embudo', (select jsonb_object_agg(e.etapa, (select count(*) from po where po.etapa = e.etapa))
                 from unnest(enum_range(null::public.etapa_postulacion)) e(etapa)),
    'vacantes', (select coalesce(jsonb_agg(jsonb_build_object(
                   'id', pv.id, 'titulo', pv.titulo, 'slug', pv.slug, 'ciudad', pv.ciudad, 'estatus', pv.estatus,
                   'area', (select a.nombre from public.areas a where a.id = pv.area_id),
                   'reclutador', (select trim(pe.nombre || ' ' || pe.apellidos) from public.perfiles pe where pe.id = pv.reclutador_id),
                   'publicada_at', pv.publicada_at, 'vistas', pv.vistas, 'postulaciones', pv.postulaciones,
                   'contratados', pv.contratados, 'dias_para_cubrir', pv.dias_para_cubrir
                 ) order by pv.postulaciones desc, pv.vistas desc, pv.titulo), '[]'::jsonb) from pv_activas pv),
    'kpis', public.estadisticas_kpis(d, h, p_area, p_reclutador, p_demo),
    'kpis_anterior', public.estadisticas_kpis(d - (h - d), d, p_area, p_reclutador, p_demo),
    'publicadas_ahora', (select count(*) from vf where estatus = 'publicada')
  ) into r;
  return r;
end $$;

revoke all on function public.estadisticas_kpis(timestamptz, timestamptz, smallint, uuid, boolean) from public, anon, authenticated;
revoke all on function public.estadisticas(date, date, smallint, uuid, boolean) from public, anon;
grant execute on function public.estadisticas(date, date, smallint, uuid, boolean) to authenticated;
