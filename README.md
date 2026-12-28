# Thirteen

Write 13 intentions and pick an end date. Twelve burn unseen, evenly spaced until then; the thirteenth is revealed and stays with you. No account, no server: everything is stored on the phone.

```sh
npm install
npx expo start      # scan the QR code with your phone
npm test            # schedule and burning rules
npm run typecheck
```

- `src/lib/ritual.ts`: when slips burn, and what happens to ignored ones
- `src/lib/notifications.ts`: the phone's scheduled notifications
- `src/components/burnShader.ts`: the fire
