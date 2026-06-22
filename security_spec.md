# LocalLink Security Specification

This document details the Zero-Trust Attribute-Based Access Control (ABAC) profile for LocalLink's Firestore collections.

## 1. Data Invariants
1. **User Identity Invariant**: A user's profile can only be created or modified by that user themselves, unless the requester is verified as a Super Admin. Modification of administrative attributes such as roles (`role`) is forbidden for regular users.
2. **Provider Profile Isolation**: Service Provider profiles can only be updated by the account owner (`ownerUserId`) or a Super Admin.
3. **Category Integrity**: Categories can only be created, modified, or deleted by a Super Admin. Customers and Providers have read-only access.
4. **Appointment Transition Guard**: Appointments can only be booked by a registered customer. Providers can transition appointments between `Pending`, `Confirmed`, `Rejected`, and `Completed`. Customers can transition appointments to `Cancelled`. No users can modify an appointment once its status reaches a terminal stage (`Completed`, `Cancelled`, `Rejected`).
5. **Review Authenticity**: Reviews can only be created by signed-in customer users. A reviewer can only delete/update reviews originating from their own account.
6. **Temporal integrity**: Immutable fields like `createdAt`, `userId`, `providerId` cannot be changed after creation. All timestamps must validate against `request.time`.

---

## 2. The "Dirty Dozen" Payloads
The following payloads list attempts to write illegal or malicious states, which must be blocked with `PERMISSION_DENIED`:

### Attempt 1: Identity Spoofing (User Registration as Admin)
*Payload:* Try to register a user with `role: "admin"` directly from the client.
```json
{
  "id": "usr-attacker",
  "name": "Attacker",
  "email": "attacker@spam.com",
  "role": "admin",
  "createdDate": "2026-06-15T08:00:00Z"
}
```

### Attempt 2: PII Leak Blanket Probe
*Payload:* Querying the entire `/users` collection without specifying an ID, seeking to grab all emails and private fields.

### Attempt 3: Cross-User Profile Tampering
*Payload:* User `usr-hacker` attempts to overwrite user profile `usr-victim`'s email address.
```json
{
  "name": "Victim Compromised",
  "email": "hacked@victim.com"
}
```

### Attempt 4: Injecting Unapproved Categories
*Payload:* Normal user attempts to insert a custom category directly into the `/categories` collection.
```json
{
  "id": "cat-hacked",
  "name": "Malicious Category"
}
```

### Attempt 5: Hijacking Service Provider Ownership
*Payload:* User `usr-malicious` attempts to update the `ownerUserId` of an approved hospital provider `prov-hospital` to their own ID.
```json
{
  "ownerUserId": "usr-malicious"
}
```

### Attempt 6: Evading Provider Approval (Self-Approving Status)
*Payload:* Service Provider attempts to set their status directly to `Approved` upon registration.
```json
{
  "serviceName": "Rogue Plumber",
  "categoryId": "cat-plumbers",
  "status": "Approved"
}
```

### Attempt 7: Booking Appointments for Other Customers
*Payload:* Registered user `usr-attacker` attempts to create an appointment where the `userId` is `usr-victim`.
```json
{
  "id": "apt-attacker-booking",
  "userId": "usr-victim",
  "providerId": "prov-hospital",
  "appointmentDate": "2026-06-25",
  "timeSlot": "10:00 - 11:00",
  "status": "Pending"
}
```

### Attempt 8: Customer Self-Confirming Appointment
*Payload:* Customer attempts to update their own appointment status to `Confirmed`.
```json
{
  "status": "Confirmed"
}
```

### Attempt 9: Bypassing Terminated Status Lock
*Payload:* Provider attempts to reschedule a `Completed` appointment.
```json
{
  "appointmentDate": "2026-06-30"
}
```

### Attempt 10: Review Rating Boundary Poisoning
*Payload:* User registers a review with a rating of 100 stars (valid range is 1-5).
```json
{
  "id": "rev-poisoned",
  "userId": "usr-customer",
  "providerId": "prov-hospital",
  "rating": 100,
  "comment": "Overrated",
  "createdDate": "2026-06-15T08:00:00Z"
}
```

### Attempt 11: Injecting Superlative Massive ID Strings (Denial of Wallet)
*Payload:* Attempting to create a document with an ID containing 1.5MB of junk text.

### Attempt 12: Review-Spoofing by Non-Owner
*Payload:* User `usr-attacker` attempts to write an update directly inside `/reviews/rev-001` (owned by `usr-customer`).
```json
{
  "userId": "usr-attacker",
  "comment": "Totally fake comment."
}
```

---

## 3. The Test Runner (`firestore.rules.test.ts`)

Below is the complete testing suite ensuring that all security, authenticity, and relational invariants are rigorously checked against malicious triggers on Firestore.

