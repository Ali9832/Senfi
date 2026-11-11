# Senfi Dorm Module

ماژول مدیریت خوابگاه Senfi شامل APIهای Next.js، Prisma و رابط کاربری منتقل‌شده از Senfiman است.

## نیازمندی‌ها

- Node.js 20 یا جدیدتر
- PostgreSQL
- npm

## راه‌اندازی

```bash
npm install
cp .env.example .env.local
npm run db:generate
npm run dev
```

سپس به آدرس `http://localhost:3000` بروید.

## دستورات اصلی

```bash
npm run typecheck
npm run build
npm run db:generate
```

## APIهای اصلی

- `GET /api/buildings?kind=dorm`
- `GET /api/dorms/:buildingId/rooms`
- `POST /api/dorms/:buildingId/rooms`
- `GET /api/dorms/:buildingId/rooms/:roomId/inspections`
- `GET/PATCH /api/profile/me`
- `POST /api/qc/inspections`

## امنیت

فایل `.env.local` را commit نکنید. قبل از production حتماً `JWT_SECRET` و `DATABASE_URL` واقعی و امن تنظیم شوند.
