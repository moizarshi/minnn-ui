# Contributing

Thanks for helping. Minnn UI stays small and quiet on purpose, so the best help is:

- **Bug reports.** Open an issue with what you did, what you expected and what happened. A short screen recording helps a lot.
- **Small fixes.** Typos, accessibility, keyboard support, a broken edge case. Open a pull request with one fix each.
- **Ideas for new pieces.** Open an issue first, so we can talk before you spend time on it.

## How the code is laid out

- `components/minnn` - one file per component, plus its CSS module
- `lib/minnn` - the foundation (tokens), motion presets and small helpers the components share
- `registry.json` - the shadcn registry: which files make up each piece and what each needs
- `web-interactions` - GSAP interactions in React, Vue and plain HTML

## Style

- Every colour, size, radius and timing comes from `foundation.css`. No new hard-coded values.
- Every animation has a reduced motion path.
- Works in light and dark, and with the keyboard.
- Sentences in the UI start with a capital letter and stay short.

## Checking a change

```bash
pnpm install
pnpm build
```

`pnpm build` runs `shadcn build`, which fails if a file in `registry.json` is missing.

By contributing you agree that your contribution is licensed under the MIT license of this repository.
