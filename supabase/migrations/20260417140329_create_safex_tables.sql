/*
  # SafeX - Secure Certificate Verification Schema

  ## Overview
  Creates the core tables for the SafeX RSA certificate verification system.

  ## New Tables

  ### 1. `system_keys`
  Stores the RSA key pair used for signing certificates.
  - `id` - Primary key
  - `public_key` - PEM-encoded RSA public key (SPKI format, base64)
  - `private_key` - PEM-encoded RSA private key (PKCS8 format, base64) — demo only; use secrets in production
  - `created_at` - Timestamp

  ### 2. `certificates`
  Stores all issued certificates with their digital signatures.
  - `id` - UUID primary key
  - `cert_id` - Human-readable unique certificate identifier
  - `name` - Certificate holder's name
  - `course` - Course/program name
  - `year` - Graduation/completion year
  - `signature` - Base64-encoded RSA-SHA256 digital signature
  - `is_revoked` - Whether the certificate has been revoked
  - `created_at` - Issue timestamp

  ## Security
  - RLS enabled on both tables
  - `system_keys`: only service role can read/write (via edge functions)
  - `certificates`: public read for verification, service role write
*/

CREATE TABLE IF NOT EXISTS system_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  public_key text NOT NULL,
  private_key text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE system_keys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role can manage system keys"
  ON system_keys
  FOR SELECT
  TO authenticated
  USING (false);

CREATE TABLE IF NOT EXISTS certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cert_id text UNIQUE NOT NULL,
  name text NOT NULL,
  course text NOT NULL,
  year text NOT NULL,
  signature text NOT NULL,
  is_revoked boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read certificates for verification"
  ON certificates
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_certificates_cert_id ON certificates(cert_id);
