const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

const normalizePrivateKey = (key) =>
  typeof key === 'string' ? key.replace(/\\n/g, '\n') : key;

const parseServiceAccountEnv = (rawValue) => {
  const trimmed = rawValue.trim();
  const jsonText = trimmed.startsWith('{')
    ? trimmed
    : Buffer.from(trimmed, 'base64').toString('utf8');

  const parsed = JSON.parse(jsonText);
  if (parsed && parsed.private_key) {
    parsed.private_key = normalizePrivateKey(parsed.private_key);
  }
  return parsed;
};

const loadServiceAccount = () => {
  // 1. Full JSON (or base64-encoded JSON) from env var (recommended for Render)
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
      return parseServiceAccountEnv(process.env.FIREBASE_SERVICE_ACCOUNT);
    } catch (error) {
      throw new Error(
        `Invalid FIREBASE_SERVICE_ACCOUNT environment variable: ${error.message}`
      );
    }
  }

  // 2. Individual Firebase env vars
  if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    return {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: normalizePrivateKey(process.env.FIREBASE_PRIVATE_KEY)
    };
  }

  // 3. Explicit path override, Render Secret File, or local serviceAccountKey.json
  const candidatePaths = [
    process.env.FIREBASE_SERVICE_ACCOUNT_PATH,
    '/etc/secrets/serviceAccountKey.json',
    path.resolve(__dirname, '../../serviceAccountKey.json')
  ].filter(Boolean);

  for (const filePath of candidatePaths) {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      if (parsed && parsed.private_key) {
        parsed.private_key = normalizePrivateKey(parsed.private_key);
      }
      return parsed;
    }
  }

  throw new Error(
    'Firebase service account credentials not found. Set FIREBASE_SERVICE_ACCOUNT (JSON or base64), or FIREBASE_PROJECT_ID/FIREBASE_CLIENT_EMAIL/FIREBASE_PRIVATE_KEY, or upload serviceAccountKey.json as a Secret File on Render (/etc/secrets/serviceAccountKey.json).'
  );
};

if (admin.getApps().length === 0) {
  const serviceAccount = loadServiceAccount();
  admin.initializeApp({
    credential: admin.cert(serviceAccount)
  });
}

module.exports = admin;
