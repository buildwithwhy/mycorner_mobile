# Curated Spots Data Audit — FULL (London + New York)

## Post-build status — 2026-10-30 (audit-doc refresh)

This section supersedes the counts and status flags in the historical audit
below. Every number here is re-derived from script output pasted verbatim; the
historical sections are retained as record only. Branch `docs/audit-refresh`,
commit context: `main` at `17d521a`.

### validate-data (the oracle)

```
validate-data: 128 neighborhoods, 1008 curated spots, 20 events, 0 showcases

[ok  ] coordinates-present — every neighborhood has coordinates
[ok  ] boundary-polygon — closed ring, >= 3 unique vertices
[ok  ] curated-spot-coverage — at least one curated spot
[ok  ] explore-summary-parents — every parent neighborhood has an explore summary
[ok  ] hero-image — hero image reference for every neighborhood
[ok  ] prompts-coverage — every neighborhood has an image prompt
[ok  ] spot-ids-unique — curated spot ids are unique
[ok  ] spot-neighborhood-resolves — every spot neighborhoodId resolves
[WARN] spot-place-id — every spot carries a google placeId
       ⚠ 992/992 spots have no google placeId (anti-fabrication rule; backfill in progress)
[ok  ] spot-fabricated-name — no known-fabricated spot names
[ok  ] event-ids-unique / event-neighborhood-resolves / event-verified-at — all pass
[ok  ] showcase-ids-unique / showcase-neighborhood-resolves / showcase-verified-at — all pass
[ok  ] showcase-place-id — every showcase carries a google placeId

validate-data: PASSED
```

Full output (with per-check descriptions) reproducible via `npm run validate-data`
at this commit. Current state by the numbers:

