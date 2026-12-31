const Settings = require('../models/Settings');

exports.getHomepageContent = async (_req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) settings = await Settings.create({});

    res.json({
      eyebrow: settings.homepageEyebrow,
      title: settings.homepageTitle,
      description: settings.homepageDescription,
      rows: settings.homepageRows
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};