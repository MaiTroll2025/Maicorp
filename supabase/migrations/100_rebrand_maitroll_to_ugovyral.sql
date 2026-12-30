-- 100 Drop maitroll company row and replace with uGoVyral
delete from public.companies where slug = 'maitroll';

insert into public.companies(slug, name, tagline, description, status, featured, sort_order, category, launch_date, website, play_url, store_url) values
  ('ugovyral', 'uGoVyral', 'LIVE. INTERACT. TROLL.',
   'uGoVyral is a social / live entertainment platform designed around interaction, community, creators, broadcasting, and entertainment.',
   'LIVE', true, 10, 'ENTERTAINMENT', null, 'https://www.ugovyral.cloud', 'https://play.google.com/store/apps/details?id=com.ugovyral.app', null)
on conflict (slug) do nothing;
