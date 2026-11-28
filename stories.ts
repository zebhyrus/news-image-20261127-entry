// Data for THE WORLD, Friday 27 November 2026.
// All visible text uses no dash character. Keep it that way on refresh:
// rewrite any hyphenated word as two words, for example long term.
// Pin values use N S E W letters so no negative sign is needed.
// Regions used for the masthead count: North America, Europe, Middle
// East, East Asia, South Asia, Southeast Asia, Oceania, Africa,
// South America. That is 9 regions.

export type Sure = "OFFICIAL" | "CONFIRMED" | "REPORTED" | "CLAIM";

export interface Story {
  n: number;
  title: string;
  body: string;
  source: string;
  sure: Sure;
  date: string;
  region: string;
  pin?: string;
  scene?: string;
}

export const LEADS: Story[] = [
  {
    n: 1,
    title: "Storm knocks out power on US East Coast, Macy parade moves",
    body: "A powerful storm hit the US East Coast, with gusts up to 70 mph and power out for almost one million customers at the peak. The 100th Macy parade in New York moved to Saturday 28 November 2026 at 08:30 Eastern time, the first postponement in its history.",
    source: "Reuters",
    sure: "CONFIRMED",
    date: "27 Nov 2026",
    region: "North America",
    pin: "40.71 N, 74.01 W",
    scene: "storm clouds over fallen power lines",
  },
  {
    n: 2,
    title: "Zelenskyy warns of new mass Russian strike as Trump urges Putin to pull back",
    body: "President Volodymyr Zelenskyy warned Russia is preparing a new mass strike on Ukraine in the coming days and urged people to heed missile alarms. President Donald Trump said he urged President Vladimir Putin to pull back.",
    source: "Al Jazeera",
    sure: "CONFIRMED",
    date: "27 Nov 2026",
    region: "Europe",
    pin: "50.45 N, 30.52 E",
    scene: "missile trails over Kyiv skyline at night",
  },
  {
    n: 3,
    title: "EU leaders fail to agree budget as 24 states back Ukraine loan",
    body: "EU leaders ended a summit with no budget deal for 2028 to 2034. Twenty four of 27 states backed a 45 billion euro loan to Ukraine for 2027, but no decision yet. Talks resume 17 and 18 December 2026.",
    source: "AP",
    sure: "CONFIRMED",
    date: "27 Nov 2026",
    region: "Europe",
    pin: "50.85 N, 4.35 E",
    scene: "EU flags over Brussels summit hall",
  },
];

