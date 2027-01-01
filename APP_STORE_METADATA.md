# App Store Metadata

Copy for the App Store and Google Play listings. Live listing checked 28 December 2026 (version 1.1.1).

## App information

- **Name:** MyCorner - Find Your Place
- **Subtitle (Apple, 30 chars):** Discover Where You Belong
- **Short description (Google, 80 chars):** Find the neighbourhood that truly fits your life.
- **Category:** Lifestyle
- **Seller:** Hopperlace LTD
- **Copyright:** 2025 Hopperlace Ltd

## Next release: 1.2.0 (iOS build 13, Android version code 9)

### What's New (both stores, 490 of Google's 500 characters)

MyCorner just got a lot bigger.

• 128 neighbourhoods, up from 70, including Soho, Mayfair, King's Cross, the West Village and Washington Heights
• Neighbourhood borders on the map
• Over 900 Editor's Picks, now on a mini map for each area. We've removed places that have closed and fixed wrong addresses
• Regular local events in selected areas
• Your saved itineraries now live in My Places, and sync to your account when you're signed in
• New illustrations, a smoother map and bug fixes

### Description (changes from live: 70 becomes 128 neighbourhoods; Terms and Privacy links)

Find the neighbourhood that truly fits your life.

MyCorner covers 128 neighbourhoods across London and New York, rated on the things that matter:
safety, green space, nightlife, affordability, transit, and more.
Compare them side by side, track the ones you love, and see them all on a map.
Every neighbourhood comes with Editor's Picks: curated cafes, parks, markets, and landmarks worth knowing.
Visiting an area or rediscovering your area? Create an itinerary, optimise your route, and share it with friends.
Not sure where to start? The neighbourhood matcher asks what matters to you and surfaces the places most likely to feel like home.
Add your workplace or school and see real transit times from every neighbourhood before you commit.

Free to explore. Premium for the full picture.

Apple only, at the end of the description:

Terms of Use: https://mycorner.place/terms
Privacy Policy: https://mycorner.place/privacy

## Links

- Marketing: https://mycorner.place
- Support: https://mycorner.place/support
- Privacy: https://mycorner.place/privacy
- Terms: https://mycorner.place/terms

**iOS 1.2.0 (13) was submitted to Apple on 30 December 2026** (automatic release after approval). Yuyu confirmed the same day that Apple approved it.

**Android 1.2.0 (9) was sent to Google for review on 30 December 2026** (full rollout, 34 countries), with the new description and age rating.

Declarations to repeat next time:
- Google age rating: alcohol references, often; tobacco references, rarely; digital purchases, yes; everything else, no.
- Apple age rating: alcohol, tobacco or drug references, infrequent (13+).
- Google AI asset declaration: icon, feature graphic and all screenshots labelled as made or edited with AI.

## Before release

- [x] Run `supabase-itineraries-migration.sql` in the production Supabase project (done 28 December 2026).
- [x] Update the What's New text in App Store Connect (saved to the 1.2.0 draft, 28 December 2026).
- [x] Address search and commute times work with the production Google Maps keys (checked on an iPhone, 28 and 30 December 2026).
- [ ] Try the build on a real iPhone and Android phone (map, Explore, itineraries signed in and signed out).
- [x] Bring the support page's wording on Premium in line with the in-app subscriptions (live 30 December 2026).
- [ ] Refresh screenshots that show the old neighbourhood count or illustrations.
- [ ] Next Android build: turn on R8 minification and obfuscation. Play Console flags 1.2.0 (9) at 2% obfuscation against a 25% threshold, to fix by February 2027. Test sign-in, maps and purchases on a release build afterwards, because R8 can strip code they need.
- [x] Supabase sign-in address moved from mycorner-auth.kallidao.com to auth.mycorner.place (1 January 2027). The Supabase project address keeps working too, and released apps use that one.
- [x] Google shows "MyCorner" and the logo on its sign-in page; kallidao.com is out of the Google sign-in settings (1 January 2027). Keep the `google-site-verification` and `auth` DNS records on mycorner.place.
- [ ] Next build, both stores: set `SUPABASE_URL=https://auth.mycorner.place` in the production settings, so the iPhone sign-in pop-up names mycorner.place instead of the Supabase project address. Ship it only with the fixed `storageKey` in `src/services/supabase/client.ts`, or every existing user gets signed out. Before release, install it over 1.2.0 while signed in and check you stay signed in.

**Android 1.2.0 (9) went live on Google Play on 30 December 2026.**
