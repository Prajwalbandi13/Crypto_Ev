export interface CertData {
  name: string;
  course: string;
  year: string;
  certId: string;
}

export interface GeneratedCertificate {
  certData: CertData;
  signature: string;
  publicKey: string;
  issuedAt: string;
}

export interface VerificationResult {
  valid: boolean;
  reason: string;
  certData?: {
    cert_id: string;
    name: string;
    course: string;
    year: string;
    is_revoked: boolean;
  };
  error?: string;
}

export type AppView = "home" | "generate" | "verify";
