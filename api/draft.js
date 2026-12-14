'use strict';
// Vercel serverless function: POST /api/draft
const { createHandler, firestoreStore } = require('../server/draft');

let handler;
function build() {
  const sdk = require('@anthropic-ai/sdk');
  const Anthropic = sdk.default || sdk.Anthropic || sdk;
  const { initializeApp, cert, getApps } = require('firebase-admin/app');
  const { getFirestore, FieldValue } = require('firebase-admin/firestore');
  if (!getApps().length) {
    initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: String(process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n')
      })
    });
  }
  const now = () => Date.now();
  return createHandler({
    claude: new Anthropic(),
    store: firestoreStore(getFirestore(), FieldValue, now),
    env: process.env,
    now
  });
}

module.exports = async (req, res) => {
  if (!handler) {
    try { handler = build(); } catch (error) {
      console.error('draft setup failed', error && error.name);
      return res.status(503).json({ error: 'AI 초안 서버 설정이 끝나지 않았습니다. 관리자에게 환경 변수 설정을 요청하세요.' });
    }
  }
  return handler(req, res);
};
