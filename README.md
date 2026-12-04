# Wedding App Portfolio Demo

A self-contained review edition of the Wedding App. It retains the RSVP and interactive seating interfaces and includes a local-only photo booth. Use demo invite code **DEMO01** for both RSVP and seating.

## Run locally

Requires Node.js 20.9+ and npm.

1. Run npm ci (or npm install if using the source without its lockfile).
2. Run npm run dev.
3. Open http://localhost:3000.
4. Run npm test and npm run build to verify.

## Demo boundaries

- Guests, invitation code, event details, seating assignments, and artwork are fictional.
- Requests use local demo endpoints and no production database, admin panel, invitations, or cloud storage.
- The RSVP endpoint validates the response without saving it. Photo previews stay in the current tab and are not uploaded.
- The original guest and seating files, photographs, videos, music, QR codes, configuration, and commit history are not included.

This archive is for private review. It contains no Git metadata; initialize a new repository only if approved for publication.
