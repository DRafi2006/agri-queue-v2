const { livePrices, priceInfo } = require('../services/mandiPrices');

const has = (value, part) => String(value || '').toLowerCase().includes(String(part).toLowerCase());

const marketPriceController = {
  /** Live prices only: an empty list when the feed is not connected or has nothing. `/info` says which. */
  async getAll(req, res) {
    const { crop, mandi, state, district } = req.query;
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 300, 1), 1000);
    const list = (await livePrices()).filter((p) => (!crop || has(p.crop_name, crop)) && (!mandi || has(p.mandi_name, mandi)) && (!state || has(p.state, state)));
    // The farmer's own district first, then by crop and mandi.
    const home = (p) => (district && has(p.district, district) ? 0 : 1);
    list.sort((a, b) => home(a) - home(b) || a.crop_name.localeCompare(b.crop_name) || a.mandi_name.localeCompare(b.mandi_name));
    res.json(list.slice(0, limit));
  },

  async getInfo(req, res) {
    res.json(await priceInfo());
  },

  async getByCrop(req, res) {
    const prices = (await livePrices()).filter((p) => has(p.crop_name, req.params.crop));
    if (prices.length === 0) return res.status(404).json({ error: 'No prices found for this crop.' });
    res.json(prices.slice(0, 300));
  }
};

module.exports = marketPriceController;
