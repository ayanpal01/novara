const admin = require('./src/config/firebase');

async function test() {
  try {
    await admin.auth().verifyIdToken('invalid_token');
    console.log('Success? (Should not happen)');
  } catch (error) {
    console.log('Error caught:', error.code, error.message);
  }
}
test();
