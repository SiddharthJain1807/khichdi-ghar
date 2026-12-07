test
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    // This rule allows anyone with your Firestore database reference to view, edit,
    // and delete all data in your Firestore database. It is useful for getting
    // started, but it is configured to expire after 30 days because it
    // leaves your app open to attackers. At that time, all client
    // requests to your Firestore database will be denied.
    //
    // Make sure to write security rules for your app before that time, or else
    // all client requests to your Firestore database will be denied until you Update
    // your rules
    match /{document=**} {
      allow read, write: if request.time < timestamp.date(2027, 1, 5);
    }
  }
}

production 
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Only signed-in users whose Google email exists in an ACTIVE admin doc may use the app.
    // (Per-booking edit/delete ownership is enforced in the UI only, by design.)
    function isActiveAdmin() {
      return request.auth != null
        && exists(/databases/$(database)/documents/adminEmails/$(request.auth.token.email))
        && get(/databases/$(database)/documents/adminEmails/$(request.auth.token.email)).data.active == true;
    }
    match /adminEmails/{email} {
      // A signed-in user may read only their own lookup doc (used at login).
      allow read: if request.auth != null && request.auth.token.email == email;
      allow write: if isActiveAdmin();
    }
    match /{document=**} {
      allow read, write: if isActiveAdmin();
    }
  }
}

command to deploy from test to production 
npx firebase-tools deploy --only firestore:rules --project khichdi-ghar
