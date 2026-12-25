import {
  Bot, CalendarPlus, CloudSun, CreditCard, House, IndianRupee, Landmark, LayoutDashboard, LifeBuoy,
  ListOrdered, MapPinned, Mic, PlaySquare, Sprout, Stethoscope, Ticket, Truck,
} from 'lucide-react';

/* One list drives the header, the mobile menu, quick search and voice navigation,
   so a destination can never appear in one place and be missing or broken in another. */
export const LANGUAGES = [
  { code: 'en', label: 'English', speech: 'en-IN' },
  { code: 'hi', label: 'हिन्दी', speech: 'hi-IN' },
  { code: 'te', label: 'తెలుగు', speech: 'te-IN' },
  { code: 'kn', label: 'ಕನ್ನಡ', speech: 'kn-IN' },
  { code: 'ta', label: 'தமிழ்', speech: 'ta-IN' },
  { code: 'mr', label: 'मराठी', speech: 'mr-IN' },
  { code: 'or', label: 'ଓଡ଼ିଆ', speech: 'or-IN' },
];

export const NAV_GROUPS = [
  {
    id: 'main', label: 'navx.my_mandi',
    items: [
      { id: 'home', to: '/', icon: House, label: 'nav.home', menuOnly: true, kw: 'home main start होम घर मुख्य హోమ్ ముఖ్య ಮುಖಪುಟ முகப்பு ମୂଳ' },
      { id: 'dashboard', to: '/dashboard', icon: LayoutDashboard, label: 'nav.dashboard', desc: 'navx.d_dashboard', kw: 'dashboard account today डैशबोर्ड खाता డాష్‌బోర్డ్ ఖాతా ಖಾತೆ கணக்கு खाते ଖାତା' },
      { id: 'book', to: '/book', icon: CalendarPlus, label: 'navx.book', desc: 'navx.d_book', kw: 'book slot booking mandi sell बुक स्लॉट बेचना मंडी బుక్ స్లాట్ అమ్మ మండి ಬುಕ್ ಸ್ಲಾಟ್ ಮಾರಾಟ ಮಂಡಿ பதிவு விற்க மண்டி बुकिंग विक्री ବୁକ୍ ସ୍ଲଟ୍ ବିକ୍ରି ମଣ୍ଡି' },
      { id: 'token', to: '/token', icon: Ticket, label: 'navx.token', desc: 'navx.d_token', kw: 'token ticket qr pass टोकन पर्ची टिकट టోకెన్ ಟೋಕನ್ டோக்கன் ଟୋକନ' },
      { id: 'queue', to: '/queue', icon: ListOrdered, label: 'navx.queue', desc: 'navx.d_queue', kw: 'queue line wait turn position कतार लाइन बारी रांग क्यू ಸರದಿ ಕ್ಯೂ వరుస క్యూ வரிசை ଧାଡ଼ି' },
    ],
  },
  {
    id: 'services', label: 'navx.services',
    items: [
      { id: 'map', to: '/map', icon: MapPinned, label: 'navx.nearby', desc: 'navx.d_map', kw: 'map near nearby center centre location नक्शा पास नज़दीक केंद्र జాబితా మ్యాప్ దగ్గర ನಕ್ಷೆ ಹತ್ತಿರ வரைபடம் அருகில் नकाशा जवळ ମାନଚିତ୍ର ପାଖ' },
      { id: 'prices', to: '/prices', icon: IndianRupee, label: 'nav.prices', desc: 'navx.d_prices', kw: 'price rate market msp cost भाव दाम कीमत रेट ధర రేటు ಬೆಲೆ ದರ விலை दर किंमत ଦର ମୂଲ୍ୟ' },
      { id: 'weather', to: '/weather', icon: CloudSun, label: 'navx.weather', desc: 'navx.d_weather', kw: 'weather rain forecast temperature मौसम बारिश वर्षा వాతావరణ వర్షం వాన ಹವಾಮಾನ ಮಳೆ வானிலை மழை हवामान पाऊस ପାଗ ବର୍ଷା' },
      { id: 'doctor', to: '/ai-doctor', icon: Stethoscope, label: 'navx.doctor', desc: 'navx.d_doctor', kw: 'doctor disease pest crop leaf scan रोग बीमारी कीट डॉक्टर తెగులు వ్యాధి డాక్టర్ ರೋಗ ಕೀಟ ಡಾಕ್ಟರ್ நோய் பூச்சி டாக்டர் कीड ରୋଗ ପୋକ ଡାକ୍ତର' },
      { id: 'schemes', to: '/schemes', icon: Landmark, label: 'navx.schemes', desc: 'navx.d_schemes', kw: 'scheme government subsidy loan insurance pm kisan योजना सरकारी सब्सिडी ऋण బీమా పథకం ప్రభుత్వ రాయితీ ಯೋಜನೆ ಸರ್ಕಾರ ಸಬ್ಸಿಡಿ திட்டம் அரசு மானியம் शासकीय अनुदान ଯୋଜନା ସରକାର' },
      { id: 'seeds', to: '/seeds', icon: Sprout, label: 'navx.seeds', desc: 'navx.d_seeds', kw: 'seed seeds buy shop बीज खरीद విత్తన కొను ಬೀಜ ಖರೀದಿ விதை வாங்க बियाणे ବିହନ କିଣ' },
      { id: 'transport', to: '/transport', icon: Truck, label: 'navx.transport', desc: 'navx.d_transport', kw: 'transport truck tractor vehicle गाड़ी ट्रक ट्रैक्टर परिवहन రవాణా ట్రక్ ట్రాక్టర్ బండి ಸಾರಿಗೆ ಟ್ರಕ್ ಟ್ರ್ಯಾಕ್ಟರ್ ವಾಹನ போக்குவரத்து லாரி டிராக்டர் वाहतूक गाडी ପରିବହନ ଟ୍ରକ୍ ଗାଡ଼ି' },
    ],
  },
  {
    id: 'learn', label: 'navx.learn',
    items: [
      { id: 'reels', to: '/reels', icon: PlaySquare, label: 'navx.reels', desc: 'navx.d_reels', kw: 'reel reels video learn watch वीडियो रील सीख వీడియో రీల్స్ ವಿಡಿಯೋ ರೀಲ್ಸ್ வீடியோ ரீல்ஸ் व्हिडिओ ଭିଡିଓ ରିଲ୍ସ' },
      { id: 'voice', action: 'voice', icon: Mic, label: 'navx.voice', desc: 'navx.d_voice', kw: 'voice speak talk आवाज़ बोल వాయిస్ మాట్లాడ ಧ್ವನಿ குரல் आवाज ଭଏସ୍' },
      { id: 'help', to: '/help', icon: LifeBuoy, label: 'nav.help', desc: 'navx.d_help', kw: 'help support call phone मदद सहायता फोन సహాయం ఫోన్ ಸಹಾಯ உதவி मदत ସାହାଯ୍ୟ' },
    ],
  },
];

