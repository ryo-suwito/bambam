'use strict';

const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const Profile = require('../models/Profile');

module.exports = function() {
  router.post('/profiles', profileController.createProfile); 
  router.get('/profiles/:id', profileController.getProfile);
  
  router.get('/*', async (req, res, next) => {
    try {
      let profile;
      const path = req.path;
      const pathParts = path.split('/').filter(part => part);

      let id;
      if (pathParts.length === 0) {
        profile = await Profile.findOne();
      } else if (pathParts.length === 1) {
        id = pathParts[0];
        profile = await Profile.findById(id);
      } else if (pathParts.length === 2 && pathParts[0] === 'profiles') {
        id = pathParts[1];
        profile = await Profile.findById(id);
      } else {
        return res.status(404).send('Invalid path');
      }

      if (!profile) return res.status(404).send('Profile not found');
      res.render('profile_template', { profile });
    } catch (err) {
      if (err.name === 'CastError') {
        return res.status(404).send('Invalid profile ID');
      }
      res.status(500).send('Server error');
    }
  });

  return router;
};