'use strict';

const express = require('express');
const bodyParser = require('body-parser');
const { connectDB } = require('./config/db');
const profileRoutes = require('./routes/profile');
const commentRoutes = require('./routes/comment');
const Profile = require('./models/Profile');

const app = express();
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.set('views', __dirname + '/views');
// app.use('/', require('./routes/profile')());

connectDB().then(async () => {
  const existingProfiles = await Profile.countDocuments();
  if (existingProfiles === 0) {
    const initialProfile = new Profile({
      name: "A Martinez",
      description: "Adolph Larrue Martinez III.",
      mbti: "ISFJ",
      enneagram: "9w3",
      variant: "sp/so",
      tritype: 725,
      socionics: "SEE",
      sloan: "RCOEN",
      psyche: "FEVL",
      image: "https://soulverse.boo.world/images/1.png",
    });
    await initialProfile.save();
    console.log('Seeded initial profile');
  }

  app.use('/api', profileRoutes());
  app.use('/api', commentRoutes);

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await require('./config/db').disconnectDB();
  process.exit(0);
});