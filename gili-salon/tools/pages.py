"""בונה את העמודים המשניים (פרטיות, נגישות, 404) על אותה תבנית.
הרצה: python3 tools/pages.py"""
import os

ROOT = os.path.join(os.path.dirname(__file__), '..')
SITE = 'https://gilis-scissors.vercel.app/'
FONT = 'https://fonts.googleapis.com/css2?family=Rubik:wght@300;400;500;600;700&display=swap'


def page(file, title, desc, body, robots='index, follow', canonical=True):
    html = f'''<!doctype html>
<html lang="he" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{title} | המספריים של גילי</title>
  <meta name="description" content="{desc}">
  <meta name="robots" content="{robots}">
  {f'<link rel="canonical" href="{SITE}{file}">' if canonical else ''}
  <meta name="theme-color" content="#0A1A2F">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="{FONT}" rel="stylesheet" media="print" onload="this.media='all'">
  <link rel="stylesheet" href="/css/styles.css">
</head>
<body class="inner page-doc">
<header class="site-header">
  <div class="wrap bar">
    <a class="brand" href="/index.html"><img src="/assets/brand/logo-navy-bold.webp" alt="המספריים של גילי" width="102" height="48"></a>
    <a class="btn btn-book btn-sm" href="/booking.html">קביעת תור</a>
  </div>
</header>
<main class="doc wrap">
{body}
</main>
<footer class="doc-foot wrap">
  <a href="/index.html">דף הבית</a><a href="/booking.html">קביעת תור</a><a href="/privacy.html">מדיניות פרטיות</a><a href="/accessibility.html">הצהרת נגישות</a>
  <span>© 2026 המספריים של גילי · עמק החולה 32, מרכז שרבט, מודיעין · <a href="tel:0526717724" dir="ltr">052-6717724</a></span>
</footer>
<script src="/js/config.js"></script><script src="/js/db.js"></script><script src="/js/common.js"></script><script src="/js/dogart.js"></script>
</body>
</html>
'''
    open(os.path.join(ROOT, file), 'w', encoding='utf-8').write(html)
    print(file)


page('privacy.html', 'מדיניות פרטיות', 'מדיניות הפרטיות של המספריים של גילי: איזה מידע נאסף בקביעת תור, למה הוא משמש ואיך אפשר לעיין בו או למחוק אותו.', '''
<article class="doc-body">
  <h1>מדיניות פרטיות</h1>
  <p class="doc-meta">עודכן לאחרונה: דצמבר 2026</p>
  <p>המספריים של גילי ("המספרה") מכבדת את פרטיותך. כאן מוסבר איזה מידע נאסף כשקובעים תור באתר, למה הוא משמש ומה הזכויות שלך.</p>
  <h2>איזה מידע נאסף</h2>
  <ul>
    <li>שם מלא ומספר טלפון נייד.</li>
    <li>שם החיה, סוג (כלב או חתול) וגזע, אם מסרת.</li>
    <li>הטיפול, היום והשעה שבחרת, והערות שכתבת לגילי.</li>
  </ul>
  <p>האתר לא מבקש מידע נוסף, לא אוסף פרטי תשלום ולא משתמש בעוגיות פרסום.</p>
  <h2>למה המידע משמש</h2>
  <ul>
    <li>קביעת התור וניהולו.</li>
    <li>שליחת הודעת SMS לאישור התור ותזכורת ביום שלפניו, אם אישרת זאת.</li>
    <li>יצירת קשר במקרה של שינוי או ביטול.</li>
    <li>שמירת היסטוריית טיפולים והערות, כדי שגילי תדע מה מתאים לחיה שלך בביקור הבא.</li>
  </ul>
  <h2>עם מי המידע משותף</h2>
  <p>המידע לא נמכר ולא מועבר לגורמים אחרים לצורכי שיווק. הוא נשמר אצל ספקי שירות שמפעילים את האתר: שירות אחסון הנתונים, וספק ה-SMS לצורך שליחת ההודעות בלבד.</p>
  <h2>כמה זמן המידע נשמר</h2>
  <p>המידע נשמר כל עוד את/ה לקוח/ה של המספרה, או עד שתבקש/י למחוק אותו.</p>
  <h2>הזכויות שלך</h2>
  <p>אפשר לבקש לעיין במידע שנשמר עליך, לתקן אותו או למחוק אותו, וגם להפסיק לקבל הודעות SMS. פנו אלינו בטלפון <a href="tel:0526717724" dir="ltr">052-6717724</a> או <a data-wa href="#">בוואטסאפ</a>.</p>
  <h2>יצירת קשר</h2>
  <p>המספריים של גילי, עמק החולה 32, מרכז שרבט, מודיעין־מכבים־רעות. טלפון: <a href="tel:0526717724" dir="ltr">052-6717724</a>.</p>
</article>''')

