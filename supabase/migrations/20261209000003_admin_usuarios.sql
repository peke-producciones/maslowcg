-- Cambios de rol / acceso hechos por un administrador desde el portal.
-- Se ejecuta con la sesión del administrador para que la bitácora registre quién lo hizo.
create or replace function public.admin_cambiar_usuario(p_id uuid, p_rol public.rol_usuario default null, p_activo boolean default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'Solo administradores' using errcode = '42501';
  end if;
  if p_id = (select auth.uid()) then
    raise exception 'No puede cambiar su propio acceso' using errcode = '42501';
  end if;
  if p_rol is not null and p_rol not in ('admin', 'reclutador') then
    raise exception 'Rol no permitido' using errcode = '22023';
  end if;
  update public.perfiles
     set rol = coalesce(p_rol, rol), activo = coalesce(p_activo, activo)
   where id = p_id and rol in ('admin', 'reclutador');
end $$;

revoke all on function public.admin_cambiar_usuario(uuid, public.rol_usuario, boolean) from public, anon;
grant execute on function public.admin_cambiar_usuario(uuid, public.rol_usuario, boolean) to authenticated;
