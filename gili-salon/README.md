# המספריים של גילי — אתר תדמית, ניהול לקוחות וקביעת תורים

אתר סטטי מלא (HTML/CSS/JS, בלי build) בעברית RTL. נמצא בתיקייה `gili-salon/`.

## הרצה
```bash
cd gili-salon && python3 -m http.server 8080   # ואז http://localhost:8080
```
- `index.html` — אתר התדמית (באנר, שירותים, גלריית לפני/אחרי, אודות, מיקום)
- `booking.html` — אשף קביעת תור (שירות → מועד → פרטים → אישור + קובץ יומן)
- `admin.html` — ניהול תורים ולקוחות ויומן SMS (במצב הדגמה: קוד `1234`)

## מצב הדגמה (MVP)
כל עוד `js/config.js` → `supabase.url` ריק, התורים נשמרים ב-localStorage ו-SMS מדומה (מוצג בעמוד האישור וביומן SMS בניהול).

## חיבור Supabase (לא נוצר פרויקט עדיין)
1. צרו פרויקט, והריצו את `supabase/schema.sql` ב-SQL Editor.
2. מלאו `supabase.url` ו-`supabase.anonKey` ב-`js/config.js`.
3. צרו משתמש ב-Auth עבור גילי והוסיפו אותו לטבלת `staff` (`insert into staff values ('<user-id>')`).
4. האתר עובד מול שני RPC בלבד (`get_booked_ranges`, `create_appointment`) — הציבור לא ניגש לטבלאות. בדיקות זמינות/חפיפה מתבצעות גם בצד השרת.

## SMS (אישור מיידי + תזכורת יום לפני)
```bash
supabase functions deploy send-sms send-reminders
supabase secrets set SMS_PROVIDER=twilio SMS_FROM=... TWILIO_ACCOUNT_SID=... TWILIO_AUTH_TOKEN=...
```
- אישור: Database Webhook / טריגר על INSERT ב-`appointments` → `send-sms` (מוכן בהערות ב-`schema.sql`).
- תזכורת: `pg_cron` יומי → `send-reminders` → שולח לכל תורי מחר (מוכן בהערות ב-`schema.sql`).
- ספק ישראלי (019, InforU, SMS4Free…): `SMS_PROVIDER=http` והתאמת גוף הבקשה ב-`send-sms/index.ts`.

## תוכן ומדיה
- **תמונות**: `assets/img/` (תמונות אמיתיות מהמספרה, כולל זוגות לפני/אחרי). הגלריה מוגדרת ב-`js/gallery.js`.
- **לוגו**: `assets/brand/` — גרסה לבנה וכחולה, עם ובלי מספר טלפון, וגרסה מודגשת לכותרת.
- **איור הכלב המונפש**: `js/dogart.js` (קו אחד בסגנון הלוגו), מוצג בעמוד הבית, בקביעת התור ובניהול.
- **סרטונים**: סרטוני הפייסבוק מוטמעים מתוך `reels` ב-`js/config.js` (בטלפון שבבאנר ובאזור "גילי בפעולה").
- **סרטון רקע לבאנר (לא חובה)**: קובץ `assets/video/hero.mp4` יחליף אוטומטית את מצגת התמונות ברקע.
- **מחירים ומשכי טיפול**: `js/config.js` → `services` (משכים משוערים, בלי מחירים).