page('accessibility.html', 'הצהרת נגישות', 'הצהרת הנגישות של אתר המספריים של גילי: מה נעשה כדי שהאתר יהיה נגיש, ואיך פונים אם משהו לא עובד.', '''
<article class="doc-body">
  <h1>הצהרת נגישות</h1>
  <p class="doc-meta">עודכן לאחרונה: דצמבר 2026</p>
  <p>חשוב לנו שכל אחד ואחת יוכלו לקבוע תור ולהתרשם מהעבודות שלנו, בלי קשר למגבלה. האתר נבנה בהתאם להנחיות הנגישות לתכני אינטרנט (WCAG 2.0) ברמה AA, שעליהן מבוסס התקן הישראלי 5568.</p>
  <h2>מה עשינו באתר</h2>
  <ul>
    <li>ניווט מלא במקלדת, עם סימון ברור של הרכיב שבפוקוס, וקישור "דלג לתוכן" בראש העמוד.</li>
    <li>טקסט חלופי לכל התמונות, ותיאור לכל כפתור שיש בו רק אייקון.</li>
    <li>ניגודיות צבעים גבוהה, וטקסט שאפשר להגדיל בדפדפן בלי לשבור את העמוד.</li>
    <li>מבנה כותרות מסודר, ושדות טופס עם תוויות והודעות שגיאה ברורות.</li>
    <li>מי שהגדיר במכשיר "הפחתת תנועה" יראה את האתר בלי אנימציות.</li>
    <li>האתר מותאם לטלפון, לטאבלט ולמחשב.</li>
  </ul>
  <h2>מגבלות ידועות</h2>
  <p>הסרטונים מעמוד הפייסבוק והמפה של גוגל מוטמעים משירותים חיצוניים, ורמת הנגישות שלהם תלויה בספקים האלה. אם משהו מהם לא נגיש לך, נשמח לעזור בטלפון.</p>
  <h2>נגישות המספרה</h2>
  <p>המספרה נמצאת בקומת הקרקע (התחתונה) של מרכז שרבט, עמק החולה 32, מודיעין. לפרטים על הגעה ונגישות במקום, התקשרו אלינו לפני הביקור.</p>
  <h2>נתקלתם בבעיה?</h2>
  <p>אם משהו באתר לא נגיש או לא עובד, נשמח לשמוע ולתקן. אפשר גם לקבוע תור ישירות בטלפון.</p>
  <p><b>רכזת נגישות:</b> גילי רן לוי · טלפון <a href="tel:0526717724" dir="ltr">052-6717724</a> · <a data-wa href="#">וואטסאפ</a></p>
</article>''')

page('404.html', 'העמוד לא נמצא', 'העמוד שחיפשתם לא נמצא.', '''
<section class="nf">
  <div class="nf-art" data-groom="groom" aria-hidden="true"></div>
  <h1>אופס, העמוד הזה ברח לטיול</h1>
  <p>אולי הקישור השתנה. אפשר לחזור לדף הבית או לקבוע תור ישר מכאן.</p>
  <div class="nf-actions"><a class="btn btn-book btn-lg" href="/booking.html">קביעת תור</a><a class="btn btn-outline btn-lg" href="/index.html">לדף הבית</a></div>
</section>''', robots='noindex', canonical=False)
