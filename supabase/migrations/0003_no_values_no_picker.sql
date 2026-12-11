-- The voucher card shows no value, the marathon ticket has no weekend picker
-- and its note no longer mentions blankets.
update public.omitb_cases set voucher = voucher - 'amount' - 'code';
update public.omitb_cases
set voucher = '{"title":"Cărturești gift voucher","note":"The real one is waiting for you. Ask George to hand it over."}'::jsonb
where voucher->>'note' = 'Test voucher.';
update public.omitb_cases
set promise = '{"title":"Season marathon night","note":"A whole season, back to back, on the projector at home. Snacks and theories included."}'::jsonb;
