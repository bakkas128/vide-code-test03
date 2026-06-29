import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js';
import { getAnalytics } from 'https://www.gstatic.com/firebasejs/12.15.0/firebase-analytics.js';
import { getDatabase } from 'https://www.gstatic.com/firebasejs/12.15.0/firebase-database.js';

const firebaseConfig = {
  apiKey: 'AIzaSyCrhYeY3X-CLro8BBxOjKXpbq4q4uhqhq8',
  authDomain: 'todolist-backend-8dbad.firebaseapp.com',
  projectId: 'todolist-backend-8dbad',
  storageBucket: 'todolist-backend-8dbad.firebasestorage.app',
  messagingSenderId: '1072995637820',
  appId: '1:1072995637820:web:c497c5e5f56d64f2f54139',
  measurementId: 'G-TCQDQ7H24D',
  databaseURL: 'https://todolist-backend-8dbad-default-rtdb.firebaseio.com/',
};

const app = initializeApp(firebaseConfig);

let analytics = null;
try {
  analytics = getAnalytics(app);
} catch {
  // Analytics requires HTTPS; skip on local file://
}

const db = getDatabase(app);

export { app, analytics, db };
