// Every deck has its own art style, chosen to rib the idea itself.
const NO_TEXT = 'no text, no words, no letters, no logos, no signage';
const styled = s => `${s}, ${NO_TEXT}`;
export const STYLES = {
  cartpool: styled('early-2000s clip art illustration in the style of glossy Microsoft Office clipart and Encarta CD-ROM encyclopedia images, isolated on a plain white background, bright saturated colors, thick outlines, slightly goofy and deadpan'),
  sockmatch: styled('1990s shopping-mall glamour shot portrait photography, soft-focus vaseline-lens glow, airbrushed, pastel laser-beam backdrop, dreamy and overly sincere romantic lighting'),
  plantdash: styled('polished Silicon Valley startup landing-page flat vector illustration in corporate Memphis style, flat pastel shapes, no outlines, oversized rubbery limbs, blobby abstract shapes, relentlessly cheerful'),
  pigeons: styled('grainy blurry long-lens surveillance photograph like cryptid or UFO evidence, heavy film grain, motion blur, low light, slightly out of focus, shot from far away through a dirty window'),
  printer: styled('1950s sci-fi B-movie poster painting with no title lettering, lurid pulp gouache illustration, saturated reds and greens, dramatic low-angle menacing composition, terrified office workers in 1950s clothing'),
  mondays: styled('1930s surrealist oil painting dreamscape, melting soft shapes, endless empty desert, long dramatic shadows, eerie stillness, muted ochre and blue sky'),
  snacks: styled('cheesy late-1990s corporate stock photography, overlit glossy studio shot, businesspeople in boxy suits with huge fake smiles, blue gradient backdrop'),
  microwave: styled('grand Baroque religious oil painting like a 17th-century masterpiece, dramatic chiaroscuro, golden divine light rays from above, cherubs, ornate gilded reverence'),
  replyall: styled('1980s airline safety card instruction illustration, flat muted colors, simple clean line drawings, expressionless calm people, diagrammatic and emotionless'),
};

const im = (key, prompt) => ({ key, prompt });
const CONF = 'Confidential — Do Not Distribute';
const HIDE = "They don't want you to see this";

