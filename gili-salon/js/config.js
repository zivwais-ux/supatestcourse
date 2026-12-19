/* ============================================================
   המספריים של גילי — הגדרות האתר
   כאן משנים פרטי עסק, שירותים, שעות ופרטי חיבור ל-Supabase.
   ============================================================ */
window.GILI_CONFIG = {
  business: {
    name: 'המספריים של גילי',
    tagline: 'מספרת כלבים וחתולים · מודיעין',
    phone: '0526717724',
    phoneDisplay: '052-6717724',
    whatsapp: '972526717724',
    address: 'עמק החולה 32, מרכז שרבט, מודיעין־מכבים־רעות',
    addressNote: 'קומת קרקע / תחתונה',
    facebook: 'https://www.facebook.com/p/%D7%94%D7%9E%D7%A1%D7%A4%D7%A8%D7%99%D7%99%D7%9D-%D7%A9%D7%9C-%D7%92%D7%99%D7%9C%D7%99-%D7%9E%D7%A1%D7%A4%D7%A8%D7%AA-%D7%9B%D7%9C%D7%91%D7%99%D7%9D-%D7%95%D7%97%D7%AA%D7%95%D7%9C%D7%99%D7%9D-100084358398853/',
    instagram: 'https://www.instagram.com/gilis_scissors/',
    easy: 'https://easy.co.il/page/27565105',
    modiinapp: 'https://modiinapp.com/he/page/8017/%D7%94%D7%9E%D7%A1%D7%A4%D7%A8%D7%99%D7%99%D7%9D-%D7%A9%D7%9C-%D7%92%D7%99%D7%9C%D7%99',
    rating: 5,
    ratingCount: 16
  },

  /* שעות פעילות: 0 = ראשון ... 6 = שבת. שישי ושבת סגור */
  booking: {
    openDays: [0, 1, 2, 3, 4],
    open: '07:30',
    close: '18:00',
    stepMinutes: 30,       // רזולוציית הצעת השעות
    daysAhead: 28,         // כמה ימים קדימה אפשר לקבוע
    minNoticeHours: 2,     // הזמנה מינימלית מראש
    simultaneous: 1        // כמה תורים במקביל (מספר עמדות עבודה)
  },

  /* משכי הטיפול הם הערכה ראשונית — גילי תעדכן לפי הצורך */
  services: [
    { id: 'dog-full',   pet: 'dog', name: 'תספורת וטיפוח מלא לכלב', duration: 90,  icon: 'scissors', desc: 'רחצה, ייבוש, תספורת לפי גזע וסגנון, גזירת ציפורניים וניקוי אוזניים.' },
    { id: 'dog-bath',   pet: 'dog', name: 'רחצה, ייבוש והברשה',       duration: 60,  icon: 'bath',     desc: 'רחצה עדינה עם שמפו איכותי, ייבוש והברשה יסודית, בלי תספורת.' },
    { id: 'dog-deshed', pet: 'dog', name: 'דילול והפחתת נשירה',       duration: 90,  icon: 'comb',     desc: 'טיפול ייעודי לפרווה עבה: הסרת תת־פרווה ופחות שיער על הספה.' },
    { id: 'dog-season', pet: 'dog', name: 'תספורת עונתית',            duration: 90,  icon: 'sun',      desc: 'קיצור וקירור לקיץ, חימום וצורה מסודרת לחורף.' },
    { id: 'dog-show',   pet: 'dog', name: 'הכנה לתערוכה',             duration: 150, icon: 'star',     desc: 'עבודת קטנה ומדויקת לפי תקן הגזע, למראה שמנצח על הרינג.' },
    { id: 'cat-groom',  pet: 'cat', name: 'טיפוח וגזירה לחתולים',     duration: 60,  icon: 'cat',      desc: 'טיפול רגוע וסבלני לחתולים: פתיחת קשרים, גזירה והברשה.' }
  ],


  /* ביקורות אמיתיות מגוגל — מעתיקים מ-Google Maps כמו שהן, בלי לערוך.
     דוגמה לפריט: { name: 'שם הכותב', stars: 5, when: 'לפני חודש', text: 'הטקסט המלא של הביקורת' }
     כל עוד הרשימה ריקה, מוצג רק סיכום הדירוג וקישור לביקורות בגוגל. */
  reviews: [
    { name: 'ליאור רן', stars: 5, when: 'לפני 6 חודשים', text: 'שוגי שלי הקטנה תמיד שמחה להגיע לגילי ואת זה לא חווינו בשום מספרה אחרת! התוצאה מדהימה והידיעה שדוגי בידיים טובות ושכיף לה עושה לנו שקט בלב ❤️ ממליצה בחום' },
    { name: 'Yana Foigelman', stars: 5, when: 'לפני 6 חודשים', text: 'הכלבה שלי אסקית הגיעה לגילי עם מלא פרווה פנימית. גילי עשתה עבודה מדהימה עם השקעה מטורפת ועדינות. הכלבה יצאה משם רעננה, נקייה ומטופחת במחיר מדהים שעוד לא נתקלתי בו למספרה שעושה דילול לאסקים. ממליצה מאוד' },
    { name: 'מאי הרמן', stars: 5, when: 'לפני 6 חודשים', text: 'הפודלית שלי אצל גילי כבר תקופה ממושכת, מאוד מרוצה. יש לה ידי זהב ויחס אישי מדהים גם לכלבים וגם לבעלים🫶' },
    { name: 'בן אינהורן', stars: 5, when: 'לפני 4 חודשים', text: 'מחיר מצוין. ממליץ בחום המלטזית שלי אוהבת את גילי ונהנית מאוד להגיע ובנוסף יוצאת מטופחת ומסודרת בכל פעם…' },
    { name: 'Ben Einhorn', stars: 5, when: 'לפני 6 חודשים', text: 'שירות ומקצועיות, נעימים לכלבים ואנושיים. ממליץ בחום' },
    { name: 'Dorit Glisko Glisko', stars: 5, when: 'לפני 6 חודשים', text: 'אלופה!! ממש טובה לכלבים ומוכשרת!!' },
    { name: 'אביב שי קלדרון', stars: 5, when: 'לפני 6 חודשים', text: 'שירות מהמם!! גילי מקסימה' },
    { name: 'Omer Shitrit', stars: 5, when: 'לפני 6 חודשים', text: 'אלופה , ספרית מיקצועית !!' },
    { name: 'maya shulman', stars: 5, when: 'לפני 6 חודשים', text: 'מעולה! מומלץ בחום!' },
    { name: 'חביבה גליסקו', stars: 5, when: 'לפני 6 חודשים', text: 'ממליצה על גילי מאוד' },
    { name: 'ברכה רן', stars: 5, when: 'לפני 6 חודשים', text: 'אלופה' }
  ],

  /* סרטון רקע לבאנר (לא חובה): למשל 'assets/video/hero.mp4'. ריק = מצגת התמונות */
  heroVideo: '',

  /* סרטונים מעמוד הפייסבוק של גילי (מוטמעים באתר) */
  /* מצגת "גילי בפעולה": תמונות מהגלריה ופריימים מהסרטונים של גילי */
  showSlides: [
    { img: 'assets/img/reel/s1.webp', blur: 'assets/img/blur/s1.jpg', title: 'מתחילים ברחצה', text: 'שמפו עדין ושטיפה יסודית' },
    { img: 'assets/img/w/aussie-1200.webp', blur: 'assets/img/blur/aussie.jpg', title: 'רועה אוסטרלי', text: 'רחצה, דילול והברשה', pos: '45% 35%' },
    { img: 'assets/img/reel/s3.webp', blur: 'assets/img/blur/s3.jpg', title: 'עבודה על הפרווה', text: 'מברשת, מספריים והרבה סבלנות' },
    { img: 'assets/img/w/red-after-800.webp', blur: 'assets/img/blur/red-after.jpg', title: 'פודל טוי אחרי תספורת', text: 'עגול, רך ומסודר' },
    { img: 'assets/img/reel/s5.webp', blur: 'assets/img/blur/s5.jpg', title: 'שיצו עם בנדנה', text: 'מוכן לחזור הביתה' },
    { img: 'assets/img/w/cat-gray-800.webp', blur: 'assets/img/blur/cat-gray.jpg', title: 'גם חתולים', text: 'בריטי כחול אחרי טיפוח' },
    { img: 'assets/img/w/duo-after-800.webp', blur: 'assets/img/blur/duo-after.jpg', title: 'ביישון ופודל', text: 'שניים באותו ביקור' },
    { img: 'assets/img/reel/s8.webp', blur: 'assets/img/blur/s8.jpg', title: 'בדרך הביתה', text: 'עם פפיון תכלת וזנב מכשכש' },
    { img: 'assets/img/w/shih-tzu-800.webp', blur: 'assets/img/blur/shih-tzu.jpg', title: 'שיצו עם קוקו', text: 'טיפוח ועיצוב פרווה ארוכה' },
    { img: 'assets/img/reel/s7.webp', blur: 'assets/img/blur/s7.jpg', title: 'יוצאים מהמספרה', text: 'נקי, רענן ומאושר' }
  ],

  /* תבניות הודעות SMS (אותן תבניות משמשות את פונקציית ה-Edge ב-Supabase) */
  sms: {
    confirmation: 'שלום {owner}! התור של {pet} במספריים של גילי נקבע בהצלחה ל{day} {date} בשעה {time}. כתובת: עמק החולה 32, מרכז שרבט, מודיעין. לשינוי או ביטול: 052-6717724',
    reminder: 'תזכורת: מחר, {day} {date} בשעה {time}, התור של {pet} במספריים של גילי (עמק החולה 32, מודיעין). נתראה! לשינוי: 052-6717724'
  },

  /* ------------------------------------------------------------
     חיבור Supabase — כשמשאירים ריק האתר עובד במצב הדגמה (localStorage).
     לאחר יצירת הפרויקט ממלאים כאן את הכתובת והמפתח הציבורי (anon).
     ------------------------------------------------------------ */
  supabase: {
    url: '',      // לדוגמה: https://xxxxxxxx.supabase.co
    anonKey: ''   // המפתח הציבורי (anon / publishable)
  },

  /* קוד כניסה למסך הניהול — למצב הדגמה בלבד. בייצור משתמשים ב-Supabase Auth */
  demoAdminPin: '1234'
};
