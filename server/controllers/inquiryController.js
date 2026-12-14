const Inquiry = require('../models/Inquiry');

exports.createInquiry = async (req, res, next) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required.' });
    }

    const inquiry = await Inquiry.create({
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone || '',
      company: req.body.company || '',
      subject: req.body.subject || 'Website Inquiry',
      category: req.body.category || 'General',
      productName: req.body.productName || '',
      location: req.body.location || '',
      message: req.body.message,
    });

    res.status(201).json({
      message: 'Thank you! Your inquiry has been received by our team.',
      inquiry,
    });
  } catch (err) {
    next(err);
  }
};

exports.listInquiries = async (req, res, next) => {
  try {
    const query = {};
    if (req.query.status && req.query.status !== 'all') {
      query.status = req.query.status;
    }
    const items = await Inquiry.find(query).sort({ createdAt: -1 }).lean();
    res.json(items);
  } catch (err) {
    next(err);
  }
};

exports.updateInquiry = async (req, res, next) => {
  try {
    const updated = await Inquiry.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status, adminNotes: req.body.adminNotes },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'Inquiry not found.' });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.deleteInquiry = async (req, res, next) => {
  try {
    const deleted = await Inquiry.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Inquiry not found.' });
    }
    res.json({ message: 'Inquiry deleted successfully.', id: req.params.id });
  } catch (err) {
    next(err);
  }
};
