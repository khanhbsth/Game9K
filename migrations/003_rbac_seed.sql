-- GAME9K RBAC baseline roles. Idempotent seed; role keys are server-owned identifiers.
INSERT INTO roles (role_key, description) VALUES
  ('platform_admin', 'Platform-wide administration'),
  ('security_admin', 'Security and access administration'),
  ('curator', 'Game catalog curation and review'),
  ('moderator', 'Community safety and moderation'),
  ('studio_owner', 'Studio owner; grant within a studio scope'),
  ('studio_editor', 'Studio content editor; grant within a studio scope'),
  ('project_manager', 'Project and milestone manager; grant within a project scope'),
  ('milestone_reviewer', 'Milestone evidence reviewer; grant within a project scope'),
  ('learner', 'Standard learner account')
ON CONFLICT (role_key) DO NOTHING;

-- Role assignment changes must be recorded in audit_events by the privileged
-- role-management service in the same database transaction as the change.