export const DECKS = [
  // ---------- FAKE STARTUP ----------
  {
    id: 'cartpool', category: 'startup', title: 'CartPool',
    teaser: 'Uber, but for returning shopping carts',
    slides: [
      { layout: 'title', headline: 'CartPool', sub: 'Every cart deserves a ride home.', img: im('cartpool-title', 'a cheerful shopping cart wearing a tiny chauffeur cap, waving') },
      { layout: 'image', headline: 'The Problem', img: im('cartpool-problem', 'a lonely shopping cart abandoned on a grassy hill at sunset') },
      { layout: 'image', headline: 'Our Solution', img: im('cartpool-solution', 'a small car towing a line of twelve shopping carts like ducklings') },
      { layout: 'bignumber', headline: 'Market Size', number: '$4.2 Quadrillion', sub: '(carts)' },
      { layout: 'chart', headline: 'Traction', chart: { type: 'bar', labels: ['Jan','Feb','Mar','Apr'], values: [1,2,3,40], y: 'Carts Hugged' } },
      { layout: 'image', headline: 'The Team', img: im('cartpool-team', 'three shopping carts wearing business suits posing for a corporate headshot') },
      { layout: 'image', headline: 'The Ask', curveball: true, img: im('cartpool-ask', 'a goose holding a leather briefcase') },
    ],
  },
  {
    id: 'sockmatch', category: 'startup', title: 'SockMatch',
    teaser: 'Dating app for socks that lost their partner',
    slides: [
      { layout: 'title', headline: 'SockMatch', sub: 'Love is out there. Probably under the dryer.', img: im('sockmatch-title', 'two mismatched socks holding hands surrounded by little red hearts') },
      { layout: 'image', headline: 'The Problem', img: im('sockmatch-problem', 'a single sock sitting alone at a candlelit dinner table') },
      { layout: 'image', headline: 'Our Solution', img: im('sockmatch-solution', 'a smartphone showing a sock with big swipe left and swipe right arrows') },
      { layout: 'bignumber', headline: 'Market Size', number: '11 Billion', sub: 'lonely socks' },
      { layout: 'chart', headline: 'Traction', chart: { type: 'line', labels: ['2024','2025','2026','2027'], values: [3,5,4,97], y: 'Matches (self-reported)' } },
      { layout: 'image', headline: 'The Team', img: im('sockmatch-team', 'a washing machine wearing glasses and a necktie, formal portrait') },
      { layout: 'image', headline: 'The Ask', curveball: true, img: im('sockmatch-ask', 'a red and white lighthouse on a rock') },
    ],
  },
  {
    id: 'plantdash', category: 'startup', title: 'PlantDash',
    teaser: 'Food delivery for houseplants',
    slides: [
      { layout: 'title', headline: 'PlantDash', sub: 'Hungry ficus? We deliver.', img: im('plantdash-title', 'a potted cactus wearing a helmet riding a delivery scooter') },
      { layout: 'image', headline: 'The Problem', img: im('plantdash-problem', 'a sad droopy houseplant staring at an empty dinner plate') },
      { layout: 'image', headline: 'Our Solution', img: im('plantdash-solution', 'a happy fern eating a tiny hamburger') },
      { layout: 'bignumber', headline: 'Market Size', number: '3.8 Trillion', sub: 'leaves' },
      { layout: 'chart', headline: 'Traction', chart: { type: 'bar', labels: ['Ferns','Cacti','Succulents',"Aunt's Orchid"], values: [12,30,45,2], y: 'Orders' } },
      { layout: 'image', headline: 'The Team', curveball: true, img: im('plantdash-team', 'a medieval knight in full armor typing on a laptop') },
      { layout: 'bignumber', headline: 'The Ask', number: '$12', sub: '+ a sunny window' },
    ],
  },

  // ---------- LIGHT-HEARTED CONSPIRACY ----------
  {
    id: 'pigeons', category: 'conspiracy', title: "Birds Aren't Bullish",
    teaser: 'Pigeons are secretly running the stock market',
    slides: [
      { layout: 'title', headline: "Birds Aren't Bullish", sub: HIDE, img: im('pigeons-title', 'a pigeon wearing a tiny necktie in front of a stock market chart screen') },
      { layout: 'image', headline: 'What We Were Told', img: im('pigeons-told', 'an innocent pigeon eating a breadcrumb in a park') },
      { layout: 'chart', headline: 'The Evidence', chart: { type: 'line', labels: ['Mon','Tue','Wed','Thu','Fri'], values: [5,20,8,30,12], y: 'Breadcrumbs vs. Market' } },
      { layout: 'redstring', headline: 'Connecting the Dots', notes: ['Statues','Breadcrumbs','Bell curves','Coo?'] },
      { layout: 'timeline', headline: 'The Timeline', points: [{ when: '1904', what: 'First coo' }, { when: '1987', what: 'Suspicious flapping' }, { when: 'Today', what: '???' }] },
      { layout: 'image', headline: 'Who Benefits?', img: im('pigeons-benefits', 'a smug pigeon sitting on a big pile of gold coins') },
      { layout: 'image', headline: 'Wake Up', curveball: true, img: im('pigeons-wake', 'a toaster wearing sunglasses') },
    ],
  },
  {
    id: 'printer', category: 'conspiracy', title: 'The Printer Knows',
    teaser: 'The office printer is sentient, and holding a grudge',
    slides: [
      { layout: 'title', headline: 'The Printer Knows', sub: HIDE, img: im('printer-title', 'an office printer with angry cartoon eyebrows glaring') },
      { layout: 'image', headline: 'What We Were Told', img: im('printer-told', 'a cheerful office printer giving a thumbs up') },
      { layout: 'chart', headline: 'The Evidence', chart: { type: 'bar', labels: ['Urgent docs','Other docs'], values: [98,2], y: 'Paper jams (%)' } },
      { layout: 'redstring', headline: 'Connecting the Dots', notes: ['Toner','Tuesdays','Your deadline','Tray 2'] },
      { layout: 'timeline', headline: 'The Timeline', points: [{ when: '1978', what: 'First beep' }, { when: '2003', what: 'Learns spite' }, { when: 'Tomorrow', what: 'Paper jam' }] },
      { layout: 'image', headline: 'Who Benefits?', img: im('printer-benefits', 'a stack of printer paper wearing a golden crown sitting on a throne') },
      { layout: 'image', headline: 'Wake Up', curveball: true, img: im('printer-wake', 'a cow riding a skateboard') },
    ],
  },
  {
    id: 'mondays', category: 'conspiracy', title: 'The Long Monday',
    teaser: 'Mondays are secretly three hours longer',
    slides: [
      { layout: 'title', headline: 'The Long Monday', sub: HIDE, img: im('mondays-title', 'a cartoon wall clock sweating nervously') },
      { layout: 'image', headline: 'What We Were Told', img: im('mondays-told', 'a smiling tear-off desk calendar looking innocent') },
      { layout: 'chart', headline: 'The Evidence', chart: { type: 'bar', labels: ['Mon','Tue','Wed','Thu','Fri'], values: [27,24,24,24,19], y: 'Hours (felt)' } },
      { layout: 'redstring', headline: 'Connecting the Dots', notes: ['Coffee','Alarm clocks','Weekends','The number 7'] },
      { layout: 'timeline', headline: 'The Timeline', points: [{ when: 'Sun 11:59pm', what: 'Calm' }, { when: 'Mon 9:00am', what: 'Chaos' }, { when: 'Mon 9:04am', what: 'A year passes' }] },
      { layout: 'image', headline: 'Who Benefits?', img: im('mondays-benefits', 'a smug alarm clock sipping a tropical drink on a beach chair') },
      { layout: 'image', headline: 'Wake Up', curveball: true, img: im('mondays-wake', 'an astronaut holding a baguette') },
    ],
  },

  // ---------- SERIOUS BUSINESS ----------
  {
    id: 'snacks', category: 'business', title: 'Snack Drawer Realignment',
    teaser: 'Q3 synergy realignment of the snack drawer',
    slides: [
      { layout: 'title', headline: 'Snack Drawer Realignment', sub: CONF, img: im('snacks-title', 'an office desk drawer overflowing with snacks') },
      { layout: 'image', headline: 'Executive Summary', img: im('snacks-summary', 'a businessman in a suit shaking hands with a giant pretzel') },
      { layout: 'quad', headline: 'Strategic Framework', axes: { x: ['Crunchy','Soft'], y: ['Healthy','Delicious'] }, dot: { label: 'Us', x: 0.82, y: 0.88 } },
      { layout: 'chart', headline: 'KPIs', chart: { type: 'bar', labels: ['Q1','Q2','Q3','Q4'], values: [40,35,10,0], y: 'Granola bars left' } },
      { layout: 'timeline', headline: 'Roadmap', points: [{ when: 'Q1', what: 'Audit' }, { when: 'Q2', what: 'Pivot to pretzels' }, { when: 'Q4', what: 'Snack singularity' }] },
      { layout: 'image', headline: 'Org Chart', img: im('snacks-org', 'a pyramid of cookies stacked like a corporate hierarchy on a boardroom table while businesspeople applaud') },
      { layout: 'image', headline: 'Next Steps', curveball: true, img: im('snacks-next', 'a horse wearing a yellow hard hat') },
    ],
  },
  {
    id: 'microwave', category: 'business', title: 'Project Phoenix',
    teaser: 'A bold rebrand of the break room microwave',
    slides: [
      { layout: 'title', headline: 'Project Phoenix', sub: CONF, img: im('microwave-title', 'an office microwave with a fiery phoenix rising out of it') },
      { layout: 'image', headline: 'Executive Summary', img: im('microwave-summary', 'a long line of office workers waiting at a single microwave') },
      { layout: 'quad', headline: 'Strategic Framework', axes: { x: ['Lukewarm','Lava'], y: ['Smells fine','Fish'] }, dot: { label: 'Us', x: 0.9, y: 0.15 } },
      { layout: 'chart', headline: 'KPIs', chart: { type: 'line', labels: ['8am','12pm','12:05','1pm'], values: [2,40,99,5], y: 'Queue length' } },
      { layout: 'timeline', headline: 'Roadmap', points: [{ when: 'Phase 1', what: 'Wipe it' }, { when: 'Phase 2', what: 'Rename it' }, { when: 'Phase 3', what: 'Ascend' }] },
      { layout: 'image', headline: 'Org Chart', img: im('microwave-org', 'a bag of popcorn wearing a suit at the head of a boardroom table') },
      { layout: 'image', headline: 'Next Steps', curveball: true, img: im('microwave-next', 'a yellow submarine parked in a flower meadow') },
    ],
  },
  {
    id: 'replyall', category: 'business', title: 'Reply-All Reduction Initiative',
    teaser: 'A five-year strategy to defeat Reply-All',
    slides: [
      { layout: 'title', headline: 'Reply-All Reduction Initiative', sub: CONF, img: im('replyall-title', 'an explosion of hundreds of envelopes multiplying out of one envelope') },
      { layout: 'image', headline: 'Executive Summary', img: im('replyall-summary', 'an office worker buried under a mountain of envelopes, only a hand sticking out') },
      { layout: 'quad', headline: 'Strategic Framework', axes: { x: ['Me','Everyone'], y: ['Useful','Thanks!'] }, dot: { label: 'Us', x: 0.88, y: 0.1 } },
      { layout: 'chart', headline: 'KPIs', chart: { type: 'bar', labels: ['Mon','Tue','Wed'], values: [300,4000,90000], y: 'Emails about cake' } },
      { layout: 'timeline', headline: 'Roadmap', points: [{ when: '2026', what: 'Awareness' }, { when: '2027', what: 'Acceptance' }, { when: '2030', what: 'Carrier pigeons' }] },
      { layout: 'image', headline: 'Org Chart', img: im('replyall-org', 'a cat in a business suit sitting at the head of a boardroom table') },
      { layout: 'image', headline: 'Next Steps', curveball: true, img: im('replyall-next', 'a volcano wearing a party hat') },
    ],
  },
];
