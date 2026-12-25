/**
 * Texts for farmers (in their language) and mandi staff.
 * The same words appear in the app and, when no approved template is set, on WhatsApp.
 */
const VALUES = {
  booking_confirmed: ['name', 'mandi', 'date', 'time', 'token'],
  booking_cancelled: ['name', 'mandi', 'date', 'time', 'token'],
  turn_soon: ['name', 'mandi', 'ahead', 'token'],
  your_turn: ['name', 'mandi', 'token'],
  completed: ['name', 'mandi', 'token'],
  mandi_new_booking: ['token', 'date', 'time', 'crop', 'quantity'],
  mandi_cancelled: ['token', 'date', 'time']
};

const FARMER = {
  en: {
    booking_confirmed: ['Booking confirmed', 'Your visit to {mandi} on {date} at {time} is confirmed. Token: {token}'],
    booking_cancelled: ['Booking cancelled', 'Your visit to {mandi} on {date} at {time} is cancelled. Token: {token}'],
    turn_soon: ['Your turn is near', 'Farmers ahead of you at {mandi}: {ahead}. Please come to the gate. Token: {token}'],
    your_turn: ['It is your turn', 'Please go to the counter at {mandi}. Token: {token}'],
    completed: ['Visit complete', 'Your visit to {mandi} is complete. Thank you. Token: {token}']
  },
  hi: {
    booking_confirmed: ['बुकिंग पक्की हुई', '{mandi} में {date}, {time} का आपका समय पक्का है। टोकन: {token}'],
    booking_cancelled: ['बुकिंग रद्द हुई', '{mandi} में {date}, {time} की आपकी बुकिंग रद्द हो गई है। टोकन: {token}'],
    turn_soon: ['आपकी बारी पास है', '{mandi} में आपसे आगे किसान: {ahead}। कृपया गेट पर आएं। टोकन: {token}'],
    your_turn: ['आपकी बारी आ गई', 'कृपया {mandi} के काउंटर पर जाएं। टोकन: {token}'],
    completed: ['काम पूरा हुआ', '{mandi} में आपका काम पूरा हो गया। धन्यवाद। टोकन: {token}']
  },
  te: {
    booking_confirmed: ['బుకింగ్ ఖరారైంది', '{mandi}లో {date} న {time} కి మీ సమయం ఖరారైంది. టోకెన్: {token}'],
    booking_cancelled: ['బుకింగ్ రద్దయింది', '{mandi}లో {date} న {time} బుకింగ్ రద్దయింది. టోకెన్: {token}'],
    turn_soon: ['మీ వంతు దగ్గరపడింది', '{mandi}లో మీ ముందు ఉన్న రైతులు: {ahead}. దయచేసి గేటు వద్దకు రండి. టోకెన్: {token}'],
    your_turn: ['మీ వంతు వచ్చింది', 'దయచేసి {mandi} కౌంటర్ వద్దకు వెళ్ళండి. టోకెన్: {token}'],
    completed: ['పని పూర్తయింది', '{mandi}లో మీ పని పూర్తయింది. ధన్యవాదాలు. టోకెన్: {token}']
  },
  kn: {
    booking_confirmed: ['ಬುಕಿಂಗ್ ಖಚಿತವಾಗಿದೆ', '{mandi}ಯಲ್ಲಿ {date} ರಂದು {time} ಕ್ಕೆ ನಿಮ್ಮ ಸಮಯ ಖಚಿತವಾಗಿದೆ. ಟೋಕನ್: {token}'],
    booking_cancelled: ['ಬುಕಿಂಗ್ ರದ್ದಾಗಿದೆ', '{mandi}ಯಲ್ಲಿ {date} ರಂದು {time} ರ ಬುಕಿಂಗ್ ರದ್ದಾಗಿದೆ. ಟೋಕನ್: {token}'],
    turn_soon: ['ನಿಮ್ಮ ಸರದಿ ಹತ್ತಿರದಲ್ಲಿದೆ', '{mandi}ಯಲ್ಲಿ ನಿಮ್ಮ ಮುಂದಿರುವ ರೈತರು: {ahead}. ದಯವಿಟ್ಟು ಗೇಟ್ ಬಳಿ ಬನ್ನಿ. ಟೋಕನ್: {token}'],
    your_turn: ['ನಿಮ್ಮ ಸರದಿ ಬಂದಿದೆ', 'ದಯವಿಟ್ಟು {mandi} ಕೌಂಟರ್‌ಗೆ ಹೋಗಿ. ಟೋಕನ್: {token}'],
    completed: ['ಕೆಲಸ ಮುಗಿದಿದೆ', '{mandi}ಯಲ್ಲಿ ನಿಮ್ಮ ಕೆಲಸ ಮುಗಿದಿದೆ. ಧನ್ಯವಾದಗಳು. ಟೋಕನ್: {token}']
  },
  mr: {
    booking_confirmed: ['बुकिंग पक्के झाले', '{mandi} येथे {date}, {time} ही तुमची वेळ पक्की आहे. टोकन: {token}'],
    booking_cancelled: ['बुकिंग रद्द झाले', '{mandi} येथील {date}, {time} चे बुकिंग रद्द झाले आहे. टोकन: {token}'],
    turn_soon: ['तुमची पाळी जवळ आली', '{mandi} येथे तुमच्या पुढे असलेले शेतकरी: {ahead}. कृपया गेटवर या. टोकन: {token}'],
    your_turn: ['तुमची पाळी आली', 'कृपया {mandi} येथील काउंटरवर जा. टोकन: {token}'],
    completed: ['काम पूर्ण झाले', '{mandi} येथील तुमचे काम पूर्ण झाले. धन्यवाद. टोकन: {token}']
  },
  or: {
    booking_confirmed: ['ବୁକିଂ ନିଶ୍ଚିତ ହେଲା', '{mandi}ରେ {date} ଦିନ {time} ରେ ଆପଣଙ୍କ ସମୟ ନିଶ୍ଚିତ ହୋଇଛି। ଟୋକନ୍: {token}'],
    booking_cancelled: ['ବୁକିଂ ବାତିଲ ହେଲା', '{mandi}ରେ {date} ଦିନ {time} ର ବୁକିଂ ବାତିଲ ହୋଇଛି। ଟୋକନ୍: {token}'],
    turn_soon: ['ଆପଣଙ୍କ ପାଳି ପାଖେଇ ଆସିଲା', '{mandi}ରେ ଆପଣଙ୍କ ଆଗରେ ଥିବା ଚାଷୀ: {ahead}। ଦୟାକରି ଗେଟ୍ ପାଖକୁ ଆସନ୍ତୁ। ଟୋକନ୍: {token}'],
    your_turn: ['ଆପଣଙ୍କ ପାଳି ଆସିଲା', 'ଦୟାକରି {mandi} କାଉଣ୍ଟରକୁ ଯାଆନ୍ତୁ। ଟୋକନ୍: {token}'],
    completed: ['କାମ ସରିଲା', '{mandi}ରେ ଆପଣଙ୍କ କାମ ସରିଲା। ଧନ୍ୟବାଦ। ଟୋକନ୍: {token}']
  },
  ta: {
    booking_confirmed: ['முன்பதிவு உறுதியானது', '{mandi} சந்தையில் {date}, {time} உங்கள் நேரம் உறுதியானது. டோக்கன்: {token}'],
    booking_cancelled: ['முன்பதிவு ரத்தானது', '{mandi} சந்தையில் {date}, {time} முன்பதிவு ரத்தானது. டோக்கன்: {token}'],
    turn_soon: ['உங்கள் முறை நெருங்குகிறது', '{mandi} சந்தையில் உங்களுக்கு முன் உள்ள விவசாயிகள்: {ahead}. வாயிலுக்கு வாருங்கள். டோக்கன்: {token}'],
    your_turn: ['உங்கள் முறை வந்துவிட்டது', '{mandi} கவுண்டருக்குச் செல்லுங்கள். டோக்கன்: {token}'],
    completed: ['பணி முடிந்தது', '{mandi} சந்தையில் உங்கள் பணி முடிந்தது. நன்றி. டோக்கன்: {token}']
  }
};

