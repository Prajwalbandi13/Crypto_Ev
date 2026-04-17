# SafeX - Secure Certificate Verification System

A modern, cryptographically secure certificate issuance and verification platform built with React, TypeScript, Vite, and Supabase. Uses RSA-2048 digital signatures to ensure certificate authenticity and integrity.

## 💡 Core Concept

SafeX implements a robust certificate verification system using asymmetric cryptography:

- **Private Key** → Used by the system to sign certificates (kept secure on server)
- **Public Key** → Distributed with certificates for verification
- **Digital Signatures** → RSA-SHA256 signatures ensure data integrity

## 🔁 Complete Flow

### 🟢 1. Certificate Generation (Admin Side)

**Input:**
- Recipient Name
- Course/Program Name
- Completion Year
- Auto-generated Certificate ID (format: SFX-XXXXXXXX)

**Process:**
1. Create certificate data JSON:
   ```json
   {
     "name": "Prajwal Kumar",
     "course": "Computer Science & Engineering",
     "year": "2026",
     "certId": "SFX-ABC12345"
   }
   ```

2. Convert JSON to string and generate SHA-256 hash
3. Sign the hash using RSA-2048 private key
4. Store certificate in database with signature
5. Return signed certificate bundle

**Output:**
- Certificate Data (JSON)
- Digital Signature (Base64 encoded)
- Public Key (Base64 encoded, SPKI format)

### 🔵 2. Certificate Verification (User Side)

**Input:**
- Certificate bundle (JSON containing certData, signature, publicKey)

**Process:**
1. Parse certificate data from bundle
2. Hash the certificate data again using SHA-256
3. Decrypt signature using the provided public key
4. Compare the two hashes for equality
5. Additional checks: registry validation, revocation status

**Output:**
- ✅ **VALID** - Certificate authentic and unmodified
- ❌ **INVALID** - Fake, tampered, or revoked certificate

## 🏗️ System Architecture

### Frontend (React + TypeScript)
- **Generate Page**: Admin interface for issuing certificates
- **Verify Page**: Public interface for certificate verification
- **CertificateCard**: Displays issued certificates with export functionality

### Backend (Supabase Edge Functions)
- **generate-certificate**: Handles certificate creation and signing
- **verify-certificate**: Handles cryptographic verification

### Database (PostgreSQL via Supabase)
- **system_keys**: Stores RSA key pair (generated on first use)
- **certificates**: Stores issued certificates with metadata

### Security Features
- RSA-2048 asymmetric encryption
- SHA-256 hashing for data integrity
- Certificate registry with revocation support
- Row Level Security (RLS) policies
- CORS protection

## 🚀 How to Run

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Supabase account and project

### 1. Clone and Install Dependencies
```bash
git clone <repository-url>
cd project
npm install
```

### 2. Set Up Supabase
1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to Project Settings → API
3. Copy your project URL and anon key

### 3. Configure Environment Variables
Create a `.env` file in the root directory:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Run Database Migrations
1. In your Supabase dashboard, go to SQL Editor
2. Run the migration script from `supabase/migrations/20260417140329_create_safex_tables.sql`
3. This creates the required tables: `system_keys` and `certificates`

### 5. Deploy Edge Functions (Optional for local development)
If you want to deploy the functions to Supabase:
```bash
supabase functions deploy generate-certificate
supabase functions deploy verify-certificate
```

For local development, the functions will run via the Supabase CLI if set up.

### 6. Start Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### 7. Build for Production
```bash
npm run build
npm run preview
```

## 📁 Project Structure

```
├── src/
│   ├── components/
│   │   ├── CertificateCard.tsx    # Certificate display component
│   │   └── Navbar.tsx             # Navigation component
│   ├── lib/
│   │   └── supabase.ts            # Supabase client configuration
│   ├── pages/
│   │   ├── Generate.tsx           # Certificate issuance page
│   │   ├── Home.tsx               # Landing page
│   │   └── Verify.tsx             # Certificate verification page
│   ├── types/
│   │   └── index.ts               # TypeScript type definitions
│   ├── App.tsx                    # Main application component
│   └── main.tsx                   # Application entry point
├── supabase/
│   ├── functions/
│   │   ├── generate-certificate/  # Certificate generation function
│   │   └── verify-certificate/    # Certificate verification function
│   └── migrations/                # Database schema migrations
├── package.json
├── vite.config.ts
└── tailwind.config.js
```

## 🔐 Security Considerations

### Production Deployment
- Store private keys securely (use Supabase secrets, not database)
- Implement proper authentication for admin functions
- Enable HTTPS everywhere
- Regular key rotation
- Audit logging for certificate operations

### Current Limitations (Demo)
- Private key stored in database (for demo purposes)
- No admin authentication required
- Single key pair for all certificates

## 🆕 Latest Features

SafeX provides secure certificate verification through manual bundle import. Simply copy the verification bundle from any issued certificate and paste it into the verification form for instant cryptographic validation using RSA-2048 digital signatures.

## 📝 API Reference

### Generate Certificate
```http
POST /functions/v1/generate-certificate
Authorization: Bearer <anon_key>
Content-Type: application/json

{
  "name": "John Doe",
  "course": "Computer Science",
  "year": "2024"
}
```

**Response:**
```json
{
  "certData": {
    "name": "John Doe",
    "course": "Computer Science",
    "year": "2024",
    "certId": "SFX-ABC12345"
  },
  "signature": "base64_encoded_signature...",
  "publicKey": "base64_encoded_public_key...",
  "issuedAt": "2024-01-01T00:00:00.000Z"
}
```

### Verify Certificate
```http
POST /functions/v1/verify-certificate
Authorization: Bearer <anon_key>
Content-Type: application/json

{
  "certData": { "name": "...", "course": "...", "year": "...", "certId": "..." },
  "signature": "base64_encoded_signature...",
  "publicKey": "base64_encoded_public_key..."
}
```

**Response:**
```json
{
  "valid": true,
  "reason": "Certificate is authentic and unmodified",
  "certData": {
    "cert_id": "SFX-ABC12345",
    "name": "John Doe",
    "course": "Computer Science",
    "year": "2024",
    "is_revoked": false
  }
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.</content>
<parameter name="filePath">e:\Downloads\project-bolt-sb1-djen5ato\project\README.md