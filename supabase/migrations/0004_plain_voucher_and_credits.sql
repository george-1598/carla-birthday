-- The voucher card just says "Gift voucher" (the shop is a surprise), and the
-- credit photos have no captions.
update public.omitb_cases set voucher = jsonb_set(voucher, '{title}', '"Gift voucher"');
update public.omitb_cases
set photos = jsonb_set(photos, '{credits}',
  (select coalesce(jsonb_agg(case when jsonb_typeof(c) = 'object' then c->'path' else c end order by n), '[]'::jsonb)
   from jsonb_array_elements(photos->'credits') with ordinality as t(c, n)))
where photos ? 'credits';
