alter table public.platforms
  add column if not exists website_url text;

do $$
begin
  if exists (select 1 from public.platforms where slug = 'maitroll')
     and not exists (select 1 from public.platforms where slug = 'ugovyral') then
    update public.platforms
    set slug = 'ugovyral',
        name = 'uGoVyral',
        description = 'uGoVyral is a social and live entertainment platform for creators, broadcasting, and community.',
        website_url = 'https://www.ugovyral.cloud',
        maiupdate_url = coalesce(maiupdate_url, 'https://raw.githubusercontent.com/MaiTroll2025/MaiTroll/main/MAIUPDATE.json'),
        updated_at = now()
    where slug = 'maitroll';
  end if;
end $$;

insert into public.platforms (
  slug,
  name,
  description,
  website_url,
  enabled,
  monitoring_enabled,
  analytics_enabled,
  maiupdate_url,
  created_at,
  updated_at
) values (
  'ugovyral',
  'uGoVyral',
  'uGoVyral is a social and live entertainment platform for creators, broadcasting, and community.',
  'https://www.ugovyral.cloud',
  true,
  true,
  true,
  'https://raw.githubusercontent.com/MaiTroll2025/MaiTroll/main/MAIUPDATE.json',
  now(),
  now()
)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  website_url = excluded.website_url,
  enabled = excluded.enabled,
  maiupdate_url = coalesce(public.platforms.maiupdate_url, excluded.maiupdate_url),
  updated_at = now();
