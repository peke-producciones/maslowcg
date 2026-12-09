-- CVs subidos desde el navegador que nunca se registraron (el candidato abandonó el
-- formulario o el archivo no pasó la validación). La tarea programada los borra.
create or replace function public.cvs_huerfanos(p_limite integer default 200)
returns setof text
language sql stable security definer
set search_path = ''
as $$
  select o.name from storage.objects o
   where o.bucket_id = 'cvs'
     and o.created_at < now() - interval '1 day'
     and not exists (select 1 from public.candidatos c where c.cv_path = o.name)
     and not exists (select 1 from public.postulaciones p where p.cv_path = o.name)
   order by o.created_at
   limit p_limite
$$;
revoke all on function public.cvs_huerfanos(integer) from public, anon, authenticated;
grant execute on function public.cvs_huerfanos(integer) to service_role;
