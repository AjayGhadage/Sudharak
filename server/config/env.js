import dotenv from 'dotenv';
import crypto from 'crypto';
dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';

if (nodeEnv === 'production' && !process.env.JWT_SECRET) {
  throw new Error('FATAL: JWT_SECRET environment variable must be set in production.');
}

const jwtSecret = process.env.JWT_SECRET || (() => {
  console.warn('⚠️  JWT_SECRET not set — using ephemeral development secret. Set JWT_SECRET in server/.env for persistent sessions.');
  return crypto.randomBytes(32).toString('hex');
})();

export const config = {
  port: process.env.PORT || 5000,
  nodeEnv,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  mlServiceUrl: process.env.ML_SERVICE_URL || 'http://localhost:8000',
  groqApiKey: process.env.GROQ_API_KEY || '',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  // AWS
  awsRegion: process.env.AWS_REGION || 'ap-south-1',
  awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
  awsSecretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  awsS3BucketName: process.env.AWS_S3_BUCKET_NAME || 'sudharak-civic-issues',
  awsBucketName: process.env.AWS_S3_BUCKET_NAME || 'sudharak-civic-issues', // alias kept for compat
  // PayPal
  paypalMode: process.env.PAYPAL_MODE || 'sandbox',
  paypalClientId: process.env.PAYPAL_CLIENT_ID || '',
  paypalClientSecret: process.env.PAYPAL_CLIENT_SECRET || '',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173'
};

