# Firestore rules for the monitoring dashboard

The dashboard reads every user's `frictionLogs` with a collection-group query, so Firestore needs a rule that
allows it. Events contain no personal data (event type, source, screen, anonymous user id, timestamp).

In Firebase Console > Firestore Database > Rules, keep your existing rule and add the second block.
`rules_version = '2'` must be the first line.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // existing: each user reads and writes only their own data
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }

    // added: signed-in (anonymous) visitors may READ the friction events of everyone, for the dashboard
    match /{path=**}/frictionLogs/{eventId} {
      allow read: if request.auth != null;
    }
  }
}
```

Click **Publish**. Writes stay restricted to the owner, so nobody can change or delete another user's events.
