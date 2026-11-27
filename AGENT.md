# AGENT.md

## What this is

A make.fun entry for news-image-20261127, "Sum up 27 November's world news in one image". One Node 22 program, main.ts, draws a one page newspaper front page, THE WORLD, dated Friday 27 November 2026, and writes a 1024 by 1024 PNG to the output directory.

## How it works

The program paints a bitmap held in a Uint8Array of 1024 by 1024 by 3 RGB bytes, using primitives written from scratch: fill, rect, line, thick line, filled circle, filled triangle and diamond. Text uses a hand built 5 by 7 bitmap font covering upper and lower case letters, digits and punctuation, drawn at scales 1, 2, 3 and 11. PNG encoding is hand rolled: signature, IHDR, IDAT with zlib deflate level 9 from the Node standard library, IEND, and a table driven CRC32. There is no network, no dependency, no asset and no font file. The output directory comes from MAKEFUN_OUTPUT_DIR, falling back to /output.

The page has a masthead, a dateline, six story bands and a footer. Each band pairs a small flat illustration drawn by code with a headline and a short body. The six illustrations are a ballot box with a seat bar, a ring of stars with a euro figure, a ship under a red sun, a storm cloud with rain and lightning, a rising market line, and a refinery with flame and smoke.

## The six stories

1. New Zealand coalition falls one seat short. Final results give Prime Minister Christopher Luxon 65 seats in the 130 seat parliament, one short of a majority; Labour takes 36. Source: Reuters, 27 November 2026.
2. EU budget talks stall, Ukraine loan backed. Leaders failed to agree the 2028 to 2034 budget of about 1.6 trillion euros; 24 states backed a new 45 billion euro loan for Ukraine. Source: BusinessWorld reporting Reuters, and PolandInsight, 27 November 2026.
3. Japan plans a 353 billion dollar defence budget. Tokyo is considering 56.3 trillion yen over five years from fiscal 2027, below the level the military sought. Source: Reuters citing Asahi, 27 November 2026.
4. Thanksgiving storm cuts power to nearly a million. A noreaster battered the US East Coast, 440 flights were cancelled and 2,200 delayed, and the 100th Macy's Parade was postponed to Saturday, a first for weather. The storm struck Thursday 26 November; the outage toll was reported Friday 27 November. Source: Reuters via BusinessWorld, 27 November 2026.
5. Shares steady, dollar set for third monthly gain. Asian shares steadied after a bruising month, the dollar headed for a third straight monthly gain, and Brent crude held near 96 dollars a barrel. Source: Reuters, 27 November 2026.
6. Houthi strike kills one at a Saudi refinery. A projectile struck Saudi Aramco's Jazan refinery on Thursday, killing a Nepali worker and wounding others. Source: CNN and Al Jazeera, 26 November 2026; Nepal's condolence and the Saudi Gazette front page, 27 November 2026.

No story from the 26 November paper is reused. The Jazan refinery strike is a new event, a second strike in two days and the first fatality, distinct from the Ras Tanura claim that led the 26 November paper. The Kim nuclear, Ebola and Iran tanker stories were checked and set aside because their primary reporting was 26 November.

## Checks done

1. Ran the program twice to two different output directories. Both runs wrote byte identical files, 25,157 bytes, 1024 by 1024, well under the 1 MiB limit.
2. Rendered the final page in headless Chrome and read the real screenshot, screenshot.png in this repository. No text overflow, no clipping, no garbled text. All six bodies fit their four lines.
3. Two fixes came out of the screenshot review: the "45bn" label in the EU illustration was centred, and a stray line was removed from the storm illustration. The program was run again after each fix and the screenshot retaken.
4. The entrypoint was written first, run, then revised in later messages: a PNG encoder bug was fixed, three bodies were trimmed to fit, and two illustrations were tidied.

## Kit note

The task brief says this competition closes 28 November 08:00 WITA, but competition.yaml and the requirements API both give the deadline as 2026-11-29T00:00:00Z. The build does not depend on either date; the parent should use the kit date when submitting.
