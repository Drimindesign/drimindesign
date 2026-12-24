# Form emails

Every inquiry (home page and Contact page) and every booked call (Appointment page) is emailed to **drimindesign@gmail.com**. Reply to the email and your reply goes straight to the visitor.

The code is `src/server/email/studio-email.ts`: Nodemailer, signed in to Gmail (`smtp.gmail.com:465`) with an app password. It is the same Gmail login the ShreeRam Milks backend uses.

## The two secrets

| Name | Value |
|---|---|
| `SMTP_USER` | `drimindesign@gmail.com` |
| `SMTP_PASS` | the Gmail app password |

- **This computer:** `.env.local` and `.dev.vars` (both ignored by git; never commit them).
- **Live site:** Worker secrets. Set each once with `npx wrangler secret put SMTP_USER` and `npx wrangler secret put SMTP_PASS`; deploys keep them.

If the app password is revoked or replaced in the Google account, update it here **and** in the ShreeRam Milks backend: both stop sending otherwise.

## If an email doesn't arrive

Look in Spam first. If the form says "Something went wrong on our side", the reason is under **Workers & Pages → drimindesign → Logs** ("Form email failed"). `535` means Gmail refused the app password.

## What isn't covered yet

- **No database.** Your Gmail is the record of every submission. A searchable history needs a database (Cloudflare D1, free tier) behind the same repositories.
- **Double bookings aren't fully prevented.** Taken call slots are remembered per server instance only, so in rare cases two people could book the same slot. D1 with a unique slot fixes that.
