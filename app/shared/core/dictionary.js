// Egyptian Arabic display catalog. Source strings stay stable for search and backups.
const catalog = new Map()
function add(lines) {
  for (const pair of lines.trim().split('\n')) {
    const [key, value] = pair.split('|')
    if (!value) throw Error('Missing translation for ' + key)
    catalog.set(key, value)
  }
}
add(`
Study path|خطة المذاكرة
Library|المكتبة
Saved|المحفوظات
Progress|تقدّمي
Search library|دوّر في المكتبة
Beginner|مبتدئ
Elementary|بعد المبتدئ
Study days|أيام المذاكرة
Scheduled days complete|خلّصت كل أيام الخطة
Review your skills|راجع مهاراتك
Days complete|الأيام اللي خلّصتها
Continue|كمّل
Final review|المراجعة النهائية
Start here|ابدأ من هنا
Study guides|دليل المذاكرة
Skills & exams|المهارات والامتحانات
Study weeks|أسابيع المذاكرة
Week|الأسبوع
Quick practice|تدريب سريع
Optional review|مراجعة اختيارية
Plan & resources|الخطة والمصادر
Skills & review|المهارات والمراجعة
Complete|خلص
In progress|لسه بتذاكر
Foundations|التأسيس
Learn|اتعلّم
Practise|اتدرّب
Day complete|خلّصت اليوم
Before your first lesson|قبل أول درس
How to learn German|إزاي تتعلّم ألماني؟
Improve your German|إزاي تقوّي الألماني بتاعك؟
How to use the cards|إزاي تستخدم الكروت؟
updated links|روابط محدّثة
original|النسخة الأصلية
Arabic|عربي
German|ألماني
Start with Foundations parts 1 and 2, then begin Lesson 1.|ابدأ بجزئين التأسيس، وبعدهم ادخل على الدرس الأول.
Start with Lesson 1, review vocabulary and grammar, then listen to each track four times.|ابدأ بالدرس الأول، راجع الكلمات والقواعد، وبعدين اسمع كل تسجيل أربع مرات.
View week 1|شوف الأسبوع الأول
More guides & course files|أدلّة وملفات تانية للكورس
All course references|كل مراجع الكورس
Course references|مراجع الكورس
Books|كتب
Vocabulary books|كتب الكلمات
All|الكل
Files|ملفات
Videos|فيديوهات
Playlists|قوائم تشغيل
Links|روابط
Telegram|تيليجرام
Studied|ذاكرته
Search titles, text and sources|دوّر في العناوين والنصوص والمصادر
Search|بحث
Level|المستوى
File type|نوع الملف
Activity|النشاط
All levels|كل المستويات
All types|كل الأنواع
All activities|كل الأنشطة
Other|تاني
Watch|اتفرّج
Read|اقرأ
Listen|اسمع
Speak|اتكلّم
Audio|صوت
Video|فيديو
Document|مستند
Link|رابط
Post|منشور
Playlist|قائمة تشغيل
Clear filters|امسح الفلاتر
Show more|اعرض أكتر
Use the bookmark beside any resource to save it here.|دوس على علامة الحفظ جنب أي مادة عشان تلاقيها هنا.
No matches. Try clearing a filter.|مفيش نتايج. جرّب تشيل فلتر.
Open separately|افتح في صفحة لوحدها
Download|نزّل
Remove from saved|شيل من المحفوظات
Save|احفظ
Speaking practice|تدريب على الكلام
Answer aloud, then compare your answer with the example.|جاوب بصوت عالي، وبعدين قارن إجابتك بالمثال.
Example answer|مثال للإجابة
Related teaching guide|دليل المدرّس
Listen to the lesson audio|اسمع تسجيلات الدرس
Playback unavailable. Download this file to open it locally.|التشغيل مش متاح. نزّل الملف وافتحه على جهازك.
Download this file to open it in a compatible app.|نزّل الملف وافتحه في برنامج مناسب.
Startbereit conversations|محادثات Startbereit
Study plan|خطة المذاكرة
Switch activity|غيّر النشاط
Lesson activities|أنشطة الدرس
Previous|اللي فات
Next|اللي جاي
Repeat|كرّر
Playback speed|سرعة التشغيل
All 60 Startbereit recordings|كل تسجيلات Startbereit الـ٦٠
Read along|اقرأ وإنت بتسمع
Transcript|نص التسجيل
Full plan|الخطة كاملة
Week 1 schedule|جدول الأسبوع الأول
Lesson complete|خلّصت الدرس
Mark whole lesson complete|سجّل إنك خلّصت الدرس كله
Lesson|الدرس
Workbook|كتاب التمارين
Vocabulary|الكلمات
Listening|الاستماع
Speaking|الكلام
Flashcards|كروت المراجعة
Writing|الكتابة
Grammar|القواعد
Review|مراجعة
Conversation|محادثة
Film|فيلم
Film questions|أسئلة الفيلم
Test|اختبار
Notes|ملاحظات
Vocabulary review|مراجعة الكلمات
Recall each word before opening the cards.|حاول تفتكر كل كلمة قبل ما تفتح الكروت.
Next review|المراجعة الجاية
No reviews due.|مفيش مراجعة مطلوبة دلوقتي.
After you check off vocabulary, review it on days 1, 3, 7, 14 and 30. One review covers missed dates.|بعد ما تخلّص الكلمات، راجعها بعد يوم و٣ و٧ و١٤ و٣٠ يوم. مراجعة واحدة بتغطّي المواعيد اللي فاتتك.
Later|بعدين
Done|خلصت
Difficult words|كلمات صعبة
Corrections|التصحيحات
Edit in day|عدّل في صفحة اليوم
Save words, corrections or writing on any study day to see them here.|سجّل كلماتك وتصحيحاتك وكتابتك في أي يوم وهتلاقيهم هنا.
Optional|اختياري
Unfinished assignments|اللي لسه مخلصتوش
All required tasks for the week are complete.|خلّصت كل المطلوب منك الأسبوع ده.
Optional reading|قراءة اختيارية
Compare your answer|قارن إجابتك
Reading complete|خلّصت القراءة
Extra review|مراجعة زيادة
Browse course references|شوف مراجع الكورس
Today’s steps|خطوات النهارده
Frau Hend’s plan|خطة مس هند
Open each step and choose Done & continue when you finish.|افتح كل خطوة بالترتيب، ولما تخلّص دوس «خلصت، كمّل».
Extra practice|تدريب زيادة
Try from memory|جرّب من غير ما تبص
Your response|إجابتك
Write in German…|اكتب بالألماني…
I practised without looking|اتدرّبت من غير ما أبص
Check after trying|راجع بعد ما تجرّب
More lesson resources|مصادر تانية للدرس
My notebook|كشكولي
Saved in this browser|محفوظ في المتصفّح ده
Included in exports|بيتحفظ في النسخة الاحتياطية
Lesson resources|مصادر الدرس
All lesson activities|كل أنشطة الدرس
Skills, mock exams & films|مهارات وامتحانات تجريبية وأفلام
Time guide|الوقت المتوقع
Required|المطلوب
Frau Hend suggests three hours per day. Split the steps into shorter sessions if that works better for you.|مس هند بتنصح بثلاث ساعات في اليوم. قسّم الخطوات على فترات أقصر لو ده أنسب لك.
Mistakes & corrections|الأخطاء وتصحيحها
What did you change and why?|غيّرت إيه وليه؟
German word, meaning and example…|الكلمة بالألماني ومعناها ومثال…
Reinforce|ثبّت اللي اتعلّمته
Required tasks complete|خلّصت المطلوب
Finish required tasks|سجّل إنك خلّصت المطلوب
Day summary & optional practice|ملخّص اليوم وتدريب اختياري
Done & continue|خلصت، كمّل
Count a pass|احسب مرّة
Write what you hear|اكتب اللي بتسمعه
My dictation|الإملاء بتاعي
Write one sentence. Check it against the transcript below.|اكتب جملة وقارنها بالنص اللي تحت.
Listen for the main idea|اسمع عشان تفهم الفكرة
Catch key words|ركّز على الكلمات المهمة
Repeat each sentence|كرّر كل جملة
Write and check|اكتب وراجع
Four passes complete|سمعت أربع مرات
AI-created practice|تدريب بالذكاء الاصطناعي
Foundation practice|تدريبات التأسيس
Flashcards & grammar|كروت وقواعد
Speak, write & check your skills|اتكلّم واكتب وقيّم مهاراتك
A1 checklist|قائمة مهارات A1
A1 study path|خطة مذاكرة A1
Practice complete|خلّصت التدريب
No reviews due|مفيش مراجعة دلوقتي
Items marked for practice are ready in your review queue.|اللي محتاج تتدرّب عليه موجود في قائمة المراجعة.
Your next reviews will appear on the study path.|هتلاقي المراجعات الجاية في خطة المذاكرة.
Go back|ارجع
Next day|اليوم اللي جاي
Try it without notes before you decide.|جرّب من غير ما تبص على ملاحظاتك قبل ما تقرّر.
Say it in German before revealing the word.|قولها بالألماني قبل ما تشوف الكلمة.
Choose the correct answer.|اختار الإجابة الصح.
Answer in German out loud.|جاوب بالألماني بصوت عالي.
Write in German, then compare with the example.|اكتب بالألماني وبعدين قارن بالمثال.
About this exercise|عن التمرين ده
Original checklist|القائمة الأصلية
Publisher’s PDF flashcards|كروت الناشر بصيغة PDF
Related handbook|مرجع القواعد
Related lesson material|مادة مرتبطة بالدرس
Lesson notes|ملاحظات الدرس
Practise again|اتدرّب تاني
I can do this|بعرف أعمل ده
Got it|عرفتها
Try again later|جرّب تاني بعدين
Correct|صح
Save for review & continue|احفظ للمراجعة وكمّل
Reveal German|ورّيني الكلمة بالألماني
See a sample answer|شوف مثال للإجابة
Self-check adapted from Frau Hend’s A1 checklist, pp. 17–18.|تقييم ذاتي من قائمة مس هند لمستوى A1، ص ١٧–١٨.
The German term appears in the linked material. The Arabic cue and this drill were created for the app.|الكلمة الألماني موجودة في المصدر. المعنى بالعربي والتمرين معمولين للتطبيق.
Extra word chosen for this topic. The exact term was not verified in the lesson sheets.|كلمة إضافية للموضوع ده. وجودها بنفس الصيغة في ورق الدرس مش مؤكّد.
The question, choices and explanation were written for this topic. The lesson material is for reference.|السؤال والاختيارات والشرح معمولين للموضوع ده. ارجع لمادة الدرس للمراجعة.
The prompt and sample answer were written for this topic. Compare your own answer with the example.|المطلوب ومثال الإجابة معمولين للموضوع ده. قارن إجابتك بالمثال.
`)
add(`
Watch Foundations|اتفرّج على التأسيس
Memorise lesson vocabulary|احفظ كلمات الدرس
Memorise vocabulary|احفظ الكلمات
Study grammar|ذاكر القواعد
Memorise Kommunikation|احفظ حوار Kommunikation
Solve workbook exercises|حلّ تمارين الكتاب
Watch Film Stationen|اتفرّج على Film Stationen
Each track in order, at least 4×|اسمع كل تسجيل بالترتيب أربع مرات على الأقل
Watch online|اتفرّج أونلاين
Transcript included|معاه النص
The PDF specifies Lesson 9.|الخطة بتحدّد الدرس التاسع.
Lesson 12 audio|تسجيلات الدرس ١٢
The plan starts at p. 33.|الخطة بتبدأ من صفحة ٣٣.
The plan includes p. 89 from Lesson 11.|الخطة فيها صفحة ٨٩ من الدرس ١١.
Watch Foundations 1|اتفرّج على الجزء الأول من التأسيس
Watch Foundations 2|اتفرّج على الجزء التاني من التأسيس
Play the video with the notes open. Pause to repeat each sound.|شغّل الفيديو وافتح الملاحظات معاه. وقّف بعد كل صوت وردّده.
Spell your name and say a phone number without reading.|هجّي اسمك وقول رقم تليفون من غير ما تبص.
Follow the examples in the notes. Say each one with a different pronoun.|تابع الأمثلة في الملاحظات وجرّب كل مثال بضمير مختلف.
Introduce yourself and make a sentence with ich and another with du.|عرّف نفسك وكوّن جملة بـ ich وواحدة بـ du.
Play the video and follow the lesson notes. Pause after an example and say it aloud.|شغّل الفيديو وتابع ملاحظات الدرس. وقّف بعد مثال وقوله بصوت عالي.
Learn the vocabulary|اتعلّم كلمات الدرس
Read the German–Arabic lesson sheet. Say each German word with its article if it has one.|اقرأ ورقة الكلمات بالألماني والعربي. انطق كل كلمة ألماني بأداتها لو ليها أداة.
Cover the German side, recall it from Arabic and repeat the words you missed.|غطّي الألماني وافتكر الكلمة من معناها بالعربي. كرّر اللي نسيته.
Read the assigned grammar pages and repeat each example aloud.|اقرأ صفحات القواعد المطلوبة وكرّر كل مثال بصوت عالي.
Close the PDF and make two examples of your own. Reopen it to check them.|اقفل الملف وكوّن مثالين من عندك. افتحه تاني وراجعهم.
Practise the dialogue|اتدرّب على الحوار
Say the missing lines from memory. Repeat with your own details.|قول الجمل الناقصة من الذاكرة. جرّب تاني بمعلوماتك إنت.
Do the workbook exercises|حلّ تمارين الكتاب
Use Show solution after trying. Rewrite any mistakes and finish each page.|دوس «ورّيني الحل» بعد ما تحاول. صحّح أخطاءك وخلّص كل صفحة.
Listen to each track four times|اسمع كل تسجيل أربع مرات
First listen for the main idea. Listen again for key words. Then repeat each sentence.|أول مرة افهم الفكرة، وتاني مرة ركّز على الكلمات المهمة. تالت مرة كرّر كل جملة.
On the fourth pass, write what you hear and check the transcript. Move to the next track.|رابع مرة اكتب اللي سمعته وراجعه مع النص. بعدها انقل للتسجيل اللي بعده.
Watch each clip once without the transcript. Watch again for details.|اتفرّج على كل مقطع مرة من غير نص، ومرة كمان عشان التفاصيل.
Retell the scene aloud in German, then return here for the questions.|احكي المشهد بالألماني بصوت عالي وارجع هنا للأسئلة.
Answer the film questions|جاوب على أسئلة الفيلم
Replay the parts you missed and correct your answers.|عيد الأجزاء اللي فاتتك وصحّح إجاباتك.
Check your answers and repeat any exercises you missed.|راجع إجاباتك وعيد التمارين اللي فاتتك.
Watch the video with the notes. Pause and repeat one example aloud.|اتفرّج على الفيديو مع الملاحظات. وقّف وكرّر مثال بصوت عالي.
Read the German word, cover it and recall it from the Arabic meaning.|اقرأ الكلمة بالألماني وغطّيها وافتكرها من معناها بالعربي.
Choose a topic. Read the rule, then make two examples without looking.|اختار موضوع واقرأ القاعدة، وبعدين كوّن مثالين من غير ما تبص.
Listen or read first. Say your answer aloud, then switch roles.|اسمع أو اقرأ الأول. جاوب بصوت عالي وبدّل الأدوار.
Look at the picture or cue, say the German word, then check the matching card.|بص على الصورة أو التلميح وقول الكلمة بالألماني، وبعدين راجع الكارت.
Play one track at a time. Repeat it aloud, write what you hear and check the transcript.|شغّل تسجيل واحد كل مرة. ردّد بصوت عالي، واكتب اللي سمعته وراجعه مع النص.
Read the prompt. Write your answer without copying, then compare it with the example or key.|اقرأ المطلوب. اكتب إجابتك من غير نقل، وقارنها بالمثال أو الحل.
Try the exercises in page order. Enter your answers before checking the solutions.|حلّ بالترتيب واكتب إجاباتك قبل ما تشوف الحلول.
Use the answer keys and transcripts to correct your work. Try missed items again.|صحّح من الحلول ونصوص التسجيلات. جرّب تاني اللي فاتك.
letters, pronunciation and numbers|الحروف والنطق والأرقام
articles, pronouns and verb endings|الأدوات والضماير ونهايات الأفعال
question words and yes/no questions|أدوات السؤال وأسئلة آه أو لأ
the accusative and articles|حالة النصب والأدوات
prepositions, pronouns and modal verbs|حروف الجر والضماير والأفعال الناقصة
negation and telling the time|النفي والساعة
building compound words|تكوين الكلمات المركّبة
the Perfekt|الماضي التام Perfekt
past participles|التصريف التالت
the dative and directions|الداتيف والاتجاهات
giving instructions|إزاي تدي تعليمات
the imperative|صيغة الأمر
permission and obligation|السماح والإلزام
comparisons|المقارنة
expressing a wish|التعبير عن أمنية
Spell your name and say a phone number aloud. Write both from memory.|هجّي اسمك وقول رقم تليفون بصوت عالي. اكتب الاتنين من الذاكرة.
Write three sentences using ich, du and wir. Say them aloud and check the verb endings.|اكتب تلات جمل باستخدام ich وdu وwir. قولهم بصوت عالي وراجع نهايات الأفعال.
Review the lecture notes|راجع ملاحظات المحاضرة
Practise the alphabet|اتدرّب على الحروف
Practise numbers|اتدرّب على الأرقام
Vocabulary cards|كروت الكلمات
Repeat aloud|ردّد بصوت عالي
Workbook transcript|نص تسجيلات كتاب التمارين
Workbook answers|حلول كتاب التمارين
Coursebook transcript|نص تسجيلات كتاب الدرس
Teaching guide|دليل المدرّس
Dictation|إملاء
Practice goal|هدف التدريب
Grammar handbook|ملزمة القواعد
Conversation prompts|مواضيع للكلام
Topic sheet|ورقة الموضوع
Speaking prompt|تدريب كلام
Lesson sheet|ورقة الدرس
Document reader|قارئ الملفات
Printed page|رقم الصفحة المطبوع
Fit width|على عرض الشاشة
Open original PDF|افتح ملف PDF الأصلي
Scroll through pages|مرّر بين الصفحات
Previous page|الصفحة اللي فاتت
Next page|الصفحة الجاية
Warm paper|لون ورق دافي
Full screen|ملء الشاشة
Exit full screen|اخرج من ملء الشاشة
Zoom out|صغّر
Zoom in|كبّر
Preview unavailable. Open the original PDF above.|المعاينة مش متاحة. افتح الملف الأصلي من فوق.
Back to exercises|ارجع للتمارين
Audio track|التسجيل
My answers|إجاباتي
Exercise|تمرين
Exercise number|رقم التمرين
e.g. 2a|مثلاً 2a
Your answer|إجابتك
Write your answer here…|اكتب إجابتك هنا…
Show solution|ورّيني الحل
Hide solution|اخفي الحل
Exercise complete|خلّصت التمرين
Mark exercise complete|سجّل إنك خلّصت التمرين
Page complete|خلّصت الصفحة
Finish page|خلّص الصفحة
Enter a number such as 1 or 2a.|اكتب رقم زي 1 أو 2a.
Use the number on the page.|استخدم الرقم اللي في الصفحة.
My progress|تقدّمي
Continue watching|كمّل الفرجة
Recently opened|آخر حاجة فتحتها
Open a resource to start your history.|افتح أي مادة وهتظهر هنا.
Mistake notebook|كشكول الأخطاء
Save difficult words, corrections and writing in your study day.|سجّل الكلمات الصعبة والتصحيحات والكتابة في صفحة اليوم.
My notes|ملاحظاتي
Write notes in a lesson or resource and find them here.|اكتب ملاحظاتك في أي درس أو ملف وهتلاقيها هنا.
Transfer progress|انقل تقدّمك
Progress stays in this browser. Export a private backup and import it on your other device. It includes daily tasks, extra practice, A1 practice ratings, listening passes, follow-up sessions, review dates, the mistake notebook, skills checklists, workbook answers, notes and playback positions. Course files stay separate.|تقدّمك محفوظ في المتصفّح ده. نزّل نسخة احتياطية وافتحها على الجهاز التاني. فيها مهام اليوم والتدريبات وتقييمات A1 ومرات الاستماع وجلسات المتابعة ومواعيد المراجعة وكشكول الأخطاء وقوايم المهارات وإجاباتك وملاحظاتك وآخر مكان وقفت عنده. ملفات الكورس منفصلة.
Export progress|نزّل نسخة من تقدّمك
Import progress|استورد تقدّمك
Undo last import|ارجع لقبل آخر استيراد
Backup preview|معاينة النسخة الاحتياطية
Merge keeps both sets of notes and combines completed items. Replace switches to the imported snapshot.|الدمج بيحتفظ بالملاحظات والمهام اللي خلّصتها على الجهازين. الاستبدال بيستخدم النسخة المستوردة بس.
Merge progress|ادمج التقدّم
Replace progress|استبدل التقدّم
Cancel|إلغاء
New words, examples or questions…|كلمات جديدة أو أمثلة أو أسئلة…
Browser storage is full. Export your progress before leaving.|مساحة المتصفّح خلصت. نزّل نسخة من تقدّمك قبل ما تخرج.
Restore the snapshot from before your last import? Changes since then will be replaced.|ترجع للنسخة اللي قبل آخر استيراد؟ هتخسر التغييرات اللي عملتها من ساعتها.
Replace progress in this browser with the backup?|تستبدل تقدّمك في المتصفّح ده بالنسخة الاحتياطية؟
Import failed. Check available storage and note length. Your current progress is unchanged.|الاستيراد منجحش. راجع المساحة وطول الملاحظات. تقدّمك زي ما هو.
Invalid JSON. Choose a Lernweg backup.|صيغة الملف غلط. اختار نسخة احتياطية من Lernweg.
The selected file exceeds 8 MB.|الملف أكبر من ٨ ميجا.
The backup contains invalid progress data.|بيانات التقدّم في النسخة دي مش سليمة.
Choose a Lernweg version 1 JSON backup.|اختار نسخة Lernweg بصيغة JSON إصدار ١.
Writing practice|تدريب كتابة
words|كلمات
mistakes|أخطاء
required tasks|مهمة أساسية
extra activities|نشاط إضافي
guided responses|إجابة في التدريبات
review intervals|مرة مراجعة
skills checked|مهارة اتراجعت
lessons complete|درس خلص
resources studied|مادة ذاكرتها
exercises complete|تمرين خلص
saved|محفوظ
notes|ملاحظة
tracks|تسجيل
local files|ملف على جهازك
videos|فيديو
playlists|قائمة تشغيل
links|رابط
Telegram posts|منشور تيليجرام
resources|مصدر
days|يوم
done|خلص
reviews due|مراجعة مستنيّاك
`)
add(`
Mark studied|سجّل إنك ذاكرته
Materials and downloads|المواد والتحميلات
How to use the books|إزاي تستخدم الكتب
Week 1 timetable|جدول الأسبوع الأول
Daily assignments|المطلوب كل يوم
Plan|الخطة
Skills & final review|المهارات والمراجعة النهائية
Study materials|مواد المذاكرة
Review & exam practice|مراجعة وتدريبات امتحانات
Test and exam resources|مصادر الاختبارات والامتحانات
Listening, speaking, reading and writing|الاستماع والكلام والقراءة والكتابة
First half checklist|مهارات النص الأول
Second half checklist|مهارات النص التاني
Books and audio open locally. The original links from both plans are preserved below. Film archives require external access.|الكتب والتسجيلات بتفتح هنا. تحت هتلاقي الروابط الأصلية للخطّتين. أرشيف الأفلام بيفتح برّه الموقع.
Books, audio & exam links|روابط الكتب والتسجيلات والامتحانات
Telegram links|روابط تيليجرام
Practice websites|مواقع للتدريب
Local|على الجهاز
External|خارجي
Back to the last week|ارجع لآخر أسبوع
After Day 50|بعد اليوم ٥٠
37 sessions|٣٧ جلسة
Follow the skills books day by day|تابع كتب المهارات يوم بيوم
Answers & exam practice|حلول وتدريبات امتحانات
Mock exam & skills library|مكتبة الامتحانات التجريبية والمهارات
Workbook answer keys|حلول كتاب التمارين
Exam resources|مصادر الامتحان
Testtrainer with audio|Testtrainer بالتسجيلات
Build the four skills|قوّي المهارات الأربعة
Skills practice from the weekly plan|تدريبات المهارات من خطة الأسبوع
Repeat recordings aloud, write down what you hear and correct it against the transcript. Rewatch the film clips and answer the coursebook questions.|ردّد التسجيلات بصوت عالي واكتب اللي سمعته وصحّحه من النص. اتفرّج على المقاطع تاني وجاوب على أسئلة الكتاب.
Skills routine|روتين المهارات
8 units, 34 exercises. Work through two per day for 17 days.|٨ وحدات فيها ٣٤ تمرين. حلّ تمرينين في اليوم لمدة ١٧ يوم.
8 units, 31 exercises. Do two per day for 15 days and fit the last exercise into any day.|٨ وحدات فيها ٣١ تمرين. حلّ تمرينين يوميًا لمدة ١٥ يوم وزوّد الأخير في أي يوم.
These books accompany the session tasks. Check listening and speaking answers after each exercise and reading and writing answers at the back.|الكتب دي مع تدريبات كل جلسة. راجع الاستماع والكلام بعد كل تمرين، والقراءة والكتابة من آخر الكتاب.
Using the skills books|إزاي تستخدم كتب المهارات
After both skills books, spend two days on each of the 10 units, covering 25 exercises in about 20 days.|بعد كتابين المهارات، خصّص يومين لكل واحدة من العشر وحدات عشان تخلّص ٢٥ تمرين في حوالي ٢٠ يوم.
After the eight weeks, use all 10 units to practise the four skills together.|بعد التمن أسابيع اتدرّب على المهارات الأربعة مع بعض في العشر وحدات.
Themen Aktuell guidance|دليل Themen Aktuell
Can I do this?|بعرف أعمل ده لوحدي؟
Check each topic you can use independently. Your answers stay in your progress backup.|علّم على كل موضوع تقدر تستخدمه لوحدك. إجاباتك بتتحفظ مع نسخة التقدّم.
Skills practice|تدريبات المهارات
Continue the 37-session skills plan|كمّل خطة المهارات في ٣٧ جلسة
Viewing options & transcript|طرق المشاهدة والنص
Mock exams|امتحانات تجريبية
Official practice tests|نماذج الامتحان الرسمية
Online|أونلاين
Complete the reading, listening and writing sections without notes. Record your speaking answers, then check the solutions and revisit mistakes.|حلّ القراءة والاستماع والكتابة من غير ملاحظات. سجّل إجابات الكلام وبعدين راجع الحلول والأخطاء.
Exam practice|تدريب على الامتحان
Coursebook exam task index|فهرس أسئلة الامتحان في كتاب الدرس
Workbook exam task index|فهرس أسئلة الامتحان في كتاب التمارين
Final review checklist|قائمة المراجعة النهائية
Videos open in a new tab. If the page opens at the top, scroll to the clip number below.|الفيديوهات بتفتح في تبويب جديد. لو الصفحة فتحت من فوق، انزل لرقم المقطع اللي تحت.
Other viewing options|طرق تانية للمشاهدة
If playback is unavailable, read the dialogue aloud before answering the questions.|لو التشغيل مش متاح، اقرأ الحوار بصوت عالي قبل ما تجاوب.
Contents|الفهرس
Answers|الحلول
Transcripts|نصوص التسجيلات
Skills session|جلسة مهارات
Reading & writing solutions|حلول القراءة والكتابة
Original guidance|التعليمات الأصلية
Suggested pacing · The two skills books run together over 17 sessions, then each of the 10 units gets two sessions. Finish a complete exercise before stopping.|اقتراح للمذاكرة · امشي في كتابين المهارات مع بعض ١٧ جلسة، وبعدين جلستين لكل وحدة من العشرة. خلّص التمرين قبل ما توقف.
Local PDF|ملف PDF على الجهاز
Simulation|محاكاة
Original plan only|في الخطة الأصلية بس
A2 study path|خطة مذاكرة A2
Coursebook|كتاب الدرس
Workbook audio|تسجيلات التمارين
Coursebook audio|تسجيلات الدرس
German–Arabic vocabulary|كلمات ألماني وعربي
Menschen books|كتب Menschen
Tests 1 & 2|اختبارات ١ و٢
Audio & answers|تسجيلات وحلول
Compare with a sample answer|قارن بمثال للإجابة
1. Who plays an instrument? What do they do together, and when? Answer in German.|١. مين بيعزف؟ بيعملوا إيه مع بعض وإمتى؟ جاوب بالألماني.
2. A friend asks “Kannst du am Freitag mitkommen?” Accept, then try declining and suggesting another day.|٢. صاحبك بيسأل «Kannst du am Freitag mitkommen?» وافق، وبعدين جرّب ترفض وتقترح يوم تاني.
1. Describe yesterday using|١. احكي عن امبارح باستخدام
and the past participle. Begin each sentence with the time.|والتصريف التالت. ابدأ كل جملة بالوقت.
2. Write a short message about your own day. Include one separable verb.|٢. اكتب رسالة قصيرة عن يومك فيها فعل منفصل.
`)
export function installTranslations(translations) {
  for (const [k, v] of Object.entries(translations)) catalog.set(k, v)
}
add(`
After watching|بعد الفرجة
Digital course|الكورس الرقمي
May require a licence|ممكن يحتاج ترخيص
Next session|الجلسة الجاية
Repeat the recording aloud. Write what you heard and compare it with the solution. Summarise what you read in your own words.|ردّد التسجيل واكتب اللي سمعته وقارنه بالحل. لخّص اللي قريته بأسلوبك.
Read the dialogue, play the tracks marked in the book and practise both roles. Finish with a short written summary.|اقرأ الحوار وشغّل التسجيلات المحدّدة في الكتاب وجرّب الدورين. في الآخر اكتب ملخّص صغير.
Day|اليوم
Start day|ابدأ اليوم
Continue day|كمّل اليوم
Open step|افتح الخطوة
Step|الخطوة
Start step|ابدأ الخطوة
Part|الجزء
After week|بعد الأسبوع
Watch Lesson|اتفرّج على الدرس
Listen to Lesson|اسمع الدرس
Page|صفحة
p.|ص
pp.|ص
Solve pp.|حلّ صفحات
Original plan pp.|الخطة الأصلية ص
Clip|مقطع
Watch clip|اتفرّج على مقطع
Module|وحدة
Unit|وحدة
Track|تسجيل
Model test|نموذج امتحان
Session|الجلسة
Back to day|ارجع لليوم
Reviewed|راجعت
day|يوم
Speaking prompts|تدريبات الكلام
External link|رابط خارجي
External resource|مصدر خارجي
`)
const rules = [
  [
    /^(Watch both foundation videos|Begin with Lesson 1).*Open each schedule.*$/,
    (s) =>
      (s.startsWith('Watch')
        ? 'اتفرّج على فيديوهين التأسيس الأول. ذاكر صفحات 1–5 مع الجزء الأول و6–11 مع التاني.'
        : 'ابدأ بالدرس الأول وراجع الكلمات والقواعد في أول الصفحات المرقّمة.') +
      ' افتح الجدول عشان تعرف المطلوب في كل جلسة. اسمع كل تسجيل أربع مرات على الأقل، واتدرّب على الحوار وحلّ كتاب التمارين.',
  ],
  [
    /^Recall three new words, then write a short response\. (.+)$/,
    (_, v) => 'افتكر تلات كلمات جديدة واكتب ردّ قصير. ' + ar(v),
  ],
  [
    /^Say this aloud, then write it from memory\. (.+)$/,
    (_, v) => 'قول ده بصوت عالي وبعدين اكتبه من الذاكرة. ' + ar(v),
  ],
  [
    /^Read pages? (.+) of the handbook on (.+)\.$/,
    (_, n, t) => 'اقرأ من ملزمة القواعد ص ' + n + ' عن ' + ar(t) + '.',
  ],
  [
    /^Find Kommunikation on page (\d+)\..*$/,
    (_, n) => 'افتح Kommunikation صفحة ' + n + '. اقرأ الدورين بصوت عالي وبعدين غطّي دور.',
  ],
  [
    /^Open page (\d+) of the coursebook\..*$/,
    (_, n) => 'افتح صفحة ' + n + ' في كتاب الدرس. جاوب قبل ما تبص على النص.',
  ],
  [
    /^Work through pp\. (.+) in order\..*$/,
    (_, n) => 'حلّ الصفحات ' + n + ' بالترتيب. اكتب رقم كل تمرين وإجابتك.',
  ],
  [
    /^Work through the assigned pages in order\. (.*)$/,
    (_, s) => 'حلّ الصفحات المطلوبة بالترتيب. ' + ar(s),
  ],
  [/^Scan missing p\. (\d+)\..*$/, (_, n) => 'صفحة ' + n + ' ناقصة في النسخة دي. فيه تدريب بديل.'],
  [
    /^Page (\d+) is missing from this scan\..*$/,
    (_, n) => 'صفحة ' + n + ' ناقصة وهتلاقي تمرين بديل في القارئ.',
  ],
  [/^(\d+) of (\d+) sessions complete$/, (_, n, t) => 'خلّصت ' + n + ' من ' + t + ' جلسة'],
  [/^Session (\d+) checklist$/, (_, n) => 'مهام الجلسة ' + n],
  [/^Step (\d+) of (\d+)$/, (_, n, t) => 'خطوة ' + n + ' من ' + t],
  [
    /^([\d /]+) (required|listening passes|complete|sessions|steps)$/,
    (_, n, s) =>
      n +
      ' ' +
      {
        sessions: 'جلسة',
        steps: 'خطوات',
        required: 'من المطلوب',
        'listening passes': 'مرّة استماع',
        complete: 'خلص',
      }[s],
  ],
  [
    /^Review (\d+) items? from earlier practice$/,
    (_, n) => 'راجع ' + n + ' من التدريبات اللي فاتت',
  ],
  [/^Resume at (.+)$/, (_, t) => 'كمّل من ' + t],
  [
    /^Full (A[12]) plan( & resources)?$/,
    (_, l, r) => 'خطة ' + l + ' كاملة' + (r ? ' والمصادر' : ''),
  ],
  [/^View (A[12]) plan$/, (_, l) => 'شوف خطة ' + l],
  [/^(A[12]) (?:study |self-study )?plan$/, (_, l) => 'خطة مذاكرة ' + l],
  [/^All (A[12]) entries$/, (_, l) => 'كل ملاحظات ' + l],
  [/^My (A[12]) notebook$/, (_, l) => 'كشكول ' + l],
  [/^Complete (.+)$/, (_, v) => 'سجّل إنك خلّصت ' + ar(v)],
  [/^Finish (\w+)$/, (_, v) => 'خلّص ' + ar(v)],
  [/^(\w+) checklist$/, (_, v) => 'مهام ' + ar(v)],
  [/^(~?\d+ h(?: \d+ min)?|~?\d+ min)$/, (s) => s.replace(' h', ' س').replace(' min', ' د')],
  [/^(.+) \((\d+)\)$/, (_, v, n) => ar(v) + ' (' + n + ')'],
  [/^(A[12]) lesson (\d+)$/, (_, l, n) => l + ' الدرس ' + n],
  [/^Lesson (\d+) transcript$/, (_, n) => 'نص تسجيلات الدرس ' + n],
  [/^(\d+) - (.+)$/, (_, n, v) => n + ' - ' + ar(v)],
  [/^Exercise (\d.+)$/, (_, v) => 'تمرين ' + v],
  [/^Open (\S+)$/, (_, v) => 'افتح ' + v],
  [/^(\d[\d,]*\.?) (.+)$/, (_, n, v) => n + ' ' + ar(v)],
  [/^(.+?) (\d[\d–.a-z]*)$/, (_, v, n) => (catalog.get(v) || v) + ' ' + n],
]
export function ar(s) {
  if (!s || typeof s !== 'string') return s
  if (catalog.has(s)) return catalog.get(s)
  if (s.startsWith('← ') || s.startsWith('✓ ')) return s.slice(0, 2) + ar(s.slice(2))
  if (s.endsWith(' →') || s.endsWith(' ↗')) return ar(s.slice(0, -2)) + s.slice(-2)
  if (s.endsWith(' ·')) return ar(s.slice(0, -2)) + ' ·'
  if (s.startsWith('· ')) return '· ' + ar(s.slice(2))
  if (s.includes(' · ')) return s.split(' · ').map(ar).join(' · ')
  if (!/[a-zA-Z]/.test(s) || s.length > 650) return s
  if (catalog.has(s[0].toUpperCase() + s.slice(1)))
    return catalog.get(s[0].toUpperCase() + s.slice(1))
  for (const [re, format] of rules) if (re.test(s)) return s.replace(re, format)
  return s
}
add(`
Intermediate|متوسط
Upper intermediate|فوق المتوسط
Text|نص
Spreadsheet|جدول
Image|صورة
Subtitle|ترجمة
Roleplay|تمثيل أدوار
Start here|ابدأ من هنا
Lesson video|فيديو الدرس
Lesson audio|تسجيلات الدرس
Match the printed track|اختار رقم التسجيل المكتوب في الصفحة
Pronunciation|النطق
item|عنصر
items|عناصر
Review articles|راجع أدوات التعريف والنكرة
Review personal pronouns|راجع الضماير الشخصية
Alternative explanation|شرح تاني
Startbereit conversation|محادثة Startbereit
Solutions|الحلول
Additional lesson notes|ملاحظات إضافية للدرس
Austrian German|الألماني النمساوي
Film subtitles|ترجمة الفيلم
Film transcript|نص الفيلم
Your turn|دورك
Portfolio|ملف الإنجاز
PDFs|ملفات PDF
Video position|وقت المشاهدة
Start over|ابدأ من الأول
Resume|كمّل
Tracking unavailable|حفظ وقت المشاهدة مش متاح
Open on YouTube|افتح على يوتيوب
Recall exercise|تمرين من الذاكرة
Replacement for missing p.|تدريب بديل للصفحة الناقصة
For another version of exercises 9 and 10, use page 60 of|لنسخة تانية من التمرينين ٩ و١٠، افتح صفحة ٦٠ من
. The names differ from the answer key in this book.|. الأسامي مختلفة عن الحل في الكتاب ده.
Hueber sample|عيّنة من Hueber
Exercises 9 & 10|تمرين ٩ و١٠
Practise with the Lesson 11 dictation|اتدرّب بإملاء الدرس ١١
Digital workbook|كتاب التمارين الرقمي
9 units, 28 exercises|٩ وحدات فيها ٢٨ تمرين
8 units, 25 exercises|٨ وحدات فيها ٢٥ تمرين
telc exam practice|تدريب امتحان telc
Goethe exam practice|تدريب امتحان جوته
`)
add(`
Stage|المرحلة
After stage|بعد المرحلة
Study stages|مراحل المذاكرة
Study sessions|جلسات المذاكرة
Stage check|مراجعة المرحلة
Speaking check|اختبر نفسك في الكلام
Complete Speaking check|سجّل إنك خلّصت تدريب الكلام
Sessions|الجلسات
Start session|ابدأ الجلسة
Continue session|كمّل الجلسة
Finish session|سجّل إنك خلّصت الجلسة
Sessions complete|الجلسات اللي خلّصتها
All sessions complete|خلّصت كل الجلسات
Session complete|خلّصت الجلسة
Session steps|خطوات الجلسة
Session summary & optional practice|ملخّص الجلسة وتدريب اختياري
Optional practice below|تحت هتلاقي تدريب اختياري
Estimated time left|الوقت المتبقّي تقريبًا
View stage 1|شوف المرحلة الأولى
Original schedule|الجدول الأصلي
Session plan|خطة الجلسات
Follow the lessons in order at your own pace. Pause between steps or finish several sessions together. Stage checks are optional.|امشي بالترتيب وعلى مهلك. ممكن توقّف بين الخطوات أو تخلّص كذا جلسة مع بعض. مراجعة كل مرحلة اختيارية.
Answer aloud without notes. Compare with the example and tick what you can do.|جاوب بصوت عالي من غير ما تبص على ملاحظاتك. قارن بالمثال وعلّم على اللي عرفت تعمله.
All required tasks for this stage are complete.|خلّصت كل المطلوب في المرحلة دي.
Reading practice|تدريب قراءة
Reading complete|خلّصت القراءة
Edit in session|عدّل في الجلسة
Save words, corrections or writing in any session to see them here.|سجّل الكلمات والتصحيحات والكتابة في أي جلسة وهتلاقيهم هنا.
Save difficult words, corrections and writing in your study session.|سجّل الكلمات الصعبة والتصحيحات والكتابة في صفحة الجلسة.
These times are estimates. Stop after any step and come back when you want.|الوقت ده تقريبي. وقّف بعد أي خطوة وكمّل وقت ما تحب.
Back to session|ارجع للجلسة
Back to the last stage|ارجع لآخر مرحلة
After session 50|بعد الجلسة ٥٠
Continue with the skills books|كمّل مع كتب المهارات
8 units, 34 exercises. Work through two per session for 17 sessions.|٨ وحدات فيها ٣٤ تمرين. حلّ تمرينين في كل جلسة لمدة ١٧ جلسة.
8 units, 31 exercises. Do two per session for 15 sessions and add the last exercise whenever you like.|٨ وحدات فيها ٣١ تمرين. حلّ تمرينين في كل جلسة لمدة ١٥ جلسة وزوّد الأخير وقت ما تحب.
After both skills books, spend two sessions on each of the 10 units, covering 25 exercises in about 20 sessions.|بعد كتابين المهارات، خصّص جلستين لكل وحدة من العشرة عشان تخلّص ٢٥ تمرين في حوالي ٢٠ جلسة.
After the eight stages, use all 10 units to practise the four skills together.|بعد التمن مراحل اتدرّب على المهارات الأربعة مع بعض في العشر وحدات.
`)
add(`
Have 35 minutes?|عندك 35 دقيقة؟
Suggested video segment|الجزء المقترح من الفيديو
5 min · Recall three things from memory. On your first day, try saying your name in German.|5 دقايق · افتكر 3 حاجات من غير ما تبص. لو ده أول يوم ليك، جرّب تقول اسمك بالألماني.
25 min · Start the next step above. Pause at a natural break and leave unfinished steps unchecked.|25 دقيقة · ابدأ الخطوة اللي فوق. وقّف عند نهاية فكرة وسيب أي خطوة لسه مخلّصتهاش من غير علامة صح.
5 min · Say one sentence aloud and write a correction or your stopping point in My notebook.|5 دقايق · قول جملة بصوت عالي واكتب في كشكولك تصحيح أو المكان اللي وقفت عنده.
Open my notebook|افتح كشكولي
Indexing document text…|بنفهرس نصوص الملفات…
Document search unavailable|البحث في نصوص الملفات مش متاح
`)
add(`
Sample answer|إجابة نموذجية
Mock exam|امتحان تجريبي
Guide|الدليل
Choose page|اختار صفحة
Supplement|ملحق
Resource type|نوع المصدر
Skills|المهارات
`)