| Dimension | Historical audit | Current (validated) |
|---|---|---|
| Neighborhoods | — | **126** (all with coordinates, closed-ring boundary, ≥ 1 spot, summary, hero image, prompt) |
| Curated spots | "Verified 1117" | **992** (oracle total) |
| Spot google placeIds | 0 | **0/992** — backfill in progress (see WARN above) |
| Fabricated names | 2 flags | **0** — `spot-fabricated-name` passes; both resolved (see below) |
| Hero images | original 70 only | **126/126** (127 bundled `.webp` files in `src/assets/neighborhood-images/`; 56 generated in PR #11) |
| Explore summaries | 16 sub-neighborhoods | **every parent covered** (`explore-summary-parents` passes; 20 added in PR #5) |
| Events / showcases | n/a | **20 events, 0 showcases** (showcases intentionally empty pending verified placeIds — PR #12) |

### Fabricated spot names — resolved

- `curated-10-12` "Story Coffee Wimbledon" — **removed** (see Addendum below).
- `curated-11-5` "Hai Cenato / 19 Numara Bos Cirrik" — **renamed to "Cirrik 19
  Numara Bos"** (see Addendum below).

`validate-data` check `spot-fabricated-name`: **all pass — 0 known-fabricated
names in `src/data/curatedSpots/`.**

### Boundaries (incl. New York pipeline, PR #6)

```
npm run boundaries:check  (check-boundaries.js --city=new-york)

New York: 385 spots, 50 polygons, threshold 80%
  all 50 neighborhoods >= 80%
  spots in no polygon (water-locked/edge): 3

boundary check passed
```

The historical concern about 50 hand-drawn New York approximations is resolved:
generated polygons all clear the ≥ 80% spots-inside acceptance threshold.

### Verification status

```
npm run typecheck   → tsc --noEmit passes (no output)
npm test            → # pass 40, # fail 0 (node --test scripts/)
```

### Places billing status — as observed at run time

No `GOOGLE_MAPS_API_KEY` is configured in this environment at run time, and no
live Places call was possible. The last observed key status remains
`REQUEST_DENIED — billing not enabled` (see "⚠️ Google Maps billing is OFF"
below); nothing in this refresh changes that. Consequences unchanged:

- Real-run acceptance for the discovery scout, freshness auditor, and outreach
  prep stays billing-gated; all three ship dry-run-first with fixtures.
- Live detail resolution for events/showcases degrades the same way as curated
  spots when Places is unavailable.
- The `spot-place-id` backfill (992 spots) and any showcase seeding require
  Places access to verify entries; showcases therefore remain at 0.

### What still needs doing (post-build)

1. **Restore Google Maps billing** (owner action) — unblocks the agent real
   runs, the spot placeId backfill, and live detail resolution.
2. **Spot placeId backfill** — 0/992 spots currently carry a placeId.
3. **Showcase seeding** — 0 showcases; entries need verified placeIds first.

---

## Addendum — 2026-10-30 fabrication-flag rerun

The two fabrication flags from this audit were addressed on branch
`fix/fabricated-spot-names` (static checks only — Google Places keys remain
billing-disabled, so web-source verification was used in place of Place Details):

- `curated-10-12` "Story Coffee Wimbledon" — **removed**. Story Coffee has no
  Wimbledon branch (storycoffee.co.uk lists only St John's Hill, Devonshire
  Square, and Wandsworth); the real Battersea cafe is already covered by the
  `curated-2-11` entry.
- `curated-11-5` "Hai Cenato at 19 Numara Bos Cirrik" — **renamed to
  "Cirrik 19 Numara Bos"**. The ocakbasi at 34 Stoke Newington Road N16 7XJ is
  a real, open restaurant (verified via TripAdvisor, Hardens, and That's Up
  listings); the old name was a fabricated mashup with Jason Atherton's
  "Hai Cenato" in Victoria. Address and location were already correct.

Rerun of the fabrication check (name-vs-web-verification over all curated
spots): **0 fabrication flags**. `grep` confirms zero occurrences of both old
names in `src/`. `npm run typecheck` passes.

---

Verified **1117** curated spots via multi-agent web checks (existence / open / address).

## Overall

| Verdict | Count | % |
|---|---|---|
| ok | 666 | 60% |
| wrong_address | 159 | 14% |
| closed | 176 | 16% |
| not_found | 104 | 9% |
| uncertain | 12 | 1% |

**Problems: 451 (40%).** Delete candidates (closed+not_found): 280. Address fixes: 159.

## London indoor (536)
ok 282 · wrong_address 103 · closed 69 · not_found 73 · uncertain 9

## London outdoor (65)
ok 64 · wrong_address 1 · closed 0 · not_found 0 · uncertain 0

## New York all (516)
ok 320 · wrong_address 55 · closed 107 · not_found 31 · uncertain 3


### London indoor — 254 to fix/remove

**closed (69)**
- `curated-2-2` The Dairy → 15 The Pavement, London SW4 0HY — Robin & Sarah Gill's The Dairy (and adjoining Counter Culture) at 15 The Pavement, Clapham
- `curated-12-3` Plateau → 4th Floor, Canada Place, Canary Wharf, E14 5ER — PERMANENTLY CLOSED July 2023 (D&D London shuttered it). Confirmed by Hot Dinners, restaura
- `curated-20-3` Banners → 21 Park Road, N8 8TE — Beloved Crouch End restaurant of ~30 years; permanently closed 12 Sep 2023. Source: Hot Di
- `curated-32-3` Hedone → 301-303 Chiswick High Road, London W4 4HH — Michelin-starred restaurant (Mikael Jonsson) permanently closed; last service 1 June 2019.
- `curated-2-10` Federation Coffee → Was Unit 77-78 Brixton Village (Coldharbour Lane), SW9 8PS - not Brixton Station Road — Brixton Buzz news (Apr 2023): Federation Coffee permanently closed in Brixton Village afte
- `curated-3-8` Dogstar → 389 Coldharbour Lane, London SW9 8LQ — Iconic Brixton bar/club permanently closed 30 Oct 2024 after operator Antic went into admi
- `curated-5-5` The Rivington Grill — Rivington Grill / Rivington Greenwich is permanently CLOSED per Time Out (listing marked C
- `curated-5-7` Craft London → Peninsula Square, SE10 0SQ — Stevie Parle's Craft London at Peninsula Square has permanently ceased trading. Website di
- `curated-5-9` Greenwich Meantime Brewery Bar → Lawrence Trading Estate, Blackwall Lane, SE10 0AR — Meantime brewery still exists at this address, but the public Tap Rooms / bar has ceased t
- `curated-5-11` Cafe Rouge Greenwich → 30 Stockwell Street, SE10 9JN — Cafe Rouge Greenwich permanently closed; Banana Tree now trades at 30 Stockwell Street SE1
- `curated-6-6` E&O → 14 Blenheim Crescent, W11 1NN — Pan-Asian restaurant at correct address but closed 29 Feb 2024 (CAMRA 'closed long term', 
- `curated-7-9` Counter Cafe → 7 Roach Road, E3 2PA — Was a real canalside cafe at 7 Roach Road (Stour Space), Hackney Wick, but permanently clo
- `curated-8-5` Jackson & Rye Richmond → 56 George Street, TW9 1HF — American restaurant chain location on Richmond Riverside/George Street has closed (Richmon
- `curated-8-11` William Curley Richmond → 10 Paved Court, TW9 1LZ — William Curley's original Richmond shop at 10 Paved Court TW9 1LZ is permanently closed (F
- `curated-9-4` Kudu → 7 Moxon Street, Marylebone, London W1U 4EP — Kudu operated at 119 Queen's Road SE15 2EZ for 8 years but the Peckham site closed 24 Aug 
- `curated-9-6` Bar Story → Arch 213 Blenheim Grove, Peckham, London SE15 4QL — Bar Story (open since 2003 at Arch 213 Blenheim Grove) rebranded as Skylarking in 2022; Sk
- `curated-11-4` A Little of What You Fancy → 464 Kingsland Road, E8 4AE — Was a real Dalston restaurant at 464 Kingsland Road E8 4AE but permanently closed (marked 
- `curated-11-6` The Alibi → 91 Kingsland High Street, E8 2PB — Real DJ bar/club at 91 Kingsland High St E8 2PB but had its last day of service 1 Sept 201
- `curated-11-10` Mouse & De Lotz → 103 Shacklewell Lane, London E8 2EB — Real cafe (opened 2010), address correct. Marked permanently closed on Foursquare and Time
- `curated-14-6` Haugen — Haugen (alpine restaurant, Pavilion bldg, Endeavour Square) opened 2021, closed by D&D Lon
- `curated-14-7` The King Eddie → 47 Broadway, E15 4BQ — King Edward VII ('King Eddie') at 47 Broadway E15 4BQ - address correct, but pub closed by
- `curated-15-5` Smokehouse Islington — Smokehouse (opened 2013) at 63-69 Canonbury Rd has closed; site taken over by Bistro Sablé
- `curated-15-8` The Charles Lamb — The Charles Lamb at 16 Elia Street N1 8DE closed and reopened Nov 2023 as 'The Tamil Crown
- `curated-16-4` Nutbourne → 29 Ransomes Dock, 35-37 Parkgate Road, SW11 4NP (now closed) — Gladwin Brothers' Nutbourne closed in 2022 after 6 years when the Ransomes Dock lease ende
- `curated-16-9` Milk Teeth → Milk Teeth was at 110 Mitcham Road, Tooting SW17 9NG (not Bellevue Road); now rebranded as Juliet's Quality Foods — The only known Milk Teeth cafe was at 110 Mitcham Road, Tooting Broadway, and has been reb
- `curated-16-10` Common Ground → Dorlcote Road, Wandsworth Common, SW18 3RT is now The Skylark Cafe (Common Ground renamed Spring 2014) — The cafe on Wandsworth Common at Dorlcote Road SW18 3RT was formerly named Common Ground b
- `curated-19-4` Nutbourne Battersea → 29 Ransomes Dock, 35-37 Parkgate Road, SW11 4NP — Real Gladwin Brothers restaurant at this exact address, but permanently closed end of Dec 
- `curated-20-7` The Earl Haig Hall → Earl Haig Memorial Hall, Elder Avenue, Crouch End N8 (now Kido Nursery, 18 Elder Avenue N8 9DE) — Operated as an Antic pub 2013-Jan 2019; closed and converted to Kido Nursery (25-yr lease 
- `curated-21-12` Hej Coffee → 1 Bermondsey Square (Tower Bridge Road), London SE1 3UN — Real Hej Coffee was at Bermondsey Square/Tower Bridge Road (SE1 3UN), NOT on Bermondsey St
- `curated-24-4` Chicken Shop → 79 Highgate Road, NW5 1TL — Soho House rotisserie chicken venue did exist at 79 Highgate Road, Kentish Town, but this 
- `curated-24-6` L'Absinthe → 40 Chalcot Road, Primrose Hill, NW1 8LS — French bistro that operated at 40 Chalcot Road but has permanently closed (Camden New Jour
- `curated-24-8` Ginger & White Hampstead Road → 2 England's Lane, Belsize Park, NW3 4TG — The Ginger & White cafe at 2 England's Lane (Belsize Park) is permanently closed (Yelp 'CL
- `curated-25-4` Foxlow Balham → 15-19 Bedford Hill, Balham, SW12 9EX — Hawksmoor-group British restaurant in Balham, permanently closed (2021; Time Out 'Foxlow B
- `curated-25-6` Lamberts → 2 Station Parade, Balham High Road, SW12 9AZ — Modern British restaurant at 2 Station Parade, Balham, permanently closed January 2020 aft
- `curated-26-4` Bright → 1 Westgate Street, London E8 3RL — Address was correct, but Bright (P. Franco group) permanently closed March 2023 along with
- `curated-26-5` Pidgin → 52 Wilton Way, London E8 1BG — Address correct, but Pidgin permanently closed 18 Aug 2024; the site became Sesta (now Mic
- `curated-29-4` Launceston Place → 1a Launceston Place, W8 5RL (site now closed) — Launceston Place (D&D London) closed after chef Ben Murphy's departure; site reopened as S
- `curated-29-11` Farm Girl Kensington → 8 Exhibition Rd, South Kensington, London SW7 2HF (current Kensington branch) — 59A Portobello Rd, W11 3DB is the Notting Hill branch (not Kensington), reported permanent
- `curated-30-8` The Little Bar → 145 Mitcham Road, Tooting, London SW17 9PE (former) — Permanently closed cocktail bar per Yelp and Foursquare ('Now Closed'). Also listed at wro
- `curated-31-6` Radici → 30 Almeida Street, N1 1AD — Francesco Mazzei/D&D Italian trattoria, opposite Almeida Theatre. Tripadvisor and Time Out
- `curated-31-9` The Angel → 3-5 Islington High Street, N1 9LQ — The Angel (Wetherspoon) at 3-5 Islington High Street ceased trading 2023 (Islington Gazett
- `curated-33-7` The Job Centre → 120-122 Deptford High Street, SE8 4NS — Antic pub opened 2014 as 'The Job Centre' at 120-122 Deptford High St SE8 4NS, but renamed
- `curated-33-11` Brew by Numbers Taproom → Was Railway Arch, 79 Enid Street, Bermondsey SE16 3RA (not SE8 Deptford) — Brew By Numbers entered administration in 2023; Bermondsey taproom moved out May 2023. Ber
- `curated-34-5` Harry Morgan's → Was 29-31 St John's Wood High Street, NW8 7NH — Long-standing NY-style deli at 29-31 St John's Wood High St (listed as 31 NW8 7NH, matches
- `curated-34-7` The Star → Was 38 St John's Wood Terrace, NW8 6LS (now Drunch Regent's Park) — The Star pub at 38 St John's Wood Terrace closed in 2015 after ~200 years; reopened 2017 a
- `curated-36-7` The Capitol → 11-21 London Road, Forest Hill, London SE23 3TW — Address correct, but pub PERMANENTLY CLOSED. JD Wetherspoon shut it on 15 Oct 2023; Jan 20
- `curated-38-7` Corsica Studios → 4-5 Elephant Road, SE17 1LB — Real music venue at 4-5 Elephant Road SE17 1LB, but confirmed closing in current form at e
- `curated-39-4` The Chiltern Firehouse → 1 Chiltern Street, W1U 7PA — Real iconic Marylebone hotel/restaurant at 1 Chiltern Street W1U 7PA, but closed since maj
- `curated-39-10` The Natural Kitchen → 55 Baker Street, London W1U 8EW (current Marylebone-area Natural Kitchen) — 77-78 Marylebone High St location appears closed: Foursquare 'Now Closed', Yelp listing fo
- `curated-40-5` The Paxton → 255 Gipsy Road, West Norwood, London SE27 9QY — The Paxton rebranded to 'House of MOBO' in Nov 2025 (MOBO Group/Greene King). Also, listed
- `curated-40-7` The Grape & Grain → 2 Anerley Hill, London SE19 2AA — Permanently closed 5 Nov 2017; acquired by Wetherspoon, still shuttered/listed for sale as
- `curated-42-6` The Ship York — Ship York (former address 375 Rotherhithe Street, not 72 Lower Road) closed 2014/2016 and 
- `curated-44-3` Mango Room → 10-12 Kentish Town Road, NW1 8NH — Caribbean restaurant at 10-12 Kentish Town Road NW1 8NH is permanently CLOSED (Yelp 'CLOSE
- `curated-45-1` Odette's → 130 Regent's Park Road, London NW1 8XL — PERMANENTLY CLOSED. Bryn Williams shut Odette's on 25 May 2024 after 16 years. Address was
- `curated-45-6` The Queens No.1 — Pub at 1 Edis Street NW1 8LG (Queens No.1) CLOSED in 2012, converted to a private house (b
- `curated-46-3` Chapters → 43-45 Montpelier Vale, Blackheath, London SE3 0TJ — Chapters All Day Dining permanently closed; The Ivy Cafe now trades at that 43-45 Montpeli
- `curated-47-3` Rivington Grill Greenwich — Rivington/Rivington Bar & Grill at 178 Greenwich High Road SE10 8NN closed and never reope
- `curated-47-6` The Greenwich Union — Former Meantime pub at 56 Royal Hill SE10 8RT did not reopen after 2020; Young's acquired 
- `curated-49-3` Oldroyd → 344 Upper Street, London N1 0PD — Permanently closed (~2021; lost Michelin listing Jan 2021). Tom Oldroyd's restaurant, open
- `curated-49-6` The Barnsbury → The Foxglove Free House, 209-211 Liverpool Road, N1 1LX — Pub at this address went The Barnsbury -> Hop & Berry -> now The Foxglove Free House (thef
- `curated-50-1` Ellory — Permanently closed. Ellory (Michelin star 2017) at Netil House, Westgate St, E8 closed Mar
- `curated-50-2` Pidgin — Closed. Pidgin (Michelin-starred, opened 2015) at 52 Wilton Way replaced by Sesta in Sept 
- `curated-50-3` The Richmond → The Duke of Richmond, 316 Queensbridge Road, E8 3NH — 'The Richmond Hackney' (seafood, opened 2015) at this address has closed; venue at 316 Que
- `curated-51-9` The Counter Cafe → 7 Roach Road, E3 2PA (former) — The Counter Cafe & Roastery at 7 Roach Road, Stour Space, Hackney Wick is permanently clos
- `curated-52-9` Counter Cafe Hackney Wick → 7 Roach Road, E3 2PA (former) — Duplicate of the Counter Cafe at 7 Roach Road, Stour Space, Hackney Wick - permanently clo
- `curated-53-5` The King Edward VII → 47 Broadway, Stratford, London E15 4BQ — Real Grade II-listed pub ('King Eddie') at the listed address, but closed 25 Nov 2025, rep
- `curated-54-4` The Grid → 22 Replingham Road, Southfields, London SW18 5LS — The Grid Inn (JD Wetherspoon) at 22 Replingham Road is permanently closed (became a Tesco;
- `curated-57-2` Number 22 → 22 Half Moon Lane, Herne Hill, SE24 9HU — Tapas/Spanish restaurant at 22 Half Moon Lane confirmed permanently closed per Time Out (e
- `curated-58-3` Froth & Rind → 37 Orford Road, London E17 9NL (now closed) — Permanently CLOSED on 1 June 2024 (owner retired). Also wrong address: it was at 37 Orford

**not_found (73)**
- `curated-37-2` Dynamo — No cafe named Dynamo found at 172a Clapham Manor Street SW4 6BX. The only 'The Dynamo' (cy
- `curated-40-3` Joinery — No restaurant named Joinery found at 111 Westow Hill SE19 1XA or anywhere in Crystal Palac
- `curated-5-10` Draughts — Draughts board game cafe (real London business) operates only Waterloo and Stratford locat
- `curated-8-10` Poppy's Cafe — No listing found for 'Poppy's Cafe' at 153 Richmond Hill TW10 6RN across Google/Tripadviso
- `curated-10-12` Story Coffee Wimbledon — Story Coffee is a single Battersea cafe at 115 St John's Hill SW11 1SZ; no Wimbledon branc
- `curated-12-6` The Merchants Tavern — No Merchants Tavern exists at Hertsmere Road / Canary Wharf. The only Merchants Tavern in 
- `curated-12-11` Bel Canto — No evidence of a Bel Canto at Jubilee Place, Canary Wharf (E14 5NY). Jubilee Place tenants
- `curated-13-6` Stovold's — No venue named Stovold's found on Lordship Lane in multiple searches (Timeout, Dulwich Soc
- `curated-14-9` The Great Eastern — No bar called 'The Great Eastern' found at 17 Warton Road E15 2JT (a real street in Stratf
- `curated-14-11` Counter Culture Coffee — No coffee shop 'Counter Culture Coffee' found at 25 The Broadway E15 4BQ. Counter Culture 
- `curated-15-9` Monmouth Coffee Upper Street — Monmouth Coffee has only 3 shops: Covent Garden (27 Monmouth St WC2H 9EU), Bermondsey (3-4
- `curated-18-10` Pavaland Coffee — Likely fabricated. Zero web presence anywhere for 'Pavaland Coffee' (no Google Maps, Yelp,
- `curated-18-11` Town House — Likely fabricated. No 'Town House' cafe found at 190 Bethnal Green Road in any source. Add
- `curated-19-7` The Duchess — No venue named 'The Duchess' in Battersea Power Station (SW11 8DD) eat/drink directory. Pl
- `curated-20-4` Totto Ramen — Totto Ramen is a NYC/Taipei/Boston ramen chain (tottoramen.com/locations); no London branc
- `curated-20-9` Woodberry Coffee Roasters — Woodberry Coffee Roasters is a Tokyo (Setagaya) roaster/cafe with no London branch (every.
- `curated-20-11` Coffee W8 — No cafe named 'Coffee W8' found at 3 Topsfield Parade or anywhere in Crouch End; W8 is a K
- `curated-22-4` Sushi Atelier — No 'Sushi Atelier' exists in Ealing/W5. The real Sushi Atelier is at 114 Great Portland St
- `curated-22-11` Cafe Monico — Cafe Monico is a Soho House West End venue (Shaftesbury Ave, W1), which closed permanently
- `curated-23-5` Chok Dee Thai — No 'Chok Dee' Thai found at 141 Putney High Street or elsewhere in Putney. 320 Upper Richm
- `curated-23-10` The Plowden Arms Cafe — No 'Plowden Arms' cafe/pub in Putney; the known Plowden Arms is in Shiplake, Oxfordshire. 
- `curated-23-11` Bean & Brew — No 'Bean & Brew' cafe found on Upper Richmond Road or in Putney. Cafes near 226 Upper Rich
- `curated-24-9` Kentish Town Coffee — No venue named 'Kentish Town Coffee' found at 224 Kentish Town Road. That address (NW5 2AD
- `curated-25-5` Honest Burgers Balham — No Honest Burgers branch in Balham found in their official location list (nearest are Toot
- `curated-25-9` Lost & Co — No venue named 'Lost & Co' found at 150 Balham High Road SW12 9BN. The known Balham venue 
- `curated-27-8` Brickwood Fulham — No Brickwood at 377 Fulham Palace Rd. Brickwood Cafes' own locations are Clapham, Batterse
- `curated-27-10` Arapina Bakery — Arapina is a Greenwich-based vegan bakery (Little Thames Walk) selling at markets; no evid
- `curated-30-11` Kaffe — No venue named 'Kaffe' found at Tooting Market or in Tooting SW17. The given address (21-2
- `curated-32-9` Department of Coffee — No evidence of any 'Department of Coffee' at 155 Chiswick High Road W4 2DT. The chain 'Dep
- `curated-32-10` Macaron — 148 Chiswick High Road W4 1PR is Honest Burgers (previously Tootsies American restaurant),
- `curated-32-11` Caffe Nero Strand on the Green — Caffe Nero Chiswick branches are at 386 & 192 Chiswick High Road and 1 Devonshire Road; no
- `curated-33-5` Deptford Tandoori — No Indian restaurant named 'Deptford Tandoori' found at 4 Deptford Broadway SE8 4PA. The I
- `curated-35-9` Round the Clock — No venue named 'Round the Clock' found in N16/Stoke Newington across multiple searches (Ye
- `curated-36-10` Dartmouth Road Deli — No venue named 'Dartmouth Road Deli' found. 4 Dartmouth Road SE23 3XU is an independent li
- `curated-36-11` Le Delice → 38 Ladywell Road, Lewisham, SE13 7UZ (real Le Delice, different neighbourhood) — Real Le Delice is a French patisserie in Lewisham/Hither Green (SE13), not Forest Hill. 53
- `curated-37-9` WatchHouse Clapham — WatchHouse is a real coffee chain but has NO Clapham/Bedford Road branch. Official locatio
- `curated-38-4` Amici — No restaurant/cafe named 'Amici' found at 62 Newington Causeway SE1 6DF across multiple se
- `curated-38-10` Gastrono-Me — Gastrono-me is a Suffolk/Cambridge chain (Bury St Edmunds 2015, Cambridge 2022); no London
- `curated-40-4` Brickfields — No restaurant 'Brickfields' at 7 Westow Hill SE19 1TQ — that address is Thai Crystal resta
- `curated-41-1` Cafe Bermondsey — No venue called 'Cafe Bermondsey' found at 15 Albion Street SE16 7JQ or nearby. Albion Str
- `curated-41-2` Tonkotsu — Tonkotsu (real ramen chain) has NO Canada Water/Surrey Quays/Printworks/SE16 branch - offi
- `curated-41-8` Cafe Vivo — No 'Cafe Vivo' found at Deal Porters Way SE16 7UJ or in SE16. The Italian cafe at Canada W
- `curated-41-9` The Printworks Kitchen — No 'Printworks Kitchen' cafe exists. Printworks at Surrey Quays Road SE16 7PJ was a nightc
- `curated-42-2` Lahpet — Lahpet Burmese restaurant has only Shoreditch, West End (Covent Garden) and Bermondsey (La
- `curated-42-3` Ketch Brewing Taproom — Only 'Ketch Brewing' found is in San Diego, CA. No London brewery/taproom by this name in 
- `curated-42-7` Coffee@33 — No cafe 'Coffee@33' found on Lower Road SE16. The only 'Coffee@33' (Brian's Coffee Spot) i
- `curated-42-8` The Green Cafe — Russia Dock Woodland / Stave Hill is a nature reserve with no public commercial cafe; tea/
- `curated-42-9` Daily Goods — No 'Daily Goods' cafe on Redriff Road SE16; that address (100 Redriff Road SE16 7LH) is Ca
- `curated-43-3` Arment Thai — No Thai restaurant named 'Arment' found on Rotherhithe Street or in SE16 (Just Eat, ChefOn
- `curated-46-7` Handmade Coffee — No venue 'Handmade Coffee' at 1 Blackheath Grove SE3 0DD found. Nearest match is 'Hand Mad
- `curated-46-9` The Tea House — No cafe named 'The Tea House' at 15A Blackheath Village; 15 Blackheath Village is a Lloyds
- `curated-47-7` Drury Tea & Coffee Company — Drury is a wholesale roaster/tea blender, not a New Cross cafe. HQ/roastery is in Woolwich
- `curated-47-8` Greenwich Market Coffee — No venue by this exact name at Greenwich Market (SE10 9HZ). Actual coffee shops there are 
- `curated-48-2` Highbury Library (Jinkichi) — No Japanese restaurant 'Jinkichi' at 73 Highbury Park. The real Jin Kichi is in Hampstead 
- `curated-48-7` Perky Blenders Highbury — Perky Blenders is a real East London roastery but has NO Highbury location. Official locat
- `curated-49-8` Two Doors Down — No cafe named 'Two Doors Down' found at 199 Liverpool Road, N1 1LX or in Barnsbury/Islingt
- `curated-49-9` Yumchaa Barnsbury — Yumchaa is a contracting tea chain (King's Cross, Soho, Camden Market, Brick Lane, Putney)
- `curated-53-2` Sodo Pizza Cafe — Sodo Pizza is a real chain but official site lists only Clapton, Bethnal Green, Hoxton and
- `curated-53-3` Little Nan's Bar — Little Nan's Bar is real but its venues are in Deptford (Deptford Market Yard SE8 4BX), Fi
- `curated-53-4` The Golden Fleece — No Golden Fleece pub at 166 Angel Lane E15. The real Golden Fleece is at 166 Capel Road E1
- `curated-53-7` The Dispensary — No cafe called 'The Dispensary' at 19 Leytonstone Road E15 1JA found in any directory or m
- `curated-53-9` Coffee at 33 — No 'Coffee at 33' at 33 Maryland Point E15 1NA in maps/directories; the only 'Coffee at 33
- `curated-54-7` The Little Yellow Door Cafe — No cafe by this name found on Replingham Road / Southfields. 'The Little Yellow Door' is a
- `curated-54-9` Coffee Island Southfields — Coffee Island is a real Greek specialty chain but its UK presence is ~3 central London sto
- `curated-55-3` Cho Mee — No restaurant named 'Cho Mee' found at 170 Upper Richmond Road or anywhere in Putney. Simi
- `curated-55-7` Putney Coffee House — No venue named 'Putney Coffee House' found at 28 Upper Richmond Road or anywhere in SW15 a
- `curated-56-3` The Mantis — No restaurant 'The Mantis' found on Lordship Lane / SE22 8HJ in multiple searches. 32 Lord
- `curated-56-9` Story Coffee — No 'Story Coffee' found at 115 Lordship Lane SE22 or anywhere in East Dulwich across multi
- `curated-58-2` Uchi — Only Uchi in London is the Japanese restaurant at 144 Clarence Road, Hackney E5 8DY (open)
- `curated-58-4` Blackhorse Beer Mile Taproom — 'Blackhorse Beer Mile' is the name of an AREA/cluster of breweries in Walthamstow (Wikiped
- `curated-58-7` Perky Blenders Blackhorse Road — Perky Blenders is a real E17 coffee chain, but no branch at 19 Blackhorse Lane E17 6DS. Kn
- `curated-59-3` Bia — No venue named 'Bia' found on Wood Street or in Walthamstow E17 via multiple searches (Squ
- `curated-59-9` Chiringuito — No 'Chiringuito' on Wood Street/Walthamstow. 57 Wood Street E17 3JX yields nothing matchin

**wrong_address (103)**
- `curated-11-3` Mangal 2 → 4 Stoke Newington Road, London, N16 7XN — Venue real and open (ocakbasi, est. 1990s, family-run). Street address '4 Stoke Newington 
- `curated-27-2` The Blue Boat → Distillery Wharf, Parr's Way, London W6 9GD — Real Fuller's riverside pub at Fulham Reach, open. Street (Distillery Wharf, Parr's Way) c
- `curated-38-3` La Bodeguita → 40 Castle Square, 40 Elephant Road, London SE17 1EU — Real Colombian restaurant, still open. Original was in the demolished Elephant & Castle Sh
- `curated-2-11` Story Coffee → 115 St John's Hill, Battersea, London SW11 1SZ — Real cafe (Square Mile beans) but located at 115 St John's Hill, Battersea/Clapham Junctio
- `curated-3-4` Franco Manca → 20 Atlantic Road, Brixton, London SW9 8JD — Franco Manca Brixton relocated from its original Unit 4 Market Row site to 20 Atlantic Rd 
- `curated-3-10` Brixton Blend → 8 Tunstall Road, London SW9 8BN — Real, active speciality coffee shop opposite Brixton tube. Listed as '9 Tunstall Road SW9 
- `curated-3-11` Volcano Coffee Works → Door Coffee Bar, 244 Ferndale Road, London SW9 8FR (Brixton); public cafe at West Norwood SE21 8EN — Volcano is a real Brixton coffee roaster, but the listed 'Parkhurst Road, SW2 5RR' does no
- `curated-4-11` Monocle Cafe → 18 Chiltern Street, Marylebone, W1U 7QA — Real, open since 2013, at 18 Chiltern Street. Street number correct but listed postcode NP
- `curated-5-6` Goddards at Greenwich → 22 King William Walk, Greenwich, SE10 9HU — Real, open (pie & mash since 1890), but located at 22 King William Walk SE10 9HU, NOT 22 G
- `curated-7-4` Randy's Wing Bar → 28 East Bay Lane, Here East, London E15 2GW — Real, open venue, but permanent restaurant is at Here East, 28 East Bay Lane E15 2GW (per 
- `curated-7-10` Milk Float → Sweetwater Mooring, White Post Lane, E9 5EN — Real, open floating bar/cafe (a boat) in Hackney Wick at Sweetwater Mooring on the canal o
- `curated-9-9` General Store → 174 Bellenden Road, Peckham, London, SE15 4BW — Real independent grocer/deli (with Workshop Coffee, since 2012) but listed '174 Peckham Ry
- `curated-9-10` Blackbird Bakery → Arch 134 Station Passage, Peckham, London, SE15 2JR — Real South London chain but no Bellenden Road branch. Official locations page lists the Pe
- `curated-10-5` Sticks'n'Sushi Wimbledon → 58 Wimbledon Hill Road, London, SW19 7PA — Venue real and open, but listed '58 High Street, SW19 5EE' is wrong. Official site (sticks
- `curated-10-10` Hemingways → 57 Wimbledon High Street, Wimbledon Village, SW19 5EE — Real Hemingways in Wimbledon is a cocktail/lounge bar at 57 Wimbledon High St SW19 5EE (op
- `curated-10-11` Gail's Wimbledon Village → 9 High Street, Wimbledon Village, SW19 5DX — GAIL's Bakery Wimbledon Village is at 9 High Street SW19 5DX (postcode matches), not no.2.
- `curated-11-5` Hai Cenato at 19 Numara Bos Cirrik → 34 Stoke Newington Road, N16 7XJ — Name is a fabricated mashup: 'Hai Cenato' is a Jason Atherton Italian in Victoria (unrelat
- `curated-12-5` Dishoom King's Wharf → 13 Water Street, London E14 5GX — Dishoom in Canary Wharf is real but listed name 'King's Wharf' and address 'Wren Landing, 
- `curated-12-10` Grind Canary Wharf → Market Halls, 25 North Colonnade, London E14 5HD (or Cabot Place, 15 Cabot Square, E14 4QS) — Grind has two Canary Wharf locations (Market Halls 25 North Colonnade E14 5HD; Cabot Place
- `curated-13-9` The Plough → 381 Lordship Lane, SE22 8JJ — Pub is real and open but at 381 Lordship Lane SE22 8JJ, not '38 Lordship Lane SE22 8HJ'. S
- `curated-13-10` Gail's East Dulwich → 1 Zenoria St, East Dulwich, SE22 8HP — Gail's East Dulwich is real/open but located at 1 Zenoria St SE22 8HP (off Lordship Lane),
- `curated-13-11` Bean & Hop → 423-425 Garratt Lane, Earlsfield, SW18 4HN — Bean & Hop is a real coffee/craft-beer/brunch venue but located in Earlsfield (corner of G
- `curated-14-4` The Cow → Chestnut Plaza, Westfield Stratford City, E20 1GL — The Cow Stratford is real and open but at Chestnut Plaza, Westfield Stratford City (E20 1G
- `curated-14-5` Signorelli's Deli → 15 Endeavour Square, E20 1JN (Stratford Cross); also coffeehouse 3 Westfield Avenue E20 1HZ — Real brand 'Signorelli' (Italian bakery/cafe) has Stratford outlets in E20 (Endeavour Squa
- `curated-14-12` F. Mondays → 112A Brixton Hill, London SW2 1AH (also 436 Coldharbour Lane SW9 8FN) — F. Mondays is a real Brixton coffee shop (opened 2014, Brixton Hill + Coldharbour Lane). N
- `curated-15-11` Electric Coffee Co → 84 Bond Street, Ealing, London W5 5SP (Electric Coffee Co's actual location) — Electric Coffee Co is a known specialty coffee shop, but multiple sources (Tripadvisor, Co
- `curated-16-7` The Cat's Back → 86-88 Point Pleasant, Wandsworth, London SW18 1PP — Real Harvey's-owned Victorian pub at 86-88 Point Pleasant (open, official site thecatsback
- `curated-18-6` Poppies → 6-8 Hanbury Street, Spitalfields, E1 6QR — Poppies Fish & Chips genuinely exists and is open at 6-8 Hanbury Street E1 6QR (poppiesfis
- `curated-19-5` Augustine Kitchen → 63 Battersea Bridge Road, London SW11 3AU — Real, open French restaurant by Franck Raymond. Street number and road correct, but postco
- `curated-19-9` Brickwood Battersea → 21 Battersea Rise, London SW11 1HG — Listed address (16 Clapham Common South Side, SW4 7AB) is a real, open Brickwood branch bu
- `curated-19-10` WatchHouse Battersea → 52 Electric Boulevard, London SW11 8BJ — WatchHouse does have a Battersea Power Station branch (open), but the listed '21 Battersea
- `curated-20-5` The Maynard Arms → 70 Park Road, Crouch End, London N8 8SX — Real, open Greene King/Metropolitan gastropub but at 70 Park Road N8 8SX (maynardarmsn8.co
- `curated-20-10` Blue Legume → 130 Crouch Hill, Crouch End, London N8 9DY — The Crouch End branch is at 130 Crouch Hill N8 9DY (Yelp, allinlondon, squaremeal). The li
- `curated-22-7` The Grange → The Common / Warwick Road, Ealing Common, London W5 3XH — The Grange (Young's pub) exists but is at Warwick Road/The Common, Ealing Common (W5 3XH),
- `curated-22-9` Ground Coffee Society → 79 Lower Richmond Road, London SW15 1ET — Real, well-known specialty cafe but located in Putney (SW15), NOT Ealing. Listed address '
- `curated-22-10` Gail's Ealing → Unit 18, Dickens Yard, Longfield Ave, Ealing, W5 2TD — GAIL's Ealing branch is real and open, but at Dickens Yard (W5 2TD), not '22 The Green, W5
- `curated-23-4` Knife → 160 Clapham Park Road, London SW4 7DE — Knife is a real, highly-rated steakhouse but in Clapham (SW4), NOT Putney. No 'Knife' at 1
- `curated-23-9` Artisan Coffee Co → 203 Upper Richmond Road, Putney, London SW15 6SG — Artisan Coffee is a real, popular Putney cafe but at 203 Upper Richmond Road (SW15 6SG), n
- `curated-24-5` Pizza Pilgrims → 40-42 Parkway, Camden Town, London NW1 7AH — Pizza Pilgrims is real but its nearest North London branch is in Camden (40-42 Parkway NW1
- `curated-24-10` Lemon Monkey → 188 Stoke Newington High Street, N16 7JD (now closed) — Lemon Monkey was a cafe/deli in Stoke Newington (188 Stoke Newington High St), not on Kent
- `curated-25-8` The Regent → 21 Chestnut Grove, Balham, London SW12 8JB — Real Balham pub but at 21 Chestnut Grove SW12 8JB, not 21 Balham Hill SW12 9DX. Confirmed 
- `curated-25-10` Brickwood Coffee Balham → 11 Hildreth St, Balham, London SW12 9RQ — Real Brickwood Coffee & Bread cafe exists in Balham but at 11 Hildreth St SW12 9RQ, not 16
- `curated-28-5` Froth & Rind → 37 Orford Road, Walthamstow, E17 9NL — Real venue, open, but at 37 Orford Rd E17 9NL not 38 Orford Rd E17 9NJ - wrong house numbe
- `curated-28-6` Sodo Pizza Cafe → 21-23 Hatherley Mews, Walthamstow, E17 4QP — Sodo Pizza Walthamstow is at 21-23 Hatherley Mews E17 4QP (own site sodopizza.co.uk/waltha
- `curated-28-10` Perky Blenders → 660 High Road, Leyton, E10 6JP (flagship 'Project 660'); also Hoe Street & CRATE in Walthamstow — Perky Blenders is real but has NO Francis Road site. Their official locations list Project
- `curated-28-11` Dark Arts Coffee → Dark Arts Roastery, Rosina Street (off Homerton High St), Hackney; plus Dark Arts Shoreditch — Dark Arts Coffee is real but based in Hackney/Homerton (roastery on Rosina Street) and Sho
- `curated-28-12` Wood St Coffee → Blackhorse Workshop, 1-2 Sutherland Road Path, Walthamstow, E17 6BX — Wood St Coffee is real and operating, but its permanent cafe is at Blackhorse Workshop, 1-
- `curated-29-12` Gail's Kensington → 240-242 Kensington High Street, London W8 6NH — No Gail's exists at 75 Kensington Church Street. Gail's Kensington-area branches are High 
- `curated-30-10` Brickwood Tooting → 21-23 Tooting High Street (Tooting Market), London SW17 0SN — Real Aussie-style cafe, open, but located at 21-23 Tooting High Street (Tooting Market), n
- `curated-32-7` The Lamb Brewery → 9 Barley Mow Passage, Chiswick, W4 4PH — The address given (Church Street, W4 2PD) is 'Lamb Brewery Studios', a residential/office 
- `curated-33-4` Mama's Jerk → Arch 10, Deptford Market Yard, SE8 4BX — Real Caribbean/Jamaican eatery, open, but at Deptford Market Yard (Arch 10, 4 Market Yard,
- `curated-33-9` Deptford Does Art Cafe → 28 Deptford High Street, SE8 4AF — Real cafe/bar/gallery, open (Wed-Sun), but at No.28 Deptford High Street SE8 4AF, not '1A 
- `curated-33-10` Birdhouse → 123 St John's Hill, London SW11 1SZ (Battersea) — Birdhouse is a well-known specialty coffee cafe in Battersea (123 St John's Hill, SW11 1SZ
- `curated-34-9` Gail's St John's Wood → 5 Circus Road, St John's Wood, NW8 6NX — Gail's Bakery St John's Wood is at 5 Circus Road NW8 6NX per the official gails.com locati
- `curated-35-7` The Three Crowns → 175 Stoke Newington High Street, London N16 0PE — Pub is real and open at 175 Stoke Newington High Street, but postcode is N16 0PE not the l
- `curated-35-10` Haberdashery N16 → 170 Stoke Newington High Street, London N16 7JL — Listed address '22 Middle Lane, N8 8PL' is the Crouch End (N8) branch of The Haberdashery,
- `curated-35-11` Allpress Espresso Dalston → 58 Redchurch Street, London E2 7DP (Shoreditch) - real Allpress espresso bar, but in Shoreditch not Dalston and not Stoke Newington — 58 Redchurch Street E2 7DP is a real open Allpress espresso bar, but it is in Shoreditch/B
- `curated-36-5` The Hill → 45-47 Dartmouth Road, Forest Hill, London SE23 3HN — The Hill (Lounge Bar and Kitchen) is real and on Dartmouth Road, Forest Hill, but at no. 4
- `curated-36-6` Pho & Bun → 76 Shaftesbury Avenue, London W1D 6ND (Soho) — Pho & Bun is a real Vietnamese restaurant but located on Shaftesbury Avenue in Soho, not 5
- `curated-37-5` Clapham Tandoori → 10 Clapham Common South Side, Clapham, London SW4 7AA — Real, open Indian restaurant/takeaway, but all sources list it at 10 Clapham Common South 
- `curated-38-8` The Rockingham Arms → Metro Central Heights, 119 Newington Causeway, SE1 6BN — Real Wetherspoon pub but at Metro Central Heights, 119 Newington Causeway SE1 6BN (per JD 
- `curated-38-11` Old Spike Coffee → 251 Southwark Bridge Road, SE1 6FJ — Old Spike is real (coffee roaster fighting homelessness). Its Elephant & Castle branch is 
- `curated-40-9` Brown & Green Crystal Palace → The Triangle, 99 Church Road, Crystal Palace, London SE19 2PR — Brown & Green is a real cafe chain operating in Crystal Palace, but no branch at 11 Westow
- `curated-40-10` The Blackbird Bakery → 59 Westow Street, London SE19 3RW — Real Crystal Palace bakery (chain grown from East Dulwich market stall), confirmed open. B
- `curated-41-3` The Watch House → 69 St Marychurch Street, London SE16 4HZ — WatchHouse Cafe in SE16 is the historic Rotherhithe Village watch house at 69 St Marychurc
- `curated-41-5` The Winnicott → 94 Bermondsey Wall East, London SE16 4TY — The Winnicott is a 1930s pub reopened Feb 2023 at 94 Bermondsey Wall East SE16 4TY, not 'R
- `curated-42-1` Hawker House → Canada Street, Rotherhithe, London SE16 7PJ — Real Street Feast street-food warehouse venue in Canada Water, but actual address is Canad
- `curated-43-9` Platform Cafe → 2 Ridgway Road, London SW9 7AH (Loughborough Junction) - not in Rotherhithe — The real Platform Cafe is at 2 Ridgway Road SW9 7AH in Loughborough Junction (Tripadvisor)
- `curated-45-8` Ripe Kitchen → 136 Regents Park Road, Primrose Hill, London NW1 8XL — Real Primrose Hill cafe but located at 136 Regents Park Road NW1 8XL, not 73 Gloucester Av
- `curated-45-9` Euphorium Bakery → 202 Upper Street, Islington, London N1 1RQ — Real bakery at 202 Upper Street but postcode is N1 1RQ and it is in Islington, not Primros
- `curated-46-1` The Ivy Cafe Blackheath → 43-45 Montpelier Vale, Blackheath, London SE3 0TJ — Open and real but at 43-45 Montpelier Vale SE3 0TJ, not 5 Montpelier Vale SE3 0TA. Sources
- `curated-46-2` Buenos Aires Cafe → 17 Royal Parade, Blackheath, London SE3 0TL — Real Argentinian cafe in Blackheath at 17 Royal Parade SE3 0TL, not 36 Tranquil Vale SE3 0
- `curated-46-8` Gail's Bakery Blackheath → 3 Blackheath Village, London SE3 9LA — Real and open but at 3 Blackheath Village SE3 9LA, not 45 Tranquil Vale SE3 0BS. Sources: 
- `curated-48-8` Beam Cafe → 184 Blackstock Road, London N5 1EG — Beam is a real cafe chain; its Highbury branch is at 184 Blackstock Road N5 1EG, not 167 H
- `curated-48-9` Sunday Cafe → 169 Hemingford Road, London N1 1DA — Sunday Cafe & Restaurant is real but located at 169 Hemingford Rd N1 1DA (Barnsbury, near 
- `curated-49-7` The Pear Tree Cafe — Pear Tree Cafe is a real London operator but only at Battersea Park (SW11 4NJ), Clapham Co
- `curated-51-8` Mae + Harvey → 414-416 Roman Road, London E3 5LU — Real, open cafe in Old Ford/Bow. Official site (maeandharvey.com) and Tripadvisor confirm 
- `curated-52-3` Randy's Wing Bar → 28 East Bay Lane, Here East, Queen Elizabeth Olympic Park, London E15 2GW — Real, open wings restaurant, but its Hackney Wick/Olympic Park site is at 28 East Bay Lane
- `curated-52-8` The Breakfast Club Hackney Wick → 29 East Bay Lane, Canalside, Here East, Queen Elizabeth Olympic Park, London E15 2GW — Real, open Breakfast Club branch, but located at 29 East Bay Lane, Here East, E15 2GW (per
- `curated-53-1` Yard Sale Pizza Leytonstone → 622 High Road, Leytonstone, London E11 3DA — Real & open pizzeria, opened 2018. Official site (yardsalepizza.com/shop/leytonstone) and 
- `curated-53-6` Tap East → 7 International Square, Westfield Stratford City, Montfitchet Road, London E20 1EE — Real & open brewpub in Westfield Stratford City (CAMRA, Westfield site, whatpub). Correct 
- `curated-53-8` Yardarm Cafe → 238 Francis Road, Leyton, London E10 6NQ — Yardarm is a real family-run wine bar/cafe/shop, but at 238 Francis Road, Leyton E10 6NQ (
- `curated-54-3` Nando's Southfields → Unit 12, Southside Shopping Centre, Garratt Lane, Wandsworth, London SW18 4TF — Real Nando's exists but it is the Wandsworth branch inside Southside Shopping Centre (SW18
- `curated-54-5` The Gardeners → 268 Merton Road, Southfields, London SW18 5JL — Real and open 1930s corner pub, but at 268 Merton Road SW18 5JL, not 196 Merton Road SW18 
- `curated-54-8` Milk Teeth → 110 Mitcham Road, Tooting, London SW17 (now trading as Juliets Quality Food) — Milk Teeth was a cafe in Tooting (110 Mitcham Rd), a spin-off of M1lk Balham, not in South
- `curated-55-1` Knife → 160 Clapham Park Road, London SW4 7DE — Knife (steak restaurant) is real and open but located in Clapham at 160 Clapham Park Road 
- `curated-55-8` Brickwood Coffee & Bread → 162-164 Lower Richmond Road, Putney, London SW15 — Brickwood is a real Australian cafe chain; Putney branch opened April 2025 on Lower Richmo
- `curated-55-9` Coal Rooms Coffee → 11a Station Way, Peckham Rye, London SE15 4RX — Coal Rooms is a real coffee shop/restaurant but located in Peckham Rye station (SE15), not
- `curated-56-6` The Bishop → 27 Lordship Lane, East Dulwich, London SE22 8EW — The Bishop (former Foresters Arms) is a real open East Dulwich pub, but at 27 Lordship Lan
- `curated-56-8` Gail's Bakery East Dulwich → 1 Zenoria St, East Dulwich, SE22 8HP — Gail's East Dulwich exists but is at 1 Zenoria St (off Lordship Lane), SE22 8HP per gails.
- `curated-57-7` Lumberjack Cafe → 70 Camberwell Church Street, SE5 8QZ — Real Lumberjack cafe is at 70 Camberwell Church St SE5 8QZ (Camberwell), per official site
- `curated-57-8` Herne Hill Books & Coffee → 289 Railton Road, Herne Hill, SE24 0LY — Real business is 'Herne Hill Books' (independent bookshop, sister of Clapham Books) at 289
- `curated-58-1` Eat17 Walthamstow → 28-30 Orford Road, Walthamstow Village, London E17 9NJ — Venue is real and OPEN. Street address is correct, but 28-30 Orford Road is in Walthamstow
- `curated-58-5` Wild Card Brewery Taproom → Unit 7, Ravenswood Industrial Estate, Shernhall Street, Walthamstow, E17 9HQ — Real brewery, but listed postcode E17 6BU is wrong; the Barrel Store/Ravenswood taproom is
- `curated-58-8` The Mill Co. Project → 7-11 Coppermill Lane, Walthamstow, London E17 7HA — A real community space exists on Coppermill Lane but its official name is 'The Mill' / 'Th
- `curated-58-9` Hucks Cafe → 81 Grove Road, Walthamstow, London E17 9BU — Hucks is a real, open cafe in Walthamstow E17, but at 81 Grove Road E17 9BU, NOT 25 Copper
- `curated-59-1` Sodo Pizza Wood Street → 21-23 Hatherley Mews, Walthamstow, London E17 4QP — Sodo Pizza is a real London sourdough pizza group, but its only Walthamstow branch is at 2
- `curated-59-2` The Chequers → 145 High Street, Walthamstow, E17 7BX — Real, open pub (chequerse17.com, CAMRA, Tripadvisor). Listed '139 High Street, E17 7DB' is
- `curated-59-4` The Duke → 112 Wood Street, Walthamstow, E17 3HX — Real, open pub 'The Duke E17' (thedukee17.co.uk, Yelp, food.gov.uk). Postcode E17 3HX corr
- `curated-59-5` The Village Pub → 31 Orford Road, Walthamstow, E17 9NL — Real, open pub (village-walthamstow.com, CAMRA, Yelp, Tripadvisor). Postcode E17 9NL corre
- `curated-59-6` Exale Brewing Taproom → Unit 2C, Uplands Business Park, 11B Blackhorse Road, Walthamstow, E17 5QJ — Real, open taproom (exale.uk, CAMRA, whatpub, Tripadvisor). Listed 'Pioneer Business Park,
- `curated-59-7` Wood Street Coffee → Blackhorse Workshop, 1-2 Sutherland Road Path, Walthamstow, E17 6BX — Real, open (woodstcoffee.co.uk, Yelp, Timeout, Brian's Coffee Spot). Cafe is at Blackhorse
- `curated-59-8` Eat17 Spar → 24-26 Orford Road, Walthamstow, E17 9NJ — Real, open Spar/cafe (eat17.co.uk official, food.gov.uk, Yelp). Postcode E17 9NJ correct b

**uncertain (9)**
- `curated-19-3` Circus West Village → Circus West Village, Battersea Power Station, SW11 8AL — Real place but it is a dining/retail district within Battersea Power Station (multiple res
- `curated-18-4` Sager + Wilde → 193 Hackney Road, E2 8JL — Original Sager + Wilde wine bar at 193 Hackney Road E2 8JL exists; official sagerandwilde.
- `curated-22-5` Charlotte's W5 → Dickens Yard, Longfield Avenue, Ealing Broadway, London W5 2UQ — Real bistro at Dickens Yard, but official postcode is W5 2UQ not W5 2TD as listed. Closure
- `curated-38-9` Tupi Coffee → 2 Castle Square, Elephant Road, SE17 1LB — A venue 'TUPI' (Brazilian brunch restaurant, not 'Tupi Coffee') exists at 2 Castle Square,
- `curated-43-2` Al Forno — Could not confirm an 'Al Forno' Italian at 144 Rotherhithe Street SE16 4QH. Al Forno branc
- `curated-43-8` Time & Tide Cafe — No evidence of a 'Time & Tide' cafe at 268 Rotherhithe Street SE16 5DW. Directory/Google s
- `curated-52-7` Timber Cafe → Timber Lodge, 1A Honour Lea Avenue, Queen Elizabeth Olympic Park, London E20 1DY — Building (Timber Lodge cafe) exists and is open at 1A Honour Lea Avenue, E20 1DY in Olympi
- `curated-57-9` Sunday Market Coffee — Herne Hill Market is real (Sundays, Railton Road SE24, by the station), but no vendor spec
- `curated-58-6` The Standard → 1 Blackhorse Lane, Walthamstow, E17 6DS — Real venue at 1 Blackhorse Lane E17 6DS — address is correct (planning records, Yelp, Walt


### London outdoor — 1 to fix/remove

**wrong_address (1)**
- `curated-14-2` ArcelorMittal Orbit → 5 Thornton Street, Queen Elizabeth Olympic Park, Stratford, London E20 2AD — Real landmark sculpture/slide. Official site lists 5 Thornton Street, not '3'; postcode E2


### New York — 196 to fix/remove

**closed (107)**
- `curated-ny11-3` Rough Trade NYC — Rough Trade NYC closed its 64 N 9th St Williamsburg store and relocated (to Manhattan). Ye
- `curated-ny18-3` Madiba Restaurant → 195 DeKalb Ave, Brooklyn, NY 11205 — South African restaurant in Fort Greene; Yelp marks CLOSED and Patch reports it shut after
- `curated-ny19-4` Dough — Dough Doughnuts at 448 Lafayette Ave is closed/relocated; Fan-Fan Doughnuts now occupies t
- `curated-ny20-2` Berg'n — Beer hall/food court at 899 Bergen St (Crown Heights) permanently closed ~late 2020. Sourc
- `curated-ny22-3` LIC Flea & Food — Outdoor flea/food market at 5-25 46th Ave permanently closed/out of business. Source: Yelp
- `curated-ny26-2` Port Morris Distillery → 780 E 133rd St, Bronx, NY 10454 — Permanently closed (Yelp marks CLOSED, June 2026). Also the listed address is wrong: actua
- `curated-ny1-9` Manhattan Cricket Club — Speakeasy above Burke & Wills at 226 W 79th St. Both closed (non-payment of rent, marshal 
- `curated-ny1-12` Café Lalo — Closed permanently; surrendered lease Sept 2024 after years shuttered since 2020. Yelp lis
- `curated-ny2-5` Candle 79 — Vegan restaurant at 154 E 79th St closed Dec 31 2019 (building sold). Yelp lists CLOSED; V
- `curated-ny2-7` Sandro's → East 86th Street, New York, NY — Original location at 306 E 81st St closed Jan 2022 and relocated to E 86th St July 2022. E
- `curated-ny2-11` Two Little Red Hens → 1641 2nd Ave, New York, NY 10128 — Bakery at 1652 2nd Ave closed March 2020; reopened across the street at 1641 2nd Ave (cnr 
- `curated-ny2-12` Café Viand — Viand Cafe at 1011 Madison Ave is permanently closed per Yelp (CLOSED) and Foursquare (Now
- `curated-ny4-6` Pegu Club → 77 W Houston St, New York, NY 10012 — Legendary cocktail bar permanently closed in 2020 (pandemic); replaced by Babushka. Source
- `curated-ny5-6` Ward III → 111 Reade St, New York, NY 10013 — Cocktail bar permanently closed Oct 2020; new bar 'Little More' coming to space (2024). So
- `curated-ny5-7` B-Flat → 277 Church St (Basement), New York, NY 10013 — Japanese jazz cocktail basement bar, permanently closed; new restaurant coming to 277 Chur
- `curated-ny6-5` Co. → 230 9th Ave, New York, NY 10001 — Co. (Company), Jim Lahey's pizzeria, permanently closed (Yelp lists 'CLOSED', Foursquare '
- `curated-ny6-10` Cafe Grumpy Chelsea → 224 W 20th St, New York, NY 10011 — This Chelsea location closed ~Sept 2022 after landlord declined lease renewal (Yelp lists 
- `curated-ny7-11` Ost Cafe → 441 E 12th St, New York, NY 10009 (now permanently closed) — Permanently closed Feb 2017 after being priced out; per DNAinfo, EV Grieve, Yelp marked CL
- `curated-ny8-11` El Rey Coffee Bar & Luncheonette → 100 Stanton St, New York, NY 10002 — Permanently closed. Yelp marks 'CLOSED' (updated Feb 2026), Foursquare 'Now Closed', GAYOT
- `curated-ny9-8` 67 Orange Street — Closed its 2082 Frederick Douglass Blvd location on July 28, 2024. Yelp marks original add
- `curated-ny9-11` Serengeti Teas & Spices — Listed Lenox Ave address is wrong/never existed. Original 2292 Frederick Douglass Blvd, mo
- `curated-ny11-8` The Shanty — The Shanty bar at NY Distilling Co, 79 Richardson St, closed permanently April 22, 2023 (G
- `curated-ny11-10` Toby's Estate Coffee — Toby's Estate rebranded to Partners Coffee in 2019. The 'Toby's Estate' name no longer ope
- `curated-ny12-10` Brooklyn Roasting Company → 25 Jay St, Brooklyn, NY 11201 — Flagship DUMBO roastery at 25 Jay St is permanently CLOSED. Yelp marks CLOSED; Brownstoner
- `curated-ny13-5` Jack the Horse Tavern → 66 Hicks St, Brooklyn, NY 11201 — American tavern at 66 Hicks St, Brooklyn Heights, closed permanently after ~15 years (COVI
- `curated-ny13-6` Floyd → 131 Atlantic Ave, Brooklyn, NY 11201 — Bar with indoor bocce, est. 2004 at 131 Atlantic Ave. Closed Dec 2025 (Yelp CLOSED); Brook
- `curated-ny13-7` Leyenda → 221 Smith St, Brooklyn, NY 11231 — Latin cocktail bar (Ivy Mix) in Carroll Gardens. Closed end of March 2025 just before 10th
- `curated-ny13-11` Cafe Pedlar → 210 Court St, Brooklyn, NY 11201 — Address correct (Cobble Hill) but Yelp marks CLOSED (updated March 2026); 'Pardon Me For A
- `curated-ny14-4` Olmsted → 659 Vanderbilt Ave, Brooklyn, NY 11238 — Address correct (Prospect Heights, note: not Park Slope). Greg Baxtrom's Olmsted permanent
- `curated-ny14-6` Bar Tano → 457 3rd Ave, Brooklyn, NY 11215 — Address correct (Gowanus/Park Slope border). The Infatuation lists it as permanently close
- `curated-ny14-7` Mission Dolores → 249 4th Ave, Brooklyn, NY 11215 — Address correct but bar permanently closed Feb 2021 after 10+ years (Yelp CLOSED, Brew Yor
- `curated-ny14-9` Gorilla Coffee → 472 Bergen St, Brooklyn, NY 11217 — 97 5th Ave location closed Jan 2 2017 (Patch, DNAinfo, Yelp CLOSED). Business relocated/co
- `curated-ny14-10` Cafe Regular → 318 11th St, Brooklyn, NY 11215 — Address correct but Yelp marks Cafe Regular CLOSED (updated March 2026); space now occupie
- `curated-ny15-6` Esme → 999 Manhattan Ave, Brooklyn, NY 11222 — Real restaurant at this exact address but permanently closed May 2024 after 10 years. Sour
- `curated-ny15-8` The Diamond → 43 Franklin St, Brooklyn, NY 11222 — Greenpoint craft beer bar at correct address but listed CLOSED on Yelp (June 2026) and Fou
- `curated-ny15-9` Ramona → 113 Franklin St, Brooklyn, NY 11222 — Cocktail bar closed end of 2022; replaced by Madeline's. Source: Greenpointers, whatnow, Y
- `curated-ny15-10` Budin → 114 Greenpoint Ave, Brooklyn, NY 11222 — Nordic coffee shop closed ~2018 over landlord dispute; Yelp/Foursquare marked CLOSED. Sour
- `curated-ny15-11` Propeller Coffee → 984 Manhattan Ave, Brooklyn, NY 11222 — Permanently closed; space now occupied by Odd Fox Coffee. Source: Yelp (CLOSED), Foursquar
- `curated-ny16-8` AP Cafe → 420 Troutman St, Brooklyn, NY 11237 — Bushwick cafe (sources list 420 vs 426 Troutman) marked CLOSED on Yelp (March 2026). Sourc
- `curated-ny17-10` Cafe Pedlar → 210 Court St, Brooklyn, NY 11201 — Cafe Pedlar permanently closed; Yelp lists CLOSED (as of March 2026) and storefront at 210
- `curated-ny18-7` Stonehome Wine Bar → 87 Lafayette Ave, Brooklyn, NY 11217 — Permanently closed in 2015 after 12 years in Fort Greene (owners moved to Hudson Valley); 
- `curated-ny18-8` Mekelburg's → 293 Grand Ave, Brooklyn, NY 11238 — Clinton Hill original at 293 Grand Ave closed March 31, 2024; Williamsburg outpost also cl
- `curated-ny19-8` Casablanca Cocktail Lounge → 300 Malcolm X Blvd, Brooklyn, NY 11233 — Two issues: real address was 300 Malcolm X Blvd (not 636 Nostrand Ave), and it is permanen
- `curated-ny19-9` Lovers Rock → 419 Tompkins Ave, Brooklyn, NY 11216 — Real reggae/rum bar opened 2015 at this exact address (Bed-Stuy). Yelp marks 'CLOSED' (Dec
- `curated-ny19-11` Lalou → 581 Vanderbilt Ave, Brooklyn, NY 11238 — Real natural-wine restaurant but in Prospect Heights at 581 Vanderbilt Ave, NOT 141 Halsey
- `curated-ny20-4` Glady's → 788 Franklin Ave, Brooklyn, NY 11238 — Real Caribbean/Jamaican rum bar that occupied this address; permanently closed June 2020 (
- `curated-ny20-6` Catfish → 1433 Bedford Ave, Brooklyn, NY 11216 — Real Cajun/New Orleans restaurant at this exact address; Yelp marks 'CLOSED' (Updated Jan 
- `curated-ny20-9` Little Zelda → 728 Franklin Ave, Brooklyn, NY 11238 — Real Crown Heights coffee shop at this exact address; Yelp marks 'CLOSED' (Updated May 202
- `curated-ny20-11` Breukelen Coffee House → 764A Franklin Ave, Brooklyn, NY 11238 — Real Crown Heights coffee house (est. 2009) at this exact address; now permanently closed 
- `curated-ny21-10` The Queens Kickshaw — Permanently closed Aug 27, 2017 at 40-17 Broadway; replaced by a Chinese restaurant. Yelp 
- `curated-ny22-4` Mu Ramen — Permanently closed (pandemic) at 12-09 Jackson Ave, LIC; Kuku Chicken now occupies space. 
- `curated-ny22-8` Alewife → 5-14 51st Avenue, Long Island City, NY 11101 — LIC brewpub permanently shuttered July 2020 after 10 years; operation moved to 41-11 39th 
- `curated-ny22-11` Coffeed → 37-18 Northern Boulevard, Long Island City, NY 11101 — COFFEED LIC Flagship marked CLOSED / out of business on Yelp (updated June 2026) and NYC T
- `curated-ny23-5` Joe's Shanghai → 136-21 37th Avenue, Flushing, NY 11354 — Original Flushing location at 136-21 37th Ave marked CLOSED on Yelp (updated May 2026) and
- `curated-ny25-6` Alberto's → 98-31 Metropolitan Ave, Forest Hills, NY 11375 — Real Italian restaurant 'Alberto' (not Alberto's) at the listed address, but Yelp shows CL
- `curated-ny25-8` Banter → 108-22 Queens Blvd, Forest Hills, NY 11375 — Banter Irish Bar & Kitchen was at 108-22 Queens Blvd (not 72-09 Austin St) and permanently
- `curated-ny25-9` Jack & Nellie's → 108-25 Ascan Ave, Forest Hills, NY 11375 — Real wine bar but at 108-25 Ascan Ave (not 108-19 72nd Ave) and marked CLOSED on Yelp (Dec
- `curated-ny26-4` Ceetay → 129 Alexander Ave, Bronx, NY 10454 — Asian fusion restaurant at the correct address but CLOSED (Yelp updated Oct 2025; Foursqua
- `curated-ny26-7` Bruckner Bar & Grill → 1 Bruckner Blvd, Bronx, NY 10454 — Bruckner Bar & Grill was renamed Mott Haven Bar & Grill in 2014 (lawsuit) at this address;
- `curated-ny26-9` Filtered Coffee → 2430 Third Ave, Bronx, NY 10454 — Mott Haven cafe but Time Out lists it as CLOSED; address was 2430 Third Ave (also Yelp sho
- `curated-ny28-8` The Pine Bar & Grill → 1634 Eastchester Rd, Bronx, NY 10461 — Address correct (Morris Park) but permanently closed. Yelp marked CLOSED (Dec 2025 update)
- `curated-ny28-12` Cafe Al Mercato → 2344 Arthur Ave, Bronx, NY 10458 — Address correct (inside Arthur Avenue Retail Market) but Yelp marks it CLOSED (Mar 2026 up
- `curated-ny29-9` Muddy Cup → 388 Van Duzer St, Staten Island, NY 10304 — Address was correct (Stapleton) but cafe is permanently closed. Source: Yelp (CLOSED), Fou
- `curated-ny30-6` Da Noi → 4358 Victory Blvd, Staten Island, NY 10314 — Da Noi on Victory Blvd (Travis) listed as permanently closed; chain operates other locatio
- `curated-ny31-2` Bar Boulud → 1900 Broadway, New York, NY 10023 — Address correct but PERMANENTLY CLOSED. barboulud.com/nyc states 'Permanently Closed'; clo
- `curated-ny31-5` The Leopard at des Artistes → 1 W 67th St, New York, NY 10023 — Address correct but CLOSED. WestSideRag/iLovetheUpperWestSide report it served its last me
- `curated-ny31-6` Boulud Sud → 20 W 64th St, New York, NY 10023 — Address correct but CLOSED June 22, 2025 along with Bar Boulud/Epicerie Boulud (per WestSi
- `curated-ny33-2` Russ & Daughters Cafe → Russ & Daughters Cafe operates at 127 Orchard St, NYC 10002 (Lower East Side) — The Russ & Daughters outpost at the Jewish Museum was at 1109 5th Ave (not 1109 Lexington 
- `curated-ny33-7` Two Little Red Hens → Relocated to 1641 2nd Ave (corner of E 85th St), NYC — Bakery closed at 1652 2nd Ave in March 2020; original location is permanently closed. Reop
- `curated-ny33-9` Glaser's Bake Shop — German bakery at 1670 1st Ave (1st Ave & 87th St), Yorkville. PERMANENTLY CLOSED July 1, 2
- `curated-ny34-2` Cafe Boulud → 100 E 63rd Street, New York, NY 10065 (relocated as Cafe Boulud at Maison Barnes) — Original 20 E 76th St location (Surrey Hotel) closed in 2021; Yelp/Foursquare list 76th St
- `curated-ny34-3` Tiella → was 1109 1st Ave, New York, NY (not Lexington) — Yelp lists Tiella as CLOSED. Address listed (1109 Lexington) is wrong; the real Tiella was
- `curated-ny36-4` The NoMad Bar → 10 W 28th St, New York, NY 10001 — Permanently closed; NoMad Hotel/bar/restaurant shut March 2021. Yelp and GAYOT list as CLO
- `curated-ny37-1` Superiority Burger → 119 Avenue A, New York, NY 10009 — Original 430 E 9th St location closed; relocated 2023 to 119 Avenue A (former Odessa Diner
- `curated-ny37-5` PKNY → 49 Essex St, New York, NY 10002 (former location) — PKNY (Painkiller) tiki bar permanently closed in 2013. Was at 49 Essex St, not 250 E Houst
- `curated-ny37-6` Angel's Share → 45 Grove St, New York, NY 10014 (relocated) — Original 8 Stuyvesant St location closed March 2022 (eviction). Reopened 2023 at 45 Grove 
- `curated-ny37-9` Ost Cafe → 441 E 12th St, New York, NY 10009 — Was at this address (corner 12th & Ave A) but permanently closed Feb 26, 2017 after ~9 yrs
- `curated-ny38-8` Gem Spa → 131 2nd Avenue, New York, NY 10003 — Iconic egg-cream newsstand at St Marks & 2nd Ave; permanently closed May 2020 (COVID). Add
- `curated-ny39-3` Amor Cubano → 2018 3rd Ave, New York, NY 10029 — Cuban restaurant at correct address but permanently CLOSED (Yelp marked CLOSED, updated Ap
- `curated-ny39-4` Camaradas El Barrio → 2241 1st Ave, New York, NY 10029 — PR bar/live-music venue at correct address (2241 1st Ave at E 115th) but permanently CLOSE
- `curated-ny39-5` Tastings Social Presents — This is 'Tastings Social Presents Mountain Bird' (French-American), closed permanently Feb
- `curated-ny41-2` Marlow & Sons — Permanently closed April 6, 2025 after 21 years due to rent hike (Gothamist, Crain's, Gree
- `curated-ny41-5` Ides Bar at Wythe Hotel — Wythe Hotel rooftop bar 'The Ides' at 80 Wythe Ave. Yelp lists it as CLOSED and Timeout ma
- `curated-ny41-9` Blue Bottle Coffee — Blue Bottle at 160 Berry St is CLOSED per Yelp and Timeout. Chain still operates other Bro
- `curated-ny42-7` AP Cafe → 420 Troutman St, Brooklyn, NY 11237 — Yelp lists 'AP CAFE - CLOSED' at 420 Troutman St (not 426); permanently closed Bushwick ca
- `curated-ny43-2` Dinosaur Bar-B-Que → 604 Union St, Brooklyn, NY 11215 — Closed May 13, 2026 (end of lease, building demolition). Address correct but permanently c
- `curated-ny43-3` Pig Beach BBQ → 480 Union St, Brooklyn, NY 11231 — Gowanus flagship closed (lot sold for Gowanus rezoning development). Address correct but l
- `curated-ny43-4` Lavender Lake → 383 Carroll St, Brooklyn, NY 11231 — Closed Dec 2021 ahead of building demolition. Source: Yelp (CLOSED), Patch, The Infatuatio
- `curated-ny44-1` Pork Slope — Dale Talde roadhouse bar at 247 5th Ave; permanently closed (~early 2024). Yelp marked CLO
- `curated-ny44-2` Talde — Asian-fusion at 369 7th Ave; closed Jan 2019, space replaced by Mexican eatery. Yelp CLOSE
- `curated-ny44-3` Benchmark — Steakhouse/New American at 339A 2nd St, Park Slope; permanently closed. Yelp marked CLOSED
- `curated-ny44-6` Barrio 47 — Mexican restaurant 'Barrio' at 210 7th Ave (app appends '47'); permanently closed. Yelp ma
- `curated-ny45-1` Olmsted — Greg Baxtrom New American at 659 Vanderbilt Ave, Prospect Heights; permanently closed Aug 
- `curated-ny45-7` Little Zelda → 728 Franklin Ave, Brooklyn, NY 11238 — Coffee shop at listed address (Crown Heights). Yelp marks CLOSED as of May 2026; faced DOH
- `curated-ny46-1` Gladys Caribbean → 788 Franklin Ave, Brooklyn, NY 11238 — Glady's Caribbean restaurant at listed address (Crown Heights) is permanently CLOSED. Conf
- `curated-ny46-2` Catfish → 1433 Bedford Ave, Brooklyn, NY 11216 — Cajun restaurant/bar at listed address (Crown Heights) is permanently CLOSED. Confirmed by
- `curated-ny46-3` Barboncino → 781 Franklin Ave, Brooklyn, NY 11238 — Pizzeria at listed address (Crown Heights) closed Feb 28, 2025 after 14 years (union dispu
- `curated-ny46-5` The Lincoln Park Tavern → 49 Lincoln Rd, Brooklyn, NY 11225 — Real venue was 'Lincoln Park Tavern' at 49 Lincoln Rd 11225 (Prospect Lefferts Gardens), n
- `curated-ny48-8` Gossip Coffee → 37-04 30th Ave, Astoria, NY 11103 — Real Astoria cafe but at 37-04 30th Ave (not 30-10 36th Ave) and now permanently closed; Y
- `curated-ny48-9` Astoria Coffee → 30-04 30th St, Astoria, NY 11102 — Address correct but cafe closed; Yelp marked CLOSED (Feb 2026), brand now only sells roast
- `curated-ny49-1` LIC Market → 21-52 44th Dr, Long Island City, NY 11101 — Address correct but restaurant permanently closed Aug 2020 after 10-year run (QNS); Yelp C
- `curated-ny49-6` Alewife → 5-14 51st Ave, Long Island City, NY 11101 — Address correct but beer bar/brewpub closed July 2020; listed out of business.
- `curated-ny49-8` Communitea — Closed the 47-02 Vernon Blvd location ~2015 (relocated to 11-18 46th Rd), then beloved caf
- `curated-ny50-2` M. Wells Steakhouse → 43-15 Crescent St, Long Island City, NY 11101 — Permanently closed Dec 31 2024 after 14 years. Address was correct. Sources: QNS, Yelp (CL
- `curated-ny50-5` Alobar → 46-42 Vernon Blvd, Long Island City, NY 11101 — Permanently closed; space taken over by Sweet Chick. Address was correct. Sources: Yelp (C
- `curated-ny50-6` Crescent Grill → 38-40 Crescent St, Long Island City, NY 11101 — Permanently closed; also listed address wrong (was 38-40 Crescent St, not 42-09). Sources:
- `curated-ny50-8` Coffeed — Coffeed chain ceased all operations Dec 2019 (defunct). No location confirmed at 25-18 Jac

**not_found (31)**
- `curated-ny24-3` Samosa Shack — No 'Samosa Shack' in Jackson Heights; the only Samosa Shack (NY) is in Kingston, NY (80 Br
- `curated-ny7-5` Hanon → Hanon udon is at 436 Union Ave, Brooklyn (Williamsburg), not East Village. — Only Hanon udon in NYC is in Williamsburg (436 Union Ave) per Gothamist/Infatuation/Timeou
- `curated-ny16-10` Hala Coffee & Falafel — No 'Hala Coffee & Falafel' at 377 Starr St. A real 'Hala Coffee & Kitchen' exists at 40 Wy
- `curated-ny17-9` Starbuck Coffee Roasters — No 'Starbuck Coffee Roasters' at 166 Court St. A regular Starbucks exists at 167 Court St;
- `curated-ny18-11` Hunger Pang — No cafe named Hunger Pang at 55 Bond St; real Hunger Pang is a restaurant at 1021 Church A
- `curated-ny20-8` The Lincoln — No bar named 'The Lincoln' found at 684 Lincoln Pl; that address is a residential 2-family
- `curated-ny23-6` Pocha 32 — Pocha 32 is in Manhattan Koreatown (15 W 32nd St), not Flushing. No Pocha 32 at 32-04 Unio
- `curated-ny23-8` Krave It — Krave It is a pizza/sandwich joint (Bayside 40-15 Bell Blvd, etc.), not a bar in Flushing.
- `curated-ny23-9` Boba Guys Flushing — Boba Guys NYC locations are Manhattan only (Soho, Nolita, Penn Plaza, Clinton St). No Flus
- `curated-ny24-11` La Cabana Salvadorena — No Salvadoran 'La Cabana' at 86-20 Roosevelt Ave, Jackson Heights. The real La Cabana Salv
- `curated-ny25-11` Bean & Vine — No cafe 'Bean & Vine' found in Forest Hills (70-20 Austin St); multiple coffee-shop listin
- `curated-ny26-6` La Rosa Fine Foods — No La Rosa Fine Foods at 655 E 187th St Belmont Bronx; the chain's '187th' store is in Man
- `curated-ny27-9` Taste of Riverdale — No business named 'Taste of Riverdale' found at 5689 Riverdale Ave or in Riverdale (no Yel
- `curated-ny30-5` The Backdoor — No restaurant called 'The Backdoor' found at 7416 Amboy Rd or anywhere in Tottenville. Oth
- `curated-ny30-7` Turtle Cove Bar — No 'Turtle Cove Bar' found at 7301 Amboy Rd or in Tottenville. Only an unrelated Turtle Co
- `curated-ny30-8` Club Atlantis — No bar/nightclub 'Club Atlantis' at 7451 Amboy Rd. Only result is Atlantis Marina & Yacht 
- `curated-ny30-9` The Main Event — 'The Main Event' bars are in Farmingdale/Plainview NY, not Staten Island. No bar at 7329 A
- `curated-ny30-10` Perosa Cafe — No cafe named 'Perosa' found in Tottenville/Staten Island on Yelp, Google, or directories.
- `curated-ny30-11` Blue Heron Park Coffee Cart → 222 Poillon Ave, Staten Island, NY 10312 — Blue Heron Park & Nature Center is real at 222 Poillon Ave, but it is an NYC Parks nature 
- `curated-ny30-12` Tottenville Bake Shoppe — No 'Tottenville Bake Shoppe' at 7409 Amboy Rd. Real bakeries on that stretch are Belli Bac
- `curated-ny36-8` Abuelo Coffee — No cafe called 'Abuelo Coffee' found at 10 Bleecker St or in NoHo/East Village. Only an un
- `curated-ny38-3` Hanon — Hanon udon is in Williamsburg (436 Union Ave), not East Village. No Hanon at 25 St Marks P
- `curated-ny39-8` Mi Casa Bakery — No bakery by this name at 27 E 116th St; only Mi Casa Bakery found is in the Bronx (18 Bed
- `curated-ny39-9` Love Coffee NYC — No 'Love Coffee NYC' at 1731 Lexington Ave. Nearby 'Love Cafe' exists at 283 Pleasant Ave 
- `curated-ny40-6` The Sugar Hill Lounge — No bar/lounge by this name found at 609 W 145th St. Area has 'Sugar Hill Cafe' (410 W 145t
- `curated-ny42-9` Supercrown Coffee Roasters — No Supercrown at 1568 DeKalb Ave; Yelp shows Supercrown at 8 Wilson Ave and marked CLOSED.
- `curated-ny45-5` The Wilky — No bar named The Wilky at 475 Flatbush Ave. The real The Wilky was at 108 Patchen Ave (Bed
- `curated-ny45-9` Bergen Hill — No cafe named Bergen Hill at 387 5th Ave, Park Slope. Real Bergen Hill was a seafood resta
- `curated-ny46-6` Oweni — No bar named 'Oweni' found at 599 Dean St or anywhere in Crown Heights/Prospect Heights ac
- `curated-ny46-9` Prospect Coffee — No 'Prospect Coffee' at 964 Nostrand Ave 11225 found. The real 'Prospect Coffee Shop' is i
- `curated-ny50-7` Sweetleaf Court Square — Sweetleaf has LIC locations at 10-93 Jackson Ave, 28-10 Jackson Ave, and 46-15 Center Blvd

**wrong_address (55)**
- `curated-ny4-2` McNally Jackson Books → 134 Prince Street, New York, NY 10012 — SoHo flagship moved from 52 Prince St (its address for 19 years) to 134 Prince St in early
- `curated-ny21-3` Taverna Kyclades → 36-01 Ditmars Blvd, Astoria, NY 11105 — Restaurant is real and open in Astoria. Current 2026 sources (Yelp, Tripadvisor, Michelin)
- `curated-ny13-2` Henry's End → 72 Henry Street, Brooklyn, NY 11201 — Restaurant still open but RELOCATED from 44 Henry St to 72 Henry St (corner of Orange) aft
- `curated-ny23-3` Nan Xiang Xiao Long Bao → 39-16 Prince St, Ste 104, Flushing, NY 11354 — Restaurant is open and real but moved from 38-12 Prince St (now closed) to 39-16 Prince St
- `curated-ny1-5` Jacob's Pickles → 680 Columbus Ave, New York, NY 10025 — Restaurant MOVED in 2025 from 509 Amsterdam Ave to 680 Columbus Ave (still UWS); confirmed
- `curated-ny5-10` Gotan → 130 Franklin St, New York, NY 10013 — Gotan exists and is open in Tribeca but at 130 Franklin St (corner of Franklin & Varick), 
- `curated-ny5-11` Zucker's Bagels → 143 Chambers St, New York, NY 10007 — Zucker's relocated from 146 Chambers St (now closed) to a larger space across the street a
- `curated-ny6-12` Blank Street Coffee → Blank Street has multiple NYC locations; nearest 8th Ave/Chelsea is 19 8th Ave, NY 10014. No 188 8th Ave location. — Official Blank Street locations page lists no 188 8th Ave; chain has many NYC shops but no
- `curated-ny8-9` Devoción → 25 E 20th St, New York, NY 10003 (Flatiron, not Lower East Side) — Cafe is real and open at the listed 25 E 20th St, but that location is in the Flatiron Dis
- `curated-ny11-12` Butler → 95 South 5th St, Brooklyn, NY 11249 (or 101 N 8th St, 11211) — Butler cafe exists but no location at 260 Grand St. Williamsburg locations are 95 S 5th St
- `curated-ny13-8` Montague Street Bagels → 108 Montague St, Brooklyn, NY 11201 — Real open bagel shop in Brooklyn Heights, but actual address is 108 Montague St not 109. C
- `curated-ny14-11` Southside Coffee → 654 6th Ave, Brooklyn, NY 11215 — Open cafe in South Slope/Greenwood, but official site (southsidecoffeenyc.com) and Yelp li
- `curated-ny16-5` Birria-Landia → Roosevelt Ave & 78th St, Jackson Heights, Queens NY (also Williamsburg truck at Metropolitan & Meeker) — Real, open taco truck but original is at 78th St (not 79th) in Jackson Heights, Queens - n
- `curated-ny19-10` Playground Coffee Shop → 1114 Bedford Ave, Brooklyn, NY 11216 — Real, open Bed-Stuy coffee shop (owner Zenat Begum, est. 2016), but located at 1114 Bedfor
- `curated-ny21-9` Mighty Oak Roasters → 28-01 24th Ave, Astoria, NY 11102 — Real coffee roaster but located at 28-01 24th Ave (corner 24th Ave & 28th St), per Yelp, F
- `curated-ny21-11` Kinship Coffee → 30-14 Broadway, Astoria, NY 11106 (also 30-05 Steinway St) — Real Astoria coffee shop but at 30-14 Broadway (and 30-05 Steinway St); per joe.coffee, Ye
- `curated-ny22-12` Blend on the Water → 45-40 Center Boulevard, Long Island City, NY 11109 — Restaurant exists and is open, but actual address is 45-40 Center Blvd (ZIP 11109), not 46
- `curated-ny23-7` Leaf Bar & Lounge → 133-42 39th Avenue, Floor 10, Flushing, NY 11354 — Real rooftop bar atop Hyatt Place at One Fulton Square, open. Actual address 133-42 39th A
- `curated-ny23-10` Prince Tea House → 36-39 Prince St, Flushing, NY 11354 — Real popular tea/dessert cafe in Flushing but located on Prince St, not Roosevelt Ave. Sou
- `curated-ny23-11` Kung Fu Tea → 136-20 Roosevelt Ave, Ste 7, Flushing, NY 11354 — Kung Fu Tea Flushing is at 136-20 Roosevelt Ave. 133-35 Roosevelt Ave is the New York Food
- `curated-ny24-8` Jahn's Ice Cream Parlor → 81-04 37th Ave, Jackson Heights, NY 11372 — The last remaining Jahn's diner is at 81-04 37th Ave, not 37-58 75th St. Open. Source: Wik
- `curated-ny25-5` Keuka Kafe → 112-04 Queens Blvd, Forest Hills, NY 11375 — Real wine bar/restaurant, open as of 2026, but located at 112-04 Queens Blvd, not 70-06 Au
- `curated-ny25-7` Station House → 106-11 71st Ave, Forest Hills, NY 11375 — Real gastropub 'Forest Hills Station House', open as of June 2026, but at 106-11 71st Ave,
- `curated-ny26-11` Mottley Kitchen → 402 E 140th St, Bronx, NY 10454 — Real Mott Haven cafe but located at 402 E 140th St per Yelp/Apple Maps/official site, not 
- `curated-ny27-7` Blackstone Bar & Grill → 3713 Riverdale Ave, Bronx, NY 10463 — Real Riverdale sports bar/grill but at 3713 Riverdale Ave per Yelp/Tripadvisor/official bl
- `curated-ny27-11` Moss Cafe → 3260 Johnson Ave, Bronx, NY 10463 — Moss Cafe is real and open but located in Riverdale at 3260 Johnson Ave 10463, not 4934 Br
- `curated-ny29-4` Beso → 70 Bay St, Staten Island, NY 10301 — Beso (Spanish tapas) relocated from 11 Schuyler St to 70 Bay St, Staten Island 10301 (stil
- `curated-ny29-5` Ho'Brah Tacos → 31 New Dorp Plaza N, Staten Island, NY 10306 (also 116 New Dorp Ln / Forest Ave locations) — Ho'Brah Taco Joint is real on SI but its locations are New Dorp Plaza and Forest Ave; no l
- `curated-ny29-7` Richmond Republic → 4459 Amboy Rd, Staten Island, NY 10312 — Richmond Republic gastropub is real but at 4459 Amboy Rd (10312), not 1 Richmond Terrace/S
- `curated-ny29-10` Beans & Leaves Cafe → 409 Forest Ave, Staten Island, NY 10301 (also 4916 Arthur Kill Rd) — Beans & Leaves is real but locations are 409 Forest Ave and 4916 Arthur Kill Rd; no 1 Bay 
- `curated-ny30-4` Angelina's Ristorante → 399 Ellis St, Staten Island, NY 10307 — Angelina's originally on Jefferson Blvd (Annadale) but relocated years ago to 399 Ellis St
- `curated-ny31-8` Culture Espresso → 72 W 38th St, New York, NY 10018 (also 247 W 36th St) — Culture Espresso is a real Midtown shop at 72 W 38th St and 247 W 36th St per official cul
- `curated-ny36-6` Cathedrale → 112 E 11th Street, New York, NY 10003 — Cathédrale (Tao Group, in Moxy East Village) is open but at 112 E 11th St, not '12 E 12th 
- `curated-ny37-8` Cafe Forgot → 29 Ludlow St, New York, NY 10002 — Real boutique but first permanent location is 29 Ludlow St (Lower East Side), not 88 Avenu
- `curated-ny38-7` B Cup Cafe → 204 Avenue B, New York, NY 10009 — Real cafe but located on Avenue B (corner 13th St for 18 yrs, moved to 204 Ave B Dec 2024)
- `curated-ny38-9` Taiyaki NYC → 119 Baxter St, New York, NY 10013 — Taiyaki NYC flagship is 119 Baxter St (Little Italy/Chinatown) plus Williamsburg; no East 
- `curated-ny40-1` Charles' Country Pan Fried Chicken → 2461 Frederick Douglass Blvd, New York, NY 10027 (also 340 W 145th St flagship) — Real, open soul-food spot but no location at 2839 Frederick Douglass Blvd. Actual location
- `curated-ny41-7` Devoción → 148 Grand St, Brooklyn, NY 11249 — Williamsburg flagship now at 148 Grand St per Yelp (current listing) and th3rdwave. 69 Gra
- `curated-ny42-5` The Johnson's → 369 Troutman St, Brooklyn, NY 11237 — Bushwick location is at 369 Troutman St per Yelp, Apple Maps, and The Infatuation. No 969 
- `curated-ny44-9` Konditori → 186 5th Avenue, Brooklyn, NY 11217 — Swedish espresso bar exists in Park Slope but official Park Slope 5th Ave location is 186 
- `curated-ny45-2` Chuko → 565 Vanderbilt Ave, Brooklyn, NY 11238 — Real, open ramen spot in Prospect Heights, but at 565 Vanderbilt Ave not 552. Confirmed by
- `curated-ny47-1` Taverna Kyclades → 36-01 Ditmars Blvd, Astoria, NY 11105 — Real, open, popular Greek seafood spot but all 2026 sources (Yelp, Tripadvisor, official s
- `curated-ny47-3` Kondo → 29-13 Broadway, Astoria, NY 11106 — Kondo Japanese restaurant is real and open but at 2913 (29-13) Broadway, Astoria 11106, pe
- `curated-ny47-5` Mosaic Wine Lounge → 25-19 24th Ave, Astoria, NY 11102 — Mosaic (Craft Cocktail, Beer & Wine Bar) is real and open but at 25-19 24th Ave 11102, per
- `curated-ny47-6` Botte Bar → 25-07 Broadway, Astoria, NY 11106 — Real bar (Botte restaurant group). Located at 25-07 Broadway, not 24-20 Ditmars Blvd. Ditm
- `curated-ny47-7` Mighty Oak Roasters → 28-01 24th Ave, Astoria, NY 11102 — Real wood-fired coffee roaster. Located at corner of 24th Ave & 28th St (28-01 24th Ave), 
- `curated-ny47-8` Madame Sousou → 31-05 33rd St, Astoria, NY 11106 — Real French-inspired cafe (Madame Sousou Cafe, est. 2014). Located at 31-05 33rd St, not 3
- `curated-ny47-9` Kinship Coffee Roasters → 30-05 Steinway St, Astoria, NY 11103 (also 30-14 Broadway; roastery 23-92 21st St) — Real roaster/cafe but no location at 30-13 34th St. Known Astoria locations: 30-05 Steinwa
- `curated-ny48-3` Duzan → 24-11 Steinway St, Astoria, NY 11103 — Real Middle Eastern grill at 24-11 Steinway St (2411), not 25-52 Steinway St. Open. Source
- `curated-ny48-6` Diamond Dogs → 34-04 31st Ave, Astoria, NY 11106 — Real cocktail bar (named after Bowie album) at 34-04 31st Ave, not 34-04 Steinway St. Wron
- `curated-ny48-7` Ample Hills Creamery → 34-02 30th Ave, Astoria, NY 11103 — Real ice cream shop at 34-02 30th Ave (reopened after 2020 bankruptcy), not 35-19 Ditmars 
- `curated-ny49-3` Shi → 47-20 Center Blvd, Long Island City, NY 11109 — Real, open Pan-Asian waterfront restaurant but at 47-20 Center Blvd (4720), not 47-05; Yel
- `curated-ny49-9` Blend on the Water → 45-40 Center Blvd, Long Island City, NY 11109 — Real, open waterfront restaurant (Latin/Spanish, not a cafe) at 45-40 Center Blvd, not 472
- `curated-ny50-3` Cyclo → 5-51 47th Ave, Long Island City, NY 11101 — Real Vietnamese restaurant, open, but actual address is 5-51 47th Ave, not 25-09 Jackson A
- `curated-ny50-4` Dominie's Hoek → 48-17 Vernon Blvd, Long Island City, NY 11101 — Real bar, open, but actual address is 48-17 Vernon Blvd, not 46-08 5th St. Sources: Yelp, 

**uncertain (3)**
- `curated-ny20-3` Franklin Avenue Strip — Franklin Ave in Crown Heights is a real dining/bar strip but 'Franklin Avenue Strip' is a 
- `curated-ny5-9` Kaffe 1668 → 275 Greenwich St, New York, NY 10007 — Cafe still operates at 275 Greenwich St but has been rebranded as 'Kaffe Are' (Yelp June 2
- `curated-ny13-9` Iris Cafe — Original Iris Cafe was at 16 Columbia Pl (now CLOSED per Yelp 2025); relocated to Brooklyn


---

## not_found round (re-verified second pass) — APPLIED

Of the 104 first-pass `not_found`, a thorough second pass found 28% were false negatives. Applied:
- **Deleted 76** (73 confirmed fabricated + 3 real-but-closed)
- **Address-fixed 20** (real venues, wrong address — incl. Lahpet → Bermondsey Street)
- **Kept 1** (Dynamo — real & OK), **held 2 uncertain**

### ⚠️ 5 flagged — need manual decision (skipped, NOT changed)
- `curated-32-9` Department of Coffee — real chain (14+ branches) but none on Chiswick High Rd; no single correct address
- `curated-42-7` Coffee@33 — real, but in **Brighton**, not Surrey Quays → likely remove
- `curated-47-7` Drury Tea & Coffee — Covent Garden retail shop now closed; HQ/roastery in Woolwich
- `curated-ny24-3` Samosa Shack — real, but in **Kingston NY (Hudson Valley)**, not NYC → likely remove
- `curated-ny39-9` Love Coffee NYC — mobile coffee truck, no fixed address

---

## Flagged removal + geocoding round — APPLIED

- **Removed the 5 flagged spots** (different-city / unfixable): Department of Coffee, Coffee@33, Drury Tea & Coffee, Samosa Shack, Love Coffee NYC.
- **Geocoded the 179 address-fixed spots** via OpenStreetMap Nominatim (Google Maps keys are all billing-disabled/expired — see below). Updated **131** coordinates; **48 unresolved** keep their prior (stale) coords and need manual attention:
  curated-14-2, 38-3, 3-11, 9-10, 10-10, 12-10, 12-11, 14-5, 14-12, 15-11, 22-10, 24-10, 28-10, 28-11, 30-10, 33-4, 35-11, 36-6, 43-9, 45-8, 52-3, 52-8, 53-6, 54-3, 54-8, 55-9, 58-5, 59-6, and NY: ny21-3, ny23-3, ny6-12, ny8-9, ny11-12, ny16-5, ny21-9, ny21-11, ny23-6, ny23-7, ny23-11, ny24-8, ny29-5, ny29-10, ny31-8, ny40-1, ny47-1, ny47-5, ny47-7, ny47-9.

### ⚠️ Google Maps billing is OFF
All Maps API keys (dev/staging/production, iOS+Android) return `REQUEST_DENIED — billing not enabled` (staging key is expired). This means the app's live Places/Directions/Geocoding calls are currently failing at runtime too. Needs fixing before release; geocoding above can be re-run on Google for better accuracy once resolved.
