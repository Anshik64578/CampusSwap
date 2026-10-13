const router = require('express').Router();
const Listing = require('../models/Listing');
const auth = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const { search, category } = req.query;
    const filter = { status: 'available' };
    if (search) filter.$or = [{ title: new RegExp(search, 'i') }, { description: new RegExp(search, 'i') }];
    if (category && category !== 'All') filter.category = category;
    res.json(await Listing.find(filter).populate('seller', 'name email').sort({ createdAt: -1 }));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get('/mine', auth, async (req, res) => res.json(await Listing.find({ seller: req.userId }).sort({ createdAt: -1 })));

router.post('/', auth, async (req, res) => {
  try { res.status(201).json(await Listing.create({ ...req.body, seller: req.userId })); }
  catch (e) { res.status(400).json({ message: e.message }); }
});

router.put('/:id', auth, async (req, res) => {
  const listing = await Listing.findOneAndUpdate({ _id: req.params.id, seller: req.userId }, req.body, { new: true });
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  res.json(listing);
});

router.delete('/:id', auth, async (req, res) => {
  const listing = await Listing.findOneAndDelete({ _id: req.params.id, seller: req.userId });
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  res.json({ message: 'Listing deleted' });
});

router.patch('/:id/sold', auth, async (req, res) => {
  const listing = await Listing.findOneAndUpdate({ _id: req.params.id, seller: req.userId }, { status: 'sold' }, { new: true });
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  res.json(listing);
});
module.exports = router;
