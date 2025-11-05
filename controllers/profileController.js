'use strict';

const Profile = require('../models/Profile');

exports.createProfile = async (req, res) => {
  try {
    const { name, bio, location } = req.body;
    const newProfile = new Profile({ name, bio, location });
    await newProfile.save();
    res.status(201).json({ message: 'Profile created', id: newProfile._id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create profile' });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const profile = await Profile.findById(req.params.id);
    if (!profile) return res.status(404).send('Profile not found');
    
    res.render('profile_template', { profile });
  } catch (err) {
    res.status(500).send('Server error');
  }
};