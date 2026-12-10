# Only Mysteries in the Building

A birthday mystery for Carla: four podcast "episodes" (search the building, a shift
cipher, a photo slide puzzle, the accusation) ending in a confession letter, a
bookshop voucher and a marathon-night ticket.

**Live:** https://george-1598.github.io/carla-birthday/#<case token>

The page only works with a case link. Cases, answers, the letter, the rewards and
photos live in the advent calendar's Supabase project (tables prefixed `omitb_`,
see `supabase/migrations`), so nothing personal is in this repo.

## Develop

```bash
npm install
npm run dev     # then open http://localhost:5173/carla-birthday/#<case token>
```

## Scripts

| | |
|---|---|
| `scripts/sql.sh file.sql` | Run SQL against the project |
| `scripts/add-photo.sh <token> puzzle\|george\|credits photo.jpg` | Add a photo |
| `scripts/watch.sh <token>` | See every attempt and the picked weekend |
| `scripts/reset.sh <token>` | Start a case over |

Edit the letter or rewards with SQL, e.g.
`update omitb_cases set letter = '…', voucher = '{"title":"…","amount":"…","code":"…","note":"…"}' where token = '…';`

## Deploy

Every push to `main` builds and deploys to GitHub Pages through `.github/workflows/deploy.yml`.
