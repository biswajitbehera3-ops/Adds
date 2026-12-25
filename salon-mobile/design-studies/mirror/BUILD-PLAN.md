# Ember build plan: match the original (24 Dec 2026)

**Status: approved 25 Dec ("yes the new sample is okay") and built into the real app on 25 Dec.** One change from the user the same day: **"in the live menu there should only be the live saloon floor not any figures or writings. the earnings will come on the earning page"**. So the owner's Live tab is only the salon picture, and everything it used to say (today, checks, cash drawer, chairs, front desk) is on Earnings; tapping a chair still opens who is in it. Every screen of the old app was compared with the new one: nothing was removed. The user had chosen Ember, then said my version did not match the original: "compare and then build exactly … first plan and then only execute". This file replaces the look in `COLOUR-PLAN.md` wherever they differ.

**The original** is Panze's Kelly app by Mahmudul Hasan Manik ([one](https://dribbble.com/shots/27892584-Kelly-Oil-Gas-Heavy-Industry-Mobile-App), [two](https://dribbble.com/shots/27930911-Kelly-Oil-Gas-Heavy-Industry-Mobile-App-UI-UX-Design)). Only **one** Kelly phone screen is public. The rest of our screens follow the rules below.

## 1. What was different (measured)
| | Original | My version 5 | From now on |
|---|---|---|---|
| Dark part of the screen | 19% | 42 to 65% | 18 to 21% |
| Glow | near black top left → orange top right → copper at the bottom | mostly brown | same as the original |
| Font | Outfit, light | Figtree | Outfit, light (free, OFL) |
| Red card | #FF3A12 → #CA2101 → #730F02 → #260D09 | duller, starts at #CC2B10 | same as the original |
| Second card | brown #5E2C09 → gold #E29200, white words | flat yellow, dark words | same as the original |
| Cards | 298 wide, slide sideways, next one peeks in | full width, stacked | same as the original |
| Numbers and charts | open on the glow, no box | boxes inside boxes | open on the glow |
| Tap targets | white circle on a card, orange circle on the glow | wide yellow bars | same as the original |

## 2. The measurements to build to (phone 390 wide)
| Part | Value |
|---|---|
| Side margin | 12 |
| Header | round logo 42, name 17 medium, thin line, role 14; round button 40 on the right |
| Title | 29, weight 300 · line under it 14, weight 400 |
| Filter pills | 33 high, 13.5 text; chosen = brighter outline, never filled |
| Cards | 298 × 206, corner 27, gap 8, thin light border; icon in a 44 ring; white circle 44; label 17; number 52 weight 300; small bars show which card you are on |
| Open numbers | label 18.5, number 47 weight 300, small raised ₹; orange circle 43 |
| Dot chart | dots 4, 10.8 apart across and 9 up; last week at half strength, this week full white; change in a small pill |
| Bottom menu | solid #3B2720, 62 high, corner 31, 11 from the edges; soft pill #5C4740 behind the chosen icon |

**₹:** Outfit has no ₹ sign, so ₹ comes from Figtree, small and raised, the way the original shows its unit.

**One wanted difference:** the lower half is a little deeper than the original. White small text there measures 3.4:1 on the original, below the readable limit of 4.5:1, and staff read it in daylight. Ours measures 4.6:1 or better.

## 3. The rules for every screen
1. **Red card:** what needs someone now. **Gold card:** money, or the second thing. A screen has at most one of each.
2. **White circle or white pill = tap this next.** Orange circle = open more. Nothing else is white or orange.
3. **Everything else sits open on the glow,** separated by thin lines, not boxes. Sheets and long lists get one plain dark panel so they stay readable.
4. Green and red words are not used for status on the glow; a word and an arrow are enough ("▲ 6%", "Late 9:54").
5. **Nothing is removed from the app.** Every button, word, rule and step stays. Only place, colour and size change.
6. Something people do all day is never hidden behind a swipe: on Staff home the customer in the chair comes first, earnings second.

