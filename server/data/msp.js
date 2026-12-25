/**
 * Government support prices in rupees per quintal, each with the days it is valid.
 * Kharif 2026-27: Cabinet decision of 13 May 2026, https://www.pib.gov.in/PressReleasePage.aspx?PRID=2260618
 * Rabi 2026-27 and 2027-28: Cabinet decisions of 1 October 2025 and 30 September 2026.
 * Add the new season here when it is announced. After `until` a price is no longer shown.
 */
const KHARIF = { season: 'Kharif 2026-27', from: '2026-10-01', until: '2027-09-30' };
const RABI = { season: 'Rabi 2026-27', from: '2026-04-01', until: '2027-03-31' };
const NEXT_RABI = { season: 'Rabi 2027-28', from: '2027-04-01', until: '2028-03-31' };

const MSP = [
  { crop: 'Rice', price: 2441, ...KHARIF },
  { crop: 'Maize', price: 2410, ...KHARIF },
  { crop: 'Jowar', price: 4023, ...KHARIF },
  { crop: 'Bajra', price: 2900, ...KHARIF },
  { crop: 'Ragi', price: 5205, ...KHARIF },
  { crop: 'Cotton', price: 8267, ...KHARIF },
  { crop: 'Soybean', price: 5708, ...KHARIF },
  { crop: 'Groundnut', price: 7517, ...KHARIF },
  { crop: 'Tur', price: 8450, ...KHARIF },
  { crop: 'Moong', price: 8780, ...KHARIF },
  { crop: 'Urad', price: 8200, ...KHARIF },
  { crop: 'Wheat', price: 2585, ...RABI },
  { crop: 'Mustard', price: 6200, ...RABI },
  { crop: 'Gram', price: 5875, ...RABI },
  { crop: 'Wheat', price: 2610, ...NEXT_RABI },
  { crop: 'Mustard', price: 6613, ...NEXT_RABI },
  { crop: 'Gram', price: 5958, ...NEXT_RABI }
];

const mspOn = (day) => MSP.filter((m) => m.from <= day && day <= m.until);

module.exports = { mspOn };
