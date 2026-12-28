# Thirteen

Mainly an iOS app where the user writes 13 intentions and picks an end date. Twelve intentions "burn" at evenly-spaced intervals until then, after which the thirteenth is revealed. Everything is stored on the phone. This replicates a winter solstice ritual for users who don't want to physically burn their intentions and would like to use an app instead.

```sh
npm install
npx expo start      # scan the QR code with your phone
npm test            # schedule and burning rules
npm run typecheck
```

- `src/lib/ritual.ts`: when intentions burn, and what happens to ignored ones
- `src/lib/notifications.ts`: the phone's scheduled notifications
- `src/components/burnShader.ts`: the fire
