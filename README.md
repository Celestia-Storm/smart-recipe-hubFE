# Smart Recipe Hub

A modern Angular + Bootstrap 5 multimedia recipe system that connects to Azure Logic Apps HTTP endpoints.

## Requirements

- Node.js 20+
- Angular CLI 20+

## Quick start

```bash
npm install
npm start
```

Open `http://localhost:4200/`.

## Environment configuration

Set your Logic Apps endpoints in `src/environments/environment.ts` (and optionally in
`src/environments/environment.production.ts` for production builds).

```ts
export const environment = {
  production: false,
  RECIPE_LIST_URL: '',
  RECIPE_CREATE_URL: '',
  RECIPE_GET_URL: '',
  RECIPE_UPDATE_URL: '',
  RECIPE_DELETE_URL: '',
  MEDIA_LIST_BY_RECIPE_URL: '',
  MEDIA_UPLOAD_URL: '',
  MEDIA_GET_URL: '',
  MEDIA_DELETE_URL: '',
  THUMBNAIL_BASE_URL: '',
  RAW_MEDIA_BASE_URL: ''
};
```

Notes:
- Each Logic Apps URL already includes query params (`?api-version=...&sig=...`). Any extra params are appended with `&`.
- `THUMBNAIL_BASE_URL` should point to the blob container with generated thumbnails.
- `RAW_MEDIA_BASE_URL` should point to the blob container for original media files.

## Commands

```bash
npm start
npm run build
```

Build output is in `dist/smart-recipe-hub`.

## Deploy to Azure Static Web Apps

- Configure build command: `npm run build`
- Output folder: `dist/smart-recipe-hub`
- Ensure `environment.production.ts` is filled with production endpoints.
