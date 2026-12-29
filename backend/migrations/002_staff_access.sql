-- Bind access to a specific identity provider and subject, never an email.
CREATE TABLE staff_access (
  issuer text NOT NULL,
  subject text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin','coordinator','recruiter')),
  active boolean NOT NULL DEFAULT true,
  PRIMARY KEY(issuer,subject)
);
ALTER TABLE staff_access ENABLE ROW LEVEL SECURITY;