export const ACCOUNT_ITEMS = [
  { id: 'payments', to: '/transactions', icon: CreditCard, label: 'navx.payments', kw: 'payment payments transaction order bill भुगतान ऑर्डर పేమెంట్ చెల్లింపు ಪಾವತಿ கட்டணம் पेमेंट ଦେୟ' },
];

export const ALL_ITEMS = [...NAV_GROUPS.flatMap((g) => g.items), ...ACCOUNT_ITEMS];
export const openVoice = () => window.dispatchEvent(new Event('start-voice-nav'));
export const VoiceBotIcon = Bot;

/** Finds the destination a farmer means from typed or spoken words, in any supported language. */
export function matchDestination(text, t) {
  const said = (text || '').toLowerCase().trim();
  if (!said) return null;
  let best = null;
  let score = 0;
  for (const item of ALL_ITEMS) {
    const words = `${item.kw} ${t(item.label)}`.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
    const s = words.reduce((sum, w) => sum + (said.includes(w) ? w.length : 0), 0);
    if (s > score) { score = s; best = item; }
  }
  return best;
}

export const searchItems = (query, t) => {
  const q = query.toLowerCase().trim();
  if (!q) return ALL_ITEMS;
  return ALL_ITEMS.filter((i) => `${t(i.label)} ${i.desc ? t(i.desc) : ''} ${i.kw}`.toLowerCase().includes(q));
};
