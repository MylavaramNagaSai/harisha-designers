// public/firebase-messaging-sw.js

importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyCl_glvv7eOCOCf5lsesYYI3ut8DfVAHGA",
  authDomain: "harisha-designers.firebaseapp.com",
  projectId: "harisha-designers",
  storageBucket: "harisha-designers.firebasestorage.app",
  messagingSenderId: "801321155335",
  appId: "1:801321155335:web:37e7dd843e34a567e7e3a2"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  
  const notificationTitle = payload.notification?.title || 'Harisha Designers';
  const notificationOptions = {
    body: payload.notification?.body,
    icon: '/favicon.ico',
    badge: '/favicon.ico', 
    requireInteraction: true,
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});