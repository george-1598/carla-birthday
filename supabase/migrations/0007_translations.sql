-- Translations of the finale's texts (the letter and the two rewards), keyed
-- by language: {"ro": {"letter", "voucherNote", "promiseTitle", "promiseNote"}, "fr": …, "it": …}.
-- English stays in letter / voucher / promise.
alter table public.omitb_cases add column if not exists translations jsonb not null default '{}'::jsonb;

create or replace function public.omitb_state(p_token text, p_player text)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'name', c.player_name,
    'solved', coalesce((select jsonb_agg(p.step order by a.position)
                        from public.omitb_progress p join public.omitb_answers a using (step)
                        where p.token = c.token and p.player = p_player), '[]'::jsonb),
    'photos', c.photos,
    'finale', case when exists (select 1 from public.omitb_progress p
                                where p.token = c.token and p.player = p_player and p.step = 'accuse')
                   then jsonb_build_object('letter', c.letter, 'voucher', c.voucher, 'promise', c.promise,
                                           'translations', c.translations) end)
  from public.omitb_cases c
  where c.token = p_token and length(p_player) between 8 and 64
$$;

update public.omitb_cases set translations = $json${
  "ro": {
    "letter": "Dragă Carla,\n\nDa. Eu am fost. Eu ți-am luat cadoul din camera de corespondență.\n\nÎn apărarea mea, era doar o carte, iar o singură carte mi s-a părut mult prea puțin pentru tine. Așa că am schimbat-o pe ceva mai bun: o librărie întreagă. Toate poveștile pe care nu le-ai citit încă, alese de tine, pentru raftul tău.\n\nLa mulți ani, parteneră! Cazul e închis, dar următorul tău capitol abia începe.\n\nCu drag (și mărturisire completă),\nGeorge",
    "voucherNote": "Cel adevărat te așteaptă. Cere-i-l lui George.",
    "promiseTitle": "Maraton de sezon",
    "promiseNote": "Un sezon întreg, episod după episod, pe proiectorul de acasă. Gustări și teorii incluse."
  },
  "fr": {
    "letter": "Chère Carla,\n\nOui. C'était moi. J'ai pris ton cadeau dans la salle du courrier.\n\nPour ma défense, ce n'était qu'un livre, et un seul livre me semblait bien trop peu pour toi. Alors je l'ai échangé contre quelque chose de mieux : une librairie entière. Toutes les histoires que tu n'as pas encore lues, à toi de choisir, pour ton étagère.\n\nJoyeux anniversaire, partenaire. L'affaire est classée, mais ton prochain chapitre ne fait que commencer.\n\nAvec amour (et des aveux complets),\nGeorge",
    "voucherNote": "Le vrai t'attend. Demande à George de te le remettre.",
    "promiseTitle": "Marathon d'une saison",
    "promiseNote": "Une saison entière, d'une traite, sur le projecteur à la maison. Grignotages et théories inclus."
  },
  "it": {
    "letter": "Cara Carla,\n\nSì. Sono stato io. Ho preso il tuo regalo dalla sala della posta.\n\nA mia discolpa, era solo un libro, e un solo libro mi sembrava davvero troppo poco per te. Così l'ho scambiato con qualcosa di meglio: un'intera libreria. Tutte le storie che non hai ancora letto, scelte da te, per il tuo scaffale.\n\nBuon compleanno, socia. Il caso è chiuso, ma il tuo prossimo capitolo è appena iniziato.\n\nCon affetto (e piena confessione),\nGeorge",
    "voucherNote": "Quello vero ti aspetta. Chiedi a George di dartelo.",
    "promiseTitle": "Maratona di una stagione",
    "promiseNote": "Un'intera stagione, un episodio dopo l'altro, sul proiettore di casa. Snack e teorie inclusi."
  }
}$json$::jsonb;
