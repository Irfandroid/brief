# Brief

A four-step project brief: project, scope, contact, review. Each step validates before moving on, the draft survives a reload, and the success state says plainly that nothing was sent.

Live demo: https://irfandroid.github.io/demos/brief/

## Stack

React 19, TypeScript, Vite, Tailwind CSS 4, Phosphor icons.

## Run

```bash
npm install
npm run dev
npm run build
```

## Notes

- No backend. Submit only shows a local success state.
- Draft stored in `localStorage` under `brief-draft-v1`.
- Errors use `aria-invalid`, an error summary, and focus to the first invalid field.
- Review rows jump back to the step that owns the answer.
