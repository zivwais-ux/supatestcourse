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
- **סרטון רקע לבאנר (לא חובה)**: מעלים קובץ (למשל `assets/video/hero.mp4`) ורושמים את הנתיב ב-`heroVideo` ב-`js/config.js`.
- **מחירים ומשכי טיפול**: `js/config.js` → `services` (משכים משוערים, בלי מחירים).

## SEO
- כתובת האתר הקבועה מופיעה כרגע כ-`https://gilis-scissors.vercel.app`. כשיהיה דומיין, מחליפים אותה ב-`index.html` (canonical, og, JSON-LD), `booking.html`, `robots.txt` ו-`sitemap.xml`.
- נתונים מובנים (JSON-LD): `PetGroomer` (כתובת, שעות, טלפון, שירותים, קישור לקביעת תור), `WebSite`, `FAQPage`. הדירוג והביקורות מגוגל **לא** מסומנים ב-Schema בכוונה: לפי ההנחיות של גוגל אסור לסמן ביקורות שנלקחו מאתר אחר.
- התוכן שנבנה ב-JS (טיפולים, גלריה, ביקורות) מוטמע גם ב-HTML. אחרי שינוי ב-`js/config.js` או בגלריה מריצים: `node tools/prerender.cjs`.
- `admin.html` חסום לסריקה (`robots.txt` + `noindex`).
- כרגע הפריסה ב-Vercel מוגנת ומחזירה `noindex`. לפני העלייה לאוויר: מבטלים את Deployment Protection בפרויקט ומחברים דומיין.

## ביצועים
- כל תמונה קיימת גם כ-WebP בשלושה גדלים (`assets/img/w/`), והדפדפן בוחר את המתאים למסך. אחרי הוספת תמונה: `python3 tools/images.py` ואז `node tools/prerender.cjs`.
- סרטוני הפייסבוק נטענים רק בלחיצה (בבאנר במחשב — רק כשהדפדפן פנוי). אנימציות נעצרות מחוץ למסך, ואזורים מתחת לקפל נבנים רק כשמתקרבים.
- `vercel.json` מגדיר זמני מטמון לתמונות, CSS ו-JS.

## יכולות נוספות
- **ימי חופש**: בניהול, לשונית "ימי חופש" — סגירת יום או טווח ימים. ימים סגורים לא מוצעים ללקוחות (גם לא ב"תור הפנוי הקרוב"). בניהול אפשר עדיין לקבוע בהם תור ידנית. ב-Supabase: טבלת `blocked_days`.
- **ייצוא לאקסל** (לקוחות / תורים) ו**הדפסת לוח היום** ממסך הניהול.
- **מסך הניהול כאפליקציה**: בטלפון של גילי, "הוספה למסך הבית" מ-`admin.html` (קובץ `admin.webmanifest`).
- **עמודים**: `privacy.html`, `accessibility.html`, `404.html` — נבנים ע"י `python3 tools/pages.py`. הנוסח הוא תבנית: כדאי שגילי (ומי שמלווה אותה משפטית) תעבור עליו לפני העלייה לאוויר.
- **סרטוני פייסבוק** נטענים אוטומטית (מושתקים) כשמגיעים לאזור הסרטונים.