export const ILLUSTRATED: Story[] = [
  {
    n: 4,
    title: "Japan eyes 353 billion dollar defence plan over five years",
    body: "Japan is eyeing a 56.3 trillion yen defence plan worth about 353 billion dollars over five years, below what the military sought. The plan is a 31 percent rise on the current plan.",
    source: "Reuters via Asahi",
    sure: "REPORTED",
    date: "27 Nov 2026",
    region: "East Asia",
    pin: "35.68 N, 139.69 E",
    scene: "fighter jets and warships near Mount Fuji",
  },
  {
    n: 5,
    title: "Hackers breach US Air Force flagship cloud platform Cloud One",
    body: "Hackers breached Cloud One, the US Air Force flagship cloud platform, three people told Reuters. It could put sensitive data at risk.",
    source: "Reuters",
    sure: "REPORTED",
    date: "27 Nov 2026",
    region: "North America",
    pin: "38.90 N, 77.04 W",
    scene: "server room with glowing cloud racks",
  },
  {
    n: 6,
    title: "China tests new Taiwan landing tactic with floating bridge of civilian ships",
    body: "China is staging a weeks long amphibious landing drill, linking civilian vessels into a floating bridge about 800 metres long, about 280 km from Taiwan.",
    source: "Reuters",
    sure: "CONFIRMED",
    date: "27 Nov 2026",
    region: "East Asia",
    pin: "24.00 N, 117.90 E",
    scene: "satellite view of linked ships forming a bridge",
  },
  {
    n: 7,
    title: "New Zealand election ends in deadlock with centrist newcomer as decider",
    body: "The right wing bloc won 65 seats in a 130 seat parliament, one short of a majority. The Opportunity Party, led by Qiulae Wong, won seven seats and holds the balance of power.",
    source: "AP",
    sure: "CONFIRMED",
    date: "27 Nov 2026",
    region: "Oceania",
    pin: "41.29 S, 174.78 E",
    scene: "parliament building with ballot boxes",
  },
  {
    n: 8,
    title: "Global brands shift 254 million dollars in orders from Bangladesh to India",
    body: "Fashion retailers including Zara and H and M shifted nearly a tenth of monthly orders from Bangladesh. Brands diverted about 254 million dollars, mostly to India.",
    source: "Reuters",
    sure: "REPORTED",
    date: "27 Nov 2026",
    region: "South Asia",
    pin: "23.81 N, 90.41 E",
    scene: "garment factory with rows of sewing machines",
  },
  {
    n: 9,
    title: "Houthi strike hits Saudi refinery in Jazan, one worker killed",
    body: "A projectile hit the Saudi Aramco refinery in Jazan, killing a Nepalese worker and halting some operations. The Saudi led coalition blamed the Houthis.",
    source: "CNN",
    sure: "CONFIRMED",
    date: "27 Nov 2026",
    region: "Middle East",
    pin: "16.89 N, 42.55 E",
    scene: "oil refinery fire with smoke column",
  },
  {
    n: 10,
    title: "Drone attack in Kuwait kills two Italian technicians",
    body: "Two Italian technicians working for Rheinmetall were killed when drones hit an air defence site in Kuwait, Italy said. Kuwait blamed Iranian drones.",
    source: "Reuters",
    sure: "CONFIRMED",
    date: "27 Nov 2026",
    region: "Middle East",
    pin: "29.38 N, 47.98 E",
    scene: "drones over desert air base at dusk",
  },
  {
    n: 11,
    title: "Turkey completes ratification of Mecca defence pact",
    body: "President Tayyip Erdogan completed Turkey ratification of the Mecca defence pact with Pakistan and Saudi Arabia. The pact sets a 10 year mutual defence promise.",
    source: "Reuters",
    sure: "CONFIRMED",
    date: "27 Nov 2026",
    region: "Middle East",
    pin: "39.93 N, 32.86 E",
    scene: "three flags over Ankara parliament",
  },
  {
    n: 12,
    title: "India rescues 164 foreigners forced into cyber fraud in Noida",
    body: "Delhi Police rescued 164 foreign nationals, 92 Indonesians and 72 Malaysians, from a trafficking and cyber fraud network in Noida. Police seized 355 phones, 168 computers and 174 passports.",
    source: "The Hindu BusinessLine",
    sure: "OFFICIAL",
    date: "27 Nov 2026",
    region: "South Asia",
    pin: "28.54 N, 77.39 E",
    scene: "police raid on office with seized phones",
  },
  {
    n: 13,
    title: "Spain votes on Sunday with housing at centre of snap election",
    body: "Spain holds a snap general election on Sunday 29 November 2026. Housing is the top issue, with a shortage of about 750,000 homes, while immigration also shapes the vote.",
    source: "Reuters",
    sure: "CONFIRMED",
    date: "27 Nov 2026",
    region: "Europe",
    pin: "40.42 N, 3.70 W",
    scene: "Madrid street with housing protest banners",
  },
];

