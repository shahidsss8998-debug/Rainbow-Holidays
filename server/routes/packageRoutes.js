const router = require('express').Router();
const Package = require('../models/Package');

function getFallbackPackages(req) {
  return req.app.locals.fallbackPackages || [];
}

function createFallbackPackage(req) {
  const newPackage = {
    _id: `fallback-${Date.now()}`,
    ...req.body,
  };
  req.app.locals.fallbackPackages = [...getFallbackPackages(req), newPackage];
  return newPackage;
}

function updateFallbackPackage(req) {
  const packages = getFallbackPackages(req);
  const index = packages.findIndex((pkg) => pkg._id === req.params.id || pkg.id === req.params.id);
  if (index === -1) return null;
  const updatedPackage = { ...packages[index], ...req.body };
  packages[index] = updatedPackage;
  req.app.locals.fallbackPackages = packages;
  return updatedPackage;
}

function deleteFallbackPackage(req) {
  const packages = getFallbackPackages(req);
  const index = packages.findIndex((pkg) => pkg._id === req.params.id || pkg.id === req.params.id);
  if (index === -1) return false;
  packages.splice(index, 1);
  req.app.locals.fallbackPackages = packages;
  return true;
}

// GET all packages
router.get('/', async (req, res) => {
  if (!req.app.locals.dbConnected) {
    return res.json(getFallbackPackages(req));
  }

  try {
    const packages = await Package.find();
    res.json(packages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load packages' });
  }
});

// ADD package (admin)
router.post('/', async (req, res) => {
  if (!req.app.locals.dbConnected) {
    const newPackage = createFallbackPackage(req);
    return res.status(201).json(newPackage);
  }

  try {
    const newPackage = await Package.create(req.body);
    res.status(201).json(newPackage);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create package' });
  }
});

// UPDATE package
router.put('/:id', async (req, res) => {
  if (!req.app.locals.dbConnected) {
    const updatedPackage = updateFallbackPackage(req);
    if (!updatedPackage) return res.status(404).json({ error: 'Package not found' });
    return res.json(updatedPackage);
  }

  try {
    const updatedPackage = await Package.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedPackage) return res.status(404).json({ error: 'Package not found' });
    res.json(updatedPackage);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update package' });
  }
});

// DELETE package
router.delete('/:id', async (req, res) => {
  if (!req.app.locals.dbConnected) {
    const removed = deleteFallbackPackage(req);
    if (!removed) return res.status(404).json({ error: 'Package not found' });
    return res.json({ success: true });
  }

  try {
    const deletedPackage = await Package.findByIdAndDelete(req.params.id);
    if (!deletedPackage) return res.status(404).json({ error: 'Package not found' });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete package' });
  }
});

module.exports = router;