const MANDI = {
  mandi_new_booking: 'New visit {date} {time}: {crop}, {quantity} quintal. Token {token}\nWhen the farmer comes, reply: CALL {token}\nWhen finished, reply: DONE {token}',
  mandi_cancelled: 'Cancelled: token {token}, {date} {time}. The place is free again.'
};

/** 2026-12-25 becomes 25-12-2026, the way dates are written in India. */
const day = (v) => String(v).slice(0, 10).split('-').reverse().join('-');
const clock = (v) => { const h = parseInt(v, 10); return `${h % 12 || 12}:${String(v).split(':')[1] || '00'} ${h < 12 ? 'AM' : 'PM'}`; };

const facts = (b) => ({
  name: b.farmer_name === 'New Farmer' ? 'Kisan' : b.farmer_name, mandi: b.mandi, date: day(b.slot_date), time: clock(b.slot_time),
  token: b.token_code, crop: b.crop_type || 'crop not given', quantity: b.estimated_quantity ?? '?', ahead: b.ahead ?? ''
});
const fill = (text, f) => text.replace(/\{(\w+)\}/g, (_, k) => f[k]);

function farmerText(event, language, booking) {
  const f = facts(booking);
  const [title, body] = (FARMER[language] || FARMER.en)[event];
  return { title, body: fill(body, f), values: VALUES[event].map((k) => f[k]) };
}
function mandiText(event, booking) {
  const f = facts(booking);
  return { body: fill(MANDI[event], f), values: VALUES[event].map((k) => f[k]) };
}

module.exports = { farmerText, mandiText, VALUES, day, clock };
