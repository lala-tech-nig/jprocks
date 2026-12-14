const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    department: { type: String, default: 'Executive Management' },
    badge: { type: String, default: 'Leadership' },
    imageUrl: { type: String, default: '' },
    imagePublicId: { type: String, default: '' },
    shortBio: { type: String, required: true },
    fullBio: [{ type: String }],
    education: { type: String, default: '' },
    experienceHighlights: [{ type: String }],
    coreCompetencies: [{ type: String }],
    keyResponsibilities: [{ type: String }],
    leadershipApproach: { type: String, default: '' },
    leadershipPhilosophy: { type: String, default: '' },
    socials: {
      linkedin: { type: String, default: '' },
      twitter: { type: String, default: '' },
      instagram: { type: String, default: '' },
      facebook: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
    },
    isExecutive: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Staff', staffSchema);