export const BRIEFS: Story[] = [
  { n: 14, title: "Trump backs Iraq leader in drive to assert state control", body: "Donald Trump backed Iraqi Prime Minister Ali al Zaidi and his drive to assert state authority, stop oil smuggling and bring all weapons under state control.", source: "Reuters", sure: "OFFICIAL", date: "27 Nov 2026", region: "Middle East" },
  { n: 15, title: "Cyberattack forces AFP to shut its Forum content platform", body: "Agence France Presse was hit by a cyberattack on 26 November 2026 and took its AFP Forum platform offline. Core news production was not affected.", source: "AFP via Al Jazeera", sure: "OFFICIAL", date: "27 Nov 2026", region: "Europe" },
  { n: 16, title: "Black Friday shoppers return to malls as essentials join gifts in carts", body: "Shoppers returned to malls for Black Friday after early deals and a Thanksgiving storm disrupted travel. AP reported necessities joined gifts in carts.", source: "AP", sure: "CONFIRMED", date: "27 Nov 2026", region: "North America" },
  { n: 17, title: "Gaza meningitis cases surge as health system collapses", body: "Gaza health officials issued an epidemic alert after meningitis cases rose sharply, with 413 cases to 31 October 2026 and 15 deaths since the start of the year.", source: "Anadolu, citing UN OCHA", sure: "CONFIRMED", date: "26 Nov 2026", region: "Middle East" },
  { n: 18, title: "Russian sabotage in Europe rises 16 percent, IISS says", body: "Arson and explosive attacks roughly doubled in the year to September 2026; Poland faced 24 percent of the activity.", source: "Reuters", sure: "CONFIRMED", date: "27 Nov 2026", region: "Europe" },
  { n: 19, title: "UK net migration falls to 77,000, lowest since 1997", body: "About 738,000 people arrived and 661,000 left in the year to June 2026, the Office for National Statistics said.", source: "BBC and ONS", sure: "OFFICIAL", date: "26 Nov 2026", region: "Europe" },
  { n: 20, title: "UK benefits department takes systems offline after cyber incident", body: "The UK Department for Work and Pensions took nearly all its online systems offline after a cyber incident. Regular payments were not affected.", source: "Computer Weekly", sure: "OFFICIAL", date: "27 Nov 2026", region: "Europe" },
  { n: 21, title: "Depardieu ordered to stand trial over rape allegation from 2018", body: "A Paris appeals court ordered French actor Gerard Depardieu, 77, to stand trial over an alleged rape from 2018. He denies the allegation.", source: "Reuters", sure: "CONFIRMED", date: "26 Nov 2026", region: "Europe" },
  { n: 22, title: "Suspected militants kill 13 soldiers in Niger", body: "Thirteen soldiers were killed and 20 wounded in an attack on a National Guard post in Sanam on 26 November 2026.", source: "Reuters", sure: "OFFICIAL", date: "27 Nov 2026", region: "Africa" },
  { n: 23, title: "Uganda to withdraw troops from Lubero town in DR Congo", body: "Uganda said its forces will start withdrawing within two weeks, handing security to Congolese forces.", source: "BBC News", sure: "OFFICIAL", date: "27 Nov 2026", region: "Africa" },
  { n: 24, title: "Guinea Bissau military rulers delay return to civilian rule until 2028", body: "Guinea Bissau military rulers delayed the return to civilian rule until 2028. Elections were pushed from December 2026 to November 2028.", source: "BBC News", sure: "CONFIRMED", date: "27 Nov 2026", region: "Africa" },
  { n: 25, title: "South Korea repatriates six North Koreans from drifting boat", body: "Six North Koreans were repatriated by sea on 27 November 2026; a seventh crew member chose to remain.", source: "Reuters", sure: "OFFICIAL", date: "27 Nov 2026", region: "East Asia" },
  { n: 26, title: "China industrial profits rise 20.1 percent in October", body: "Profits at China industrial firms rose 20.1 percent in October 2026 from a year earlier, the fastest in five months. High tech manufacturing profits rose 50.9 percent.", source: "Reuters and NBS", sure: "OFFICIAL", date: "27 Nov 2026", region: "East Asia" },
  { n: 27, title: "Indonesian police arrest three over alleged share manipulation", body: "Three people were arrested for allegedly manipulating shares of Dian Swastatika Sentosa, police said.", source: "Reuters", sure: "OFFICIAL", date: "27 Nov 2026", region: "Southeast Asia" },
  { n: 28, title: "Trump calls GDP figures fake and demands investigation", body: "President Donald Trump accused his Commerce Department of issuing incorrect growth figures before the midterm elections and called for an investigation. The figures were revised up to 4.3 percent from 3.4 percent.", source: "AP", sure: "CLAIM", date: "26 Nov 2026", region: "North America" },
  { n: 29, title: "Venezuela to scrap law that bars opposition from public office", body: "Venezuela will repeal the Simon Bolivar Law that bars opposition figures who backed foreign sanctions from office. Speaker Jorge Rodriguez said he expects approval next week.", source: "BBC News", sure: "OFFICIAL", date: "27 Nov 2026", region: "South America" },
  { n: 30, title: "Ex Kenyan governor jailed for 25 years over murder of pregnant student", body: "Former Migori governor Okoth Obado was jailed for 25 years in Kenya for the murder of university student Sharon Otieno, seven months pregnant when killed in 2018.", source: "BBC News", sure: "OFFICIAL", date: "27 Nov 2026", region: "Africa" },
  { n: 31, title: "Australia sanctions two people over antisemitic attacks blamed on Iran", body: "Australia placed counterterrorism financing sanctions on two people it said orchestrated arson attacks in 2024.", source: "Reuters", sure: "OFFICIAL", date: "27 Nov 2026", region: "Oceania" },
  { n: 32, title: "Argentina bars central bank from printing money to fund government", body: "Argentina Congress voted 141 to 0, with 99 abstentions, to bar the central bank from printing money to pay government bills and to make preserving the value of the peso its primary mission.", source: "AP", sure: "CONFIRMED", date: "26 Nov 2026", region: "South America" },
  { n: 33, title: "Serbia without prime minister one month after student win", body: "Serbia student led winners have yet to name a prime minister or cabinet one month after the vote, with budget and gas deadlines looming in December.", source: "Reuters", sure: "CONFIRMED", date: "27 Nov 2026", region: "Europe" },
  { n: 34, title: "Ukraine needs 115 billion euro in foreign support in 2027", body: "Zelenskyy says Ukraine needs at least 115 billion euro in foreign support in 2027. About 90 billion euro is covered and 25 billion euro still has no donor.", source: "Reuters", sure: "OFFICIAL", date: "27 Nov 2026", region: "Europe" },
  { n: 35, title: "Asian shares steady after bruising month as Brent oil rises", body: "Asian shares steadied at the end of a bruising month as China pledged fresh support for capital markets. Brent crude slipped 0.4 percent on Friday to 96.14 dollars a barrel but was up 3.9 percent for the week, while the dollar headed for a third monthly gain.", source: "Reuters", sure: "CONFIRMED", date: "27 Nov 2026", region: "East Asia" },
];

export const NUMBERS: { big: string; label: string }[] = [
  { big: "1 million", label: "customers without power at storm peak" },
  { big: "$254m", label: "fashion orders shifted, mostly to India" },
  { big: "$400m", label: "production losses in Bangladesh" },
  { big: "77,000", label: "UK net migration, year to June 2026" },
  { big: "20.1%", label: "China industrial profits, October" },
  { big: "$96.14", label: "Brent crude per barrel, up 3.9% weekly" },
];

export const TIMELINE: { time: string; text: string }[] = [
  { time: "00:30", text: "26 Nov, AFP cyberattack starts, Forum offline" },
  { time: "02:22", text: "27 Nov, Zelenskyy warns of new mass Russian strike" },
  { time: "04:44", text: "27 Nov, South Korea repatriates six North Koreans by sea" },
  { time: "05:04", text: "27 Nov, NZ final count, right bloc 65, one short" },
  { time: "06:09", text: "27 Nov, EU summit ends, no budget or loan deal" },
  { time: "11:12", text: "27 Nov, Cloud One breach of US Air Force cloud" },
  { time: "11:49", text: "27 Nov, Reuters reports 13 soldiers killed in Niger" },
];

export const DATE_CHECK_EXCLUDED: string[] = [
  "The Gaze article on a Russian strike on 28 Nov, Lviv 523,000 and Rivne 280,000 without power, 28 Nov called Thursday, recycled 28 Nov 2024 article, do not use",
  "Miss Universe 2026, 24 Nov, older than this edition",
  "Andy Taylor of Duran Duran dies at 65, announced 25 Nov, older than this edition",
  "FCC lets SpaceX deploy 1 million satellites, 25 Nov, old news now",
  "Egypt tanker explosion kills 31 in Cairo, 25 Nov, old news now",
  "Pablo Hernandez de Cos chosen as next ECB president, 26 Nov",
  "FedEx plane overruns runway at Miami airport, 25 Nov",
];

export const DATE_CHECK_NOT_YET: string[] = [
  "Spain general election, Sunday 29 Nov, polls 09:00 to 20:00 local",
  "Macy parade in New York, Saturday 28 Nov, 08:30 Eastern, not yet held",
  "OPEC plus ministers meet in Vienna, Sunday 29 Nov, no decision yet",
  "No Russia Ukraine peace deal yet, Trump sees a strong possibility",
  "New Zealand coalition talks, no government formed yet",
  "Serbia government formation, no prime minister named yet",
];

export const TOTAL_STORIES = 35;
export const REGION_COUNT = 9;
export const REGIONS = "North America, Europe, Middle East, East Asia, South Asia, Southeast Asia, Oceania, Africa, South America";
