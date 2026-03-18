const AuditLog = require('../models/AuditLog');

exports.logAudit = async ({ actor, actorRole, action, entityType, entityId, details }) => {
  try {
    await AuditLog.create({
      actor,
      actorRole: actorRole || 'system',
      action,
      entityType,
      entityId: entityId ? String(entityId) : undefined,
      details: details || {},
    });
  } catch (error) {
    console.error('Audit log write failed:', error.message);
  }
};
