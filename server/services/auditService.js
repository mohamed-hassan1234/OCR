const AuditLog = require('../models/AuditLog');

const logAuditEvent = async ({ userId = null, action, status = 'info', details, metadata = null }) => {
  try {
    await AuditLog.create({
      userId,
      action,
      status,
      details,
      metadata,
    });
  } catch (error) {
    console.error(`Audit log failure: ${error.message}`);
  }
};

module.exports = {
  logAuditEvent,
};
