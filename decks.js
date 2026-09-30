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
  linkedpaw: styled('1990s office motivational poster photography with no caption, epic soft-focus golden sunsets, dramatic mountain vistas, soaring eagles in the sky, earnest and inspirational'),
  ficus: styled('harsh on-camera flash instant Polaroid evidence photo like a 1970s police case file, washed-out faded colors, flash glare, deep hard shadows, grainy'),
  parking: styled('1990s isometric pixel-art city simulation computer game, chunky visible pixels, bright limited color palette, tiny pixel people, isometric top-down view'),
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

  {
    id: 'linkedpaw', category: 'startup', title: 'LinkedPaw',
    teaser: 'LinkedIn, but for dogs',
    slides: [
      { layout: 'title', headline: 'LinkedPaw', sub: 'Networking, but make it fetch.', img: im('linkedpaw-title', 'a golden retriever in a suit and tie gazing confidently from a mountaintop') },
      { layout: 'image', headline: 'The Problem', img: im('linkedpaw-problem', 'a dog standing alone at a networking event holding a tiny drink') },
      { layout: 'image', headline: 'Our Solution', img: im('linkedpaw-solution', 'a dog and a cat shaking paws across an office desk') },
      { layout: 'bignumber', headline: 'Market Size', number: '900 Million', sub: 'good boys' },
      { layout: 'chart', headline: 'Traction', chart: { type: 'line', labels: ['Sit','Stay','Shake','Series A'], values: [2,5,9,80], y: 'Endorsements' } },
      { layout: 'image', headline: 'The Team', img: im('linkedpaw-team', 'three dogs in business casual clothes standing heroically on a cliff edge') },
      { layout: 'image', headline: 'The Ask', curveball: true, img: im('linkedpaw-ask', 'a single flamingo standing in a snowy field') },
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

  {
    id: 'ficus', category: 'conspiracy', title: 'The Ficus Swap',
    teaser: 'The office plant was replaced overnight, and nobody noticed',
    slides: [
      { layout: 'title', headline: 'The Ficus Swap', sub: HIDE, img: im('ficus-title', 'an office ficus plant in a corner of an empty office at night') },
      { layout: 'image', headline: 'What We Were Told', img: im('ficus-told', 'two identical potted ficus plants side by side on an office carpet') },
      { layout: 'chart', headline: 'The Evidence', chart: { type: 'bar', labels: ['Monday','Tuesday'], values: [412,413], y: 'Leaves counted' } },
      { layout: 'redstring', headline: 'Connecting the Dots', notes: ['Night janitor','The new mug','Leaf #413','Facilities?'] },
      { layout: 'timeline', headline: 'The Timeline', points: [{ when: 'Mon 5pm', what: 'Normal ficus' }, { when: 'Mon 11pm', what: 'Van spotted' }, { when: 'Tue 9am', what: 'Too normal ficus' }] },
      { layout: 'image', headline: 'Who Benefits?', img: im('ficus-benefits', 'a potted ficus plant wearing a trench coat and fedora sneaking down an office hallway') },
      { layout: 'image', headline: 'Wake Up', curveball: true, img: im('ficus-wake', 'a raccoon playing a grand piano') },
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
  {
    id: 'parking', category: 'business', title: 'Operation Parking Spot',
    teaser: 'A holistic framework for who gets the spot by the door',
    slides: [
      { layout: 'title', headline: 'Operation Parking Spot', sub: CONF, img: im('parking-title', 'one empty glowing parking space right next to an office building entrance') },
      { layout: 'image', headline: 'Executive Summary', img: im('parking-summary', 'a crowd of office workers sprinting across a parking lot toward a single empty space') },
      { layout: 'quad', headline: 'Strategic Framework', axes: { x: ['Early','Late'], y: ['Humble','Huge truck'] }, dot: { label: 'Us', x: 0.15, y: 0.9 } },
      { layout: 'chart', headline: 'KPIs', chart: { type: 'bar', labels: ['Q1','Q2','Q3','Q4'], values: [12,19,31,58], y: 'Door dings reported' } },
      { layout: 'timeline', headline: 'Roadmap', points: [{ when: 'Phase 1', what: 'Paint lines' }, { when: 'Phase 2', what: 'Lottery' }, { when: 'Phase 3', what: 'Thunderdome' }] },
      { layout: 'image', headline: 'Org Chart', img: im('parking-org', 'cars stacked on top of each other in a tall pyramid in a parking lot') },
      { layout: 'image', headline: 'Next Steps', curveball: true, img: im('parking-next', 'a hot air balloon shaped like a teapot floating over a city') },
    ],
  },
];