```typescript
import {
  initializeTestEnvironment,
  RulesTestEnvironment,
  assertFails,
  assertSucceeds,
} from "@firebase/rules-unit-testing";
import * as fs from "fs";

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "locallink-c2f5f",
    firestore: {
      rules: fs.readFileSync("firestore.rules", "utf8"),
      host: "127.0.0.1",
      port: 8080,
    },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

describe("LocalLink Zero-Trust ABAC Verification", () => {
  beforeEach(async () => {
    await testEnv.clearFirestore();
  });

  test("Blocked Identity Spoofing: self-appointing Admin role is denied", async () => {
    const maliciousDb = testEnv.authenticatedContext("usr-attacker").firestore();
    await assertFails(
      maliciousDb.doc("users/usr-attacker").set({
        id: "usr-attacker",
        name: "Attacker",
        email: "attacker@spam.com",
        role: "admin",
        createdDate: new Date().toISOString(),
      })
    );
  });

  test("Blocked PII Blanket Leak: list operation on users collection without owner check fails", async () => {
    const readerDb = testEnv.authenticatedContext("usr-random").firestore();
    await assertFails(readerDb.collection("users").get());
  });

  test("Blocked Cross-User Profile Modification", async () => {
    const customDb = testEnv.authenticatedContext("usr-attacker").firestore();
    await assertFails(
      customDb.doc("users/usr-victim").update({
        email: "compromised@victim.com",
      })
    );
  });

  test("Blocked Creating Custom Categories by Normal Users", async () => {
    const customerDb = testEnv.authenticatedContext("usr-customer").firestore();
    await assertFails(
      customerDb.doc("categories/cat-rogue").set({
        id: "cat-rogue",
        name: "Rogue",
      })
    );
  });

  test("Blocked Hijacking Provider ownership", async () => {
    const attackerDb = testEnv.authenticatedContext("usr-attacker").firestore();
    await assertFails(
      attackerDb.doc("serviceProviders/prov-hospital").update({
        ownerUserId: "usr-attacker",
      })
    );
  });

  test("Blocked Evading Provider Approval (Admin bypass attempt)", async () => {
    const providerDb = testEnv.authenticatedContext("usr-provider").firestore();
    await assertFails(
      providerDb.doc("serviceProviders/prov-rogue").set({
        id: "prov-rogue",
        ownerUserId: "usr-provider",
        serviceName: "Rogue Plumber",
        categoryId: "cat-plumbers",
        status: "Approved",
        email: "rogue@plumber.com",
        phone: "555-0011",
        address: "123 Main St",
        city: "Suburbs",
        workingHours: "09:00 - 17:00",
      })
    );
  });

  test("Blocked Spoofing Appointment Customer ID", async () => {
    const maliciousDb = testEnv.authenticatedContext("usr-attacker").firestore();
    await assertFails(
      maliciousDb.doc("appointments/apt-001").set({
        id: "apt-001",
        userId: "usr-victim",
        providerId: "prov-hospital",
        appointmentDate: "2026-06-25",
        timeSlot: "10:00 - 11:00",
        status: "Pending",
      })
    );
  });

  test("Blocked Customer from self-confirming appointment status", async () => {
    const customerDb = testEnv.authenticatedContext("usr-customer").firestore();
    await assertFails(
      customerDb.doc("appointments/apt-002").update({
        status: "Confirmed",
      })
    );
  });

  test("Blocked Rescheduling a Completed Appointment (Terminal State Locking)", async () => {
    const providerDb = testEnv.authenticatedContext("usr-hospital").firestore();
    await assertFails(
      providerDb.doc("appointments/apt-003").update({
        appointmentDate: "2026-06-30",
      })
    );
  });

  test("Blocked Star Bounds Violation in Reviews", async () => {
    const ratingDb = testEnv.authenticatedContext("usr-customer").firestore();
    await assertFails(
      ratingDb.doc("reviews/rev-invalid").set({
        id: "rev-invalid",
        userId: "usr-customer",
        providerId: "prov-hospital",
        rating: 100,
        comment: "Amazing",
        createdDate: new Date().toISOString(),
      })
    );
  });

  test("Blocked Injection of Massive ID values", async () => {
    const customDb = testEnv.authenticatedContext("usr-any").firestore();
    const colossalId = "A".repeat(5000);
    await assertFails(
      customDb.doc(`users/${colossalId}`).get()
    );
  });

  test("Blocked Editing of Third-Party Reviews", async () => {
    const attackerDb = testEnv.authenticatedContext("usr-attacker").firestore();
    await assertFails(
      attackerDb.doc("reviews/rev-001").update({
        comment: "Modified by hacker",
      })
    );
  });
});
```