## 4. Every screen of the app
| Screen | Red card | Gold card | Open on the glow |
|---|---|---|---|
| Opening and login | none | none | bulb mirror with the logo, number, password, white Log in pill |
| Check-in selfie | none | none | lit arch, time, on time or late, white Take selfie |
| Staff home | customer in my chair, Pay | my earnings today | mobile number, my customers today, bookings today |
| My customers today | in chair now | paid so far | list, month chart in dots |
| Today's bookings | next booking | none | the rest of the day |
| Walk-in card (item 4.20) | the customer: last visit, prices paid | wallet | suggest today, services, add-ons, white Start visit |
| Visit and pay | amount to collect | pay from wallet | bill lines, Cash / UPI / Card, white Collect |
| Paid | the ticket with the PAID stamp | wallet left | white Send thank-you, Next customer, Undo |
| Customers | customers to remind | none | search, filter pills, sort, list with wallet and Regular tags |
| Customer profile | last visit | wallet, Top up | call, WhatsApp, book; due back, visits and bills, referral, reminders switch, their data |
| Bill | the bill | none | cancel (owner only) |
| Reminders | next message to send | none | the list, Waiting |
| Calendar and timeline | today | none | month, day timeline, + Book |
| Book, top-up, owner approval sheets | none | none | one dark panel, white main button |
| Refer and earn | the code | rewards so far | friends list |
| My profile, attendance, leave, password, privacy | none | none | lists, calendar, forms |
| Owner: live floor | none | none | only the 3D salon, no words or figures (user, 25 Dec); tap a chair for who is in it |
| Owner: earnings and stylist | today so far | 7 days (month is the third card, copper) | dot chart, stylists, today's checks, cash drawer with Count, chairs now, front desk (moved here from Live, 25 Dec) |
| Owner: top spenders | what the top 20 spent | none | list |
| Owner: staff, staff card, add stylist, attendance | leave waiting | none | stylists in lit arches, details |
| Owner: leave requests | the first request | none | bookings on those days, approve or decline |
| Owner: services and prices, check limits | none | none | lists with switches, white Add service |
| Owner menu, backup, restore, clear, first setup, can't-load screen | none | none | plain lists and forms; warnings stay as strong as now |

## 5. How it gets built, in order
1. **The look as one setting:** a Mirror look and today's brown look in the theme file, so other salons only need new colours. Move about 270 fixed colours into it.
2. **The shared pieces once:** glow, sliding cards, open numbers, dot chart, circles, pills, bottom menu, ₹ sign. Every screen uses these, so they cannot drift apart.
3. **The three sample screens first,** in the real app, placed next to the samples and the original before going on.
4. **Bills keep the price paid** and the customer's history appears on the walk-in card (item 4.20).
5. **The other screens,** in the order of the table: staff, then owner.
6. **Login and opening** with the bulb mirror.
7. **Checks:** pictures of every screen next to today's app (nothing missing), measurements against section 2, readability on real pixels, all tests, a full day of 20 customers on the app, then the security check and the code map.
8. **A web preview for the user's phone** to try before it goes to Mirror. No APK or salon use before live sync (locked rule).

## 6. Rights
We match the style: colours, spacing, font and the way cards behave. We do not use Panze's logo, name, icons, pictures or words; our icons are drawn new and the content is our app's. `private/6-comparison-with-original.jpg` shows their picture, for the user only: never commit or publish it.

`source/kelly-match.html` draws the three samples; it needs `logo.json` for the logo (never committed).

## Small colour changes made while building (25 Dec)

Every word on every screen was measured against the real pixels behind it. To keep small words at 4.5:1 or more, the brightest spot of the glow, the top corner of the red card and the bottom of the gold card are a little deeper than in the samples, and chips are slightly darker than the background instead of lighter. `npm run release-check` now reads the colours from `src/theme/skins.ts` and stops a build whose colours are hard to read, for every salon's look.
