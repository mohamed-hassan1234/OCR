const AuditLog = require('../models/AuditLog');
const asyncHandler = require('../utils/asyncHandler');

const getAuditLogs = asyncHandler(async (req, res) => {
  const { action, status, search } = req.query;
  const filter = {};

  if (action) filter.action = action;
  if (status) filter.status = status;
  if (search) {
    filter.details = { $regex: search, $options: 'i' };
  }

  const logs = await AuditLog.find(filter)
    .populate('userId', 'fullName studentId role')
    .sort({ createdAt: -1 });

  res.json({
    logs,
  });
});

module.exports = {
  getAuditLogs,
};
