# nerd-gym — Agent Instructions

Mobile gym workout tracker built with Expo. Read `../SPEC.md` for full product requirements before implementing features.

## Product Overview

Offline-first React Native app for managing gym workouts. Core goals:

- Create custom workout sheets (fichas) with exercises, reps, weight, and rest time
- Predefined categories: Costa, Braço, Inferior, Peito, Abdômen
- GitHub-style contribution grid (365 days) to visualize training consistency
- Progress charts per workout sheet (weight lifted over time)
- Active workout mode: mark sets complete, rest timer between sets, log weight used
- All data stored locally on device — no internet required

## Tech Stack

| Technology | Version |
|------------|---------|
| Expo SDK | ~56.0.9 |
| React | 19.2.3 |
| React Native | 0.85.3 |
| TypeScript | ~6.0.3 (strict) |
| Expo Router | ~56.2.9 |
| NativeWind | ^5.0.0-preview.4 |
| Tailwind CSS | ^4.3.0 |
| react-native-css | ^3.0.7 |
| Reanimated | 4.3.1 |
| Gesture Handler | ~2.31.1 |

**Expo experiments enabled:** typed routes, React Compiler.

**Docs:** Always consult versioned Expo docs before writing code:
https://docs.expo.dev/versions/v56.0.0/

## Project Structure

```
nerd-gym/
├── src/
│   ├── app/           # Expo Router file-based routes
│   ├── components/    # Reusable UI components
│   ├── constants/     # Theme, colors, spacing
│   ├── hooks/         # Custom hooks
│   └── tw/            # Tailwind/NativeWind styled primitives
├── assets/            # Images, icons, fonts
├── src/global.css     # Tailwind v4 theme and base styles
├── app.json           # Expo config
├── metro.config.js    # NativeWind metro integration
└── tsconfig.json      # Path aliases: @/* → src/*, @/assets/* → assets/*
```

## Commands

```bash
npm start          # Expo dev server
npm run android    # Run on Android
npm run ios        # Run on iOS
npm run web        # Run on web
npm run lint       # Expo lint
```

## Styling Conventions

- Use **NativeWind v5 + Tailwind CSS v4** via `src/tw/` primitives (`View`, `Text`, `Pressable`, `ScrollView`, `Link`, etc.)
- Import styled components from `@/tw` — do not use raw `react-native` components with `className` directly
- Global theme tokens live in `src/global.css` (`@theme` layer)
- Theme colors and spacing constants in `src/constants/theme.ts`
- Use `clsx` + `tailwind-merge` when composing class names

## Code Conventions

- **TypeScript strict mode** — no `any`, prefer explicit types
- **Functional components** with hooks; extract reusable logic into `src/hooks/`
- **Path aliases:** `@/components/...`, `@/hooks/...`, `@/constants/...`
- **Expo Router** for navigation — routes in `src/app/`
- **Early returns** over nested conditionals; max 2 levels of indentation
- **Small, focused functions** — single responsibility, ~20–30 lines max
- Keep changes minimal and scoped to the task

## Platform Notes

- Supports iOS, Android, and web (static output)
- Use `Platform.select` or `process.env.EXPO_OS` for platform-specific code
- `.web.tsx` suffix for web-only component variants when needed
- Dark/light mode via `useColorScheme` and `ThemeProvider` from expo-router

## Feature Implementation Guide

When building features from `SPEC.md`, prioritize:

1. **Local persistence** — use on-device storage (SQLite or AsyncStorage) for workout data
2. **Workout sheets** — CRUD for fichas with named exercises, categories, reps, weight, rest time
3. **Active session** — sequential exercise flow, set completion, rest countdown timer
4. **Progress tracking** — contribution heatmap + per-sheet weight evolution charts
5. **Offline-first** — all core flows must work without network

## Verification

- Run `npm run lint` after code changes
- Test on at least one native platform (iOS or Android) for RN-specific features
- Confirm TypeScript compiles with no errors (`npx tsc --noEmit`)
