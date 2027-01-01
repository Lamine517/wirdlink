import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

export type Locale = 'fr' | 'en' | 'ar';
const STORAGE_KEY = 'wirdlink.language.v1';
/** French copy is the source key; content entered by users is never translated. */
const TRANSLATIONS: Readonly<Record<string, readonly [string, string]>> = {
  'À lire': ['To read', 'للقراءة'],
  Fini: ['Done', 'انتهى'],
  'On commence quand ?': ['When do we start?', 'متى نبدأ؟'],
  'On finit quand ?': ['When do we finish?', 'متى ننتهي؟'],
  'Un autre jour': ['Another day', 'يوم آخر'],
  'Pas de fin': ['No end', 'بلا نهاية'],
  'Choisir un jour': ['Choose a day', 'اختر يومًا'],
  'J’ai mon tasbih': ['I have my own tasbih', 'لدي مسبحتي'],
  'Comptez avec votre tasbih. Revenez ici quand vous avez fini.': [
    'Count with your own tasbih. Come back here when you are done.',
    'سبّح بمسبحتك. عُد إلى هنا عندما تنتهي.',
  ],
  'Utiliser notre tasbih': ['Use our tasbih', 'استخدم مسبحتنا'],
  'Voir ma part': ['See my share', 'عرض حصتي'],
  'Ce téléphone n’a pas gardé vos anciennes parts. Ne fermez pas cette page.': [
    'This phone did not keep your earlier shares. Do not close this page.',
    'لم يحتفظ هذا الهاتف بحصصك السابقة. لا تغلق هذه الصفحة.',
  ],
  'Ce téléphone ne garde pas votre compteur. Ne fermez pas cette page.': [
    'This phone does not keep your count. Do not close this page.',
    'لا يحفظ هذا الهاتف عدّك. لا تغلق هذه الصفحة.',
  ],
  'Il a peut-être été supprimé': ['It may have been deleted', 'ربما تم حذفه'],
  'Signaler ce wird': ['Report this wird', 'الإبلاغ عن هذا الورد'],
  'Pourquoi ?': ['Why?', 'لماذا؟'],
  'Erreur dans le texte ou la voix': ['Mistake in the text or the voice', 'خطأ في النص أو الصوت'],
  'Insulte, menace ou manque de respect': [
    'Insult, threat or lack of respect',
    'إهانة أو تهديد أو قلة احترام',
  ],
  'Photo ou voix choquante': ['Shocking photo or voice', 'صورة أو صوت صادم'],
  'Demande d’argent ou arnaque': ['Asking for money or a scam', 'طلب مال أو احتيال'],
  'Numéro ou photo de quelqu’un': ['Someone’s number or photo', 'رقم شخص أو صورته'],
  'Autre chose': ['Something else', 'شيء آخر'],
  'Ce que vous avez vu': ['What you saw', 'ما رأيته'],
  'La personne qui a créé ce wird ne saura pas que c’est vous.': [
    'The person who made this wird will not know it was you.',
    'لن يعرف صاحب هذا الورد أنك أنت من أبلغ.',
  ],
  'Il faut Internet pour envoyer.': [
    'You need the Internet to send.',
    'تحتاج إلى الإنترنت للإرسال.',
  ],
  'Choisissez une raison.': ['Choose a reason.', 'اختر سببًا.'],
  'Écrivez ce que vous avez vu.': ['Write what you saw.', 'اكتب ما رأيته.'],
  Envoyer: ['Send', 'إرسال'],
  'Envoi…': ['Sending…', 'جارٍ الإرسال…'],
  'C’est envoyé, merci': ['Sent, thank you', 'تم الإرسال، شكرًا'],
  'L’équipe WirdLink va regarder ce wird.': [
    'The WirdLink team will look at this wird.',
    'سينظر فريق WirdLink في هذا الورد.',
  ],
  'Vous avez déjà beaucoup signalé aujourd’hui. Réessayez demain.': [
    'You have already sent many reports today. Try again tomorrow.',
    'أرسلت بلاغات كثيرة اليوم. حاول غدًا.',
  ],
  'Ce n’est pas envoyé. Vérifiez Internet et réessayez.': [
    'It was not sent. Check the Internet and try again.',
    'لم يتم الإرسال. تحقق من الإنترنت وحاول مجددًا.',
  ],
  'Une mise à jour est prête.': ['An update is ready.', 'يتوفر تحديث جديد.'],
  'Il faut mettre WirdLink à jour.': [
    'This version needs to be refreshed.',
    'يجب تحديث هذا الإصدار.',
  ],
  'Touchez le bouton pour avoir la nouvelle version.': [
    'Refresh to use the latest version of WirdLink.',
    'حدّث الصفحة لاستخدام أحدث إصدار من WirdLink.',
  ],
  'Mettre à jour': ['Refresh', 'تحديث'],
  'Mettre WirdLink à jour ?': ['Refresh the app?', 'هل تريد تحديث التطبيق؟'],
  'Le texte de votre wird est gardé. Après la mise à jour, il faudra remettre la photo et la voix.':
    [
      'Your saved draft text is kept. After refreshing, you will need to attach your photo and audio again.',
      'سيبقى نص مسودتك المحفوظ. بعد التحديث، ستحتاج إلى إرفاق الصورة والصوت من جديد.',
    ],
  'Garder cette page': ['Stay on this page', 'البقاء في هذه الصفحة'],
  'Mettre à jour maintenant': ['Refresh anyway', 'التحديث على أي حال'],
  Publier: ['Publish', 'نشر'],
  'Se connecter et publier': ['Continue to publish', 'المتابعة للنشر'],
  'Il reste {available} sur {target}': [
    '{available} left out of {target}',
    'متبقي {available} من {target}',
  ],
  'Ce wird est terminé. Merci !': ['This wird is complete. Thank you!', 'اكتمل هذا الورد. شكرًا!'],
  'Toutes les parts sont prises.': ['All shares have been reserved.', 'تم حجز جميع الحصص.'],
  Voir: ['Show', 'عرض'],
  Quand: ['When', 'متى'],
  'Qui peut voir': ['Who can view', 'من يمكنه الاطلاع'],
  'Voir les wirds': ['View wirds', 'عرض الأوراد'],
  'Tout effacer': ['Clear all', 'مسح الكل'],
  'Installer WirdLink': ['Install WirdLink', 'تثبيت WirdLink'],
  'Dans Safari, touchez Partager, puis « Sur l’écran d’accueil ».': [
    'In Safari, tap Share, then “Add to Home Screen”.',
    'في Safari، اضغط على المشاركة ثم «إضافة إلى الشاشة الرئيسية».',
  ],
  'Dans le menu de votre navigateur, choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».':
    [
      'In your browser menu, choose “Install app” or “Add to Home Screen”.',
      'في قائمة المتصفح، اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».',
    ],
  'WirdLink s’ouvrira ensuite comme une application.': [
    'WirdLink will then open like an app.',
    'سيفتح WirdLink بعد ذلك كتطبيق.',
  ],
  Compris: ['Got it', 'فهمت'],
  'Envoyer sur WhatsApp': ['Send on WhatsApp', 'إرسال عبر WhatsApp'],
  Autre: ['More', 'المزيد'],
  'Copier le lien': ['Copy link', 'نسخ الرابط'],
  'Lien à partager': ['Share link', 'رابط المشاركة'],
  'Ce lien marche seulement sur cet ordinateur. On ne peut pas l’envoyer.': [
    'This link only works on this computer. It cannot be sent.',
    'يعمل هذا الرابط على هذا الحاسوب فقط. لا يمكن إرساله.',
  ],
  'Ça n’a pas marché. Copiez le lien et envoyez-le.': [
    'Sharing unavailable. You can copy the link.',
    'المشاركة غير متاحة. يمكنك نسخ الرابط.',
  ],
  'Lien copié.': ['Link copied.', 'تم نسخ الرابط.'],
  'Le lien n’est pas copié. Appuyez longtemps sur le lien en dessous.': [
    'The link was not copied. Press and hold the link below.',
    'لم يُنسخ الرابط. اضغط مطولًا على الرابط أدناه.',
  ],
  'Partager ce wird': ['Share this wird', 'مشاركة هذا الورد'],
  '(facultatif)': ['(optional)', '(اختياري)'],
  'si vous voulez': ['optional', 'اختياري'],
  'Accès privé': ['Private access', 'وصول خاص'],
  'Ajouter une photo': ['Add a photo', 'إضافة صورة'],
  'Aucun résultat': ['No results', 'لا توجد نتائج'],
  'Aucune participation ici': ['No contributions here', 'لا توجد مشاركات هنا'],
  'Augmenter la quantité': ['Increase quantity', 'زيادة الكمية'],
  'Diminuer la quantité': ['Decrease quantity', 'تقليل الكمية'],
  'Autres moyens de connexion': ['Other sign-in methods', 'طرق أخرى لتسجيل الدخول'],
  'Avancement du wird': ['Wird progress', 'تقدم الورد'],
  'Ce compteur n’est pas sur ce téléphone.': [
    'This counter is unavailable on this device.',
    'هذا العداد غير متاح على هذا الجهاز.',
  ],
  'Ouvrez le lien que vous avez reçu pour voir ce wird.': [
    'This wird is unavailable. Open it using its shared link.',
    'هذا الورد غير متاح. افتحه من رابط المشاركة.',
  ],
  'Ce wird est privé': ['This wird is private', 'هذا الورد خاص'],
  'Le wird et toutes les parts seront effacés. On ne pourra pas les retrouver.': [
    'This wird and all its contributions will be permanently deleted.',
    'سيُحذف هذا الورد وجميع مشاركاته نهائيًا.',
  ],
  'Ce wird n’est pas sur ce téléphone.': [
    'This wird is unavailable on this device.',
    'هذا الورد غير متاح على هذا الجهاز.',
  ],
  'Cette part est terminée': ['This share is complete', 'اكتملت هذه الحصة'],
  'Changer d’adresse': ['Change email address', 'تغيير البريد الإلكتروني'],
  'Chargement du partage…': ['Loading sharing options…', 'جارٍ تحميل خيارات المشاركة…'],
  'Chargement du profil…': ['Loading profile…', 'جارٍ تحميل الملف الشخصي…'],
  'Si vous choisissez un autre wird, celui que vous avez commencé sera effacé.': [
    'Choosing a template replaces your current draft.',
    'اختيار نموذج يستبدل المسودة الحالية.',
  ],
  'Vérifiez les dates : le premier jour ne peut pas être passé, et le dernier jour vient après.': [
    'Choose a start date from today and an end date on or after it.',
    'اختر تاريخ بداية من اليوم وتاريخ نهاية في اليوم نفسه أو بعده.',
  ],
  'Choisissez un wird. Vous pourrez le changer.': [
    'Choose a template, then customize it.',
    'اختر نموذجًا ثم عدّله.',
  ],
  'Choisissez un wird et touchez « Je participe ».': [
    'Choose a wird and tap “Join in”.',
    'اختر وردًا واضغط على «أشارك».',
  ],
  'Combien en tout ?': ['How many in total?', 'كم العدد الإجمالي؟'],
  'Compter ma part': ['Count my share', 'عدّ حصتي'],
  'Ce compteur n’est pas là': ['Counter unavailable', 'العداد غير متاح'],
  'Connectez-vous pour publier votre wird.': [
    'Sign in to publish your wird.',
    'سجّل الدخول لنشر وردك.',
  ],
  'Ce compte existe déjà. Les parts prises sans compte restent sur ce téléphone.': [
    'This account already exists. Shares taken without an account stay on this device.',
    'هذا الحساب موجود بالفعل. الحصص المأخوذة دون حساب تبقى على هذا الجهاز.',
  ],
  'On lit le total une seule fois.': [
    'The goal stays the same until the wird ends.',
    'يبقى الهدف كما هو حتى نهاية الورد.',
  ],
  'On recommence à zéro chaque jour.': [
    'The goal restarts every day.',
    'يبدأ الهدف من جديد كل يوم.',
  ],
  'On recommence à zéro chaque semaine. WirdLink le rappelle la veille.': [
    'It starts again from zero every week. WirdLink reminds you the day before.',
    'يبدأ الهدف من جديد كل أسبوع. يذكّرك WirdLink في اليوم السابق.',
  ],
  'On recommence à zéro chaque vendredi. WirdLink le rappelle la veille.': [
    'It starts again from zero every Friday. WirdLink reminds you the day before.',
    'يبدأ الهدف من جديد كل جمعة. يذكّرك WirdLink في اليوم السابق.',
  ],
  'Demain, l’objectif de « {title} » recommence.': [
    'Tomorrow, the goal for “{title}” restarts.',
    'غدًا يبدأ هدف «{title}» من جديد.',
  ],
  'Demain, certains objectifs recommencent.': [
    'Tomorrow, some goals restart.',
    'غدًا تبدأ بعض الأهداف من جديد.',
  ],
  'Ouvrir ce compte': ['Open this account', 'فتح هذا الحساب'],
  'à l’instant': ['just now', 'الآن'],
  'Connexion en cours…': ['Signing in…', 'جارٍ تسجيل الدخول…'],
  'Ouvrez vos emails et touchez le lien reçu. Si vous ne le voyez pas, regardez dans les spams.': [
    'Check your inbox and open the link to sign in. Also check your spam folder.',
    'افتح الرابط في بريدك لتسجيل الدخول. تحقق أيضًا من البريد غير المرغوب فيه.',
  ],
  'Continuer avec Google': ['Continue with Google', 'المتابعة باستخدام Google'],
  'Copier le code': ['Copy code', 'نسخ الرمز'],
  'C’est fait !': ['All done!', 'تمّ!'],
  'Dernier jour': ['Last day', 'آخر يوم'],
  'Donnez un nom à votre wird.': ['Give your wird a name.', 'اختر اسمًا لوردك.'],
  'Effacer la recherche': ['Clear search', 'مسح البحث'],
  'Envoyez le lien et ce code uniquement aux personnes invitées.': [
    'Send this link and code only to invited people.',
    'أرسل الرابط والرمز إلى الأشخاص المدعوين فقط.',
  ],
  'Essayez un autre nom ou un autre wird.': ['Try another name or wird.', 'جرّب اسمًا أو وردًا آخر.'],
  'Ex. 1 000': ['E.g. 1,000', 'مثال: ١٠٠٠'],
  'Ex. 10': ['E.g. 10', 'مثال: ١٠'],
  'Ex. : Dahira de votre quartier': ['E.g. your local dahira', 'مثال: دائرة الحي'],
  'Ex. Awa': ['E.g. Awa', 'مثال: عائشة'],
  'Ex. Salat ala Nabi': ['E.g. Salat ala Nabi', 'مثال: الصلاة على النبي'],
  'Ex. Un wird pour notre famille, à partager ce vendredi.': [
    'E.g. a wird for our family to share this Friday.',
    'مثال: ورد لعائلتنا نشارك فيه يوم الجمعة.',
  ],
  Fermer: ['Close', 'إغلاق'],
  'Fermer l’invitation à installer': ['Close the install invitation', 'إغلاق دعوة التثبيت'],
  'Garder ce wird': ['Keep this wird', 'الاحتفاظ بهذا الورد'],
  'Garder mon wird': ['Keep draft', 'الاحتفاظ بالمسودة'],
  'Garder le compteur': ['Keep counter', 'الاحتفاظ بالعداد'],
  'Garder mon compte': ['Keep my account', 'الاحتفاظ بحسابي'],
  'Invitez vos proches': ['Invite your loved ones', 'ادعُ أحباءك'],
  'Je participe encore': ['Join again', 'أشارك مجددًا'],
  'Ce téléphone ne vibre pas. Vous pouvez quand même compter.': [
    'Vibration could not start. The counter still works.',
    'تعذر تشغيل الاهتزاز. يمكنك الاستمرار في استخدام العداد.',
  ],
  'Le wird que vous avez commencé sera effacé, avec sa photo et sa voix.': [
    'This template will replace the text, instructions and files in your current draft.',
    'سيستبدل النموذج النص والتعليمات والملفات في المسودة الحالية.',
  ],
  'Votre texte est gardé sur ce téléphone. Si vous fermez WirdLink, il faudra remettre la photo et la voix.':
    [
      'Draft text is saved here. Photo and audio remain available during this session.',
      'يُحفظ نص المسودة هنا. تبقى الصورة والصوت متاحين خلال هذه الجلسة.',
    ],
  'Le texte, la photo et la voix seront effacés de ce téléphone.': [
    'The text, photo and audio in this draft will be removed from this device.',
    'سيُحذف نص هذه المسودة وصورتها وصوتها من هذا الجهاز.',
  ],
  'Lectures terminées': ['Completed readings', 'القراءات المكتملة'],
  'Les participations apparaîtront ici.': [
    'Contributions will appear here.',
    'ستظهر المشاركات هنا.',
  ],
  'Le lien n’est pas là': ['Link unavailable', 'الرابط غير متاح'],
  'Vous recevrez un code de 4 chiffres à donner aux personnes invitées.': [
    'Code access will be enabled when published.',
    'سيُفعّل الدخول بالرمز عند النشر.',
  ],
  'Ma part': ['My share', 'حصتي'],
  'Ma voix': ['My audio', 'صوتي'],
  'Merci !': ['Thank you!', 'شكرًا!'],
  Modifier: ['Edit', 'تعديل'],
  'Mon nom': ['My name', 'اسمي'],
  'Mon profil': ['My profile', 'ملفي الشخصي'],
  'Modifier mon profil': ['Edit my profile', 'تعديل ملفي الشخصي'],
  'Mon tasbih': ['My tasbih', 'تسبيحي'],
  'Mon wird': ['My wird', 'وردي'],
  'Nom du wird': ['Wird name', 'اسم الورد'],
  'Suggestions de nom': ['Name suggestions', 'اقتراحات الاسم'],
  'Objectif atteint !': ['Goal reached!', 'تم بلوغ الهدف!'],
  'Organisation ou dahira': ['Organization or dahira', 'المؤسسة أو الدائرة'],
  'Ouvrez d’abord le wird': ['Open the wird first', 'افتح الورد أولًا'],
  'Cette part n’est pas là': ['Share not found', 'الحصة غير موجودة'],
  'Partager un wird': ['Share a wird', 'مشاركة ورد'],
  Participants: ['Participants', 'المشاركون'],
  'Photo choisie pour le wird': ['Selected photo for the wird', 'الصورة المختارة للورد'],
  'Premier jour': ['First day', 'أول يوم'],
  'Publication en cours…': ['Publishing…', 'جارٍ النشر…'],
  'Qui peut voir ?': ['Who can view?', 'من يمكنه الاطلاع؟'],
  'Qu’Allah accepte votre part.': ['May Allah accept your contribution.', 'تقبّل الله قراءتكم.'],
  'Recevoir un lien de connexion': ['Send a sign-in link', 'إرسال رابط الدخول'],
  'Rechercher mes parts': ['Search my shares', 'البحث في حصصي'],
  'Recommencer à zéro': ['Start over', 'البدء من الصفر'],
  'Remettre à zéro': ['Reset', 'تصفير العداد'],
  'Effacer et continuer': ['Replace the draft', 'استبدال المسودة'],
  'Effacer le wird commencé ?': ['Replace draft?', 'استبدال المسودة؟'],
  Reprendre: ['Resume', 'استئناف'],
  'Rester connecté': ['Stay signed in', 'البقاء متصلًا'],
  'Retirer la photo': ['Remove photo', 'إزالة الصورة'],
  'Retirer la voix': ['Remove audio', 'إزالة الصوت'],
  'Retour à l’accueil': ['Back to home', 'العودة إلى الرئيسية'],
  'Ouvrez le lien que vous avez reçu.': [
    'Open this wird using its access link.',
    'افتح هذا الورد باستخدام رابط الدخول.',
  ],
  'Retrouvez le wird depuis l’accueil pour le partager.': [
    'Find the wird on the home page to share it.',
    'ابحث عن الورد في الصفحة الرئيسية لمشاركته.',
  ],
  'Retrouvez vos lectures': ['Find your readings', 'اعثر على قراءاتك'],
  'Revenir à l’accueil': ['Return home', 'العودة إلى الرئيسية'],
  'Écrivez le code reçu.': [
    'Enter the code provided by the organizer.',
    'أدخل الرمز الذي أرسله المسؤول.',
  ],
  'Vérifiez votre adresse email.': ['Enter a valid email address.', 'أدخل بريدًا إلكترونيًا صالحًا.'],
  'Sans nom': ['Anonymous', 'دون اسم'],
  'Se déconnecter ?': ['Sign out?', 'تسجيل الخروج؟'],
  'Le compteur revient à zéro. La part est toujours à vous.': [
    'Only this counter resets. Your share stays reserved.',
    'يُصفّر هذا العداد فقط. تبقى حصتك محجوزة.',
  ],
  'Suppression en cours…': ['Deleting…', 'جارٍ الحذف…'],
  Supprimer: ['Delete', 'حذف'],
  'Supprimer ce wird': ['Delete this wird', 'حذف هذا الورد'],
  'Supprimer ce wird ?': ['Delete this wird?', 'حذف هذا الورد؟'],
  'Supprimer définitivement': ['Delete permanently', 'الحذف نهائيًا'],
  'Effacer ce wird': ['Delete draft', 'حذف المسودة'],
  'Effacer ce wird ?': ['Delete draft?', 'حذف المسودة؟'],
  'Supprimer votre compte ?': ['Delete your account?', 'حذف حسابك؟'],
  Terminé: ['Done', 'مكتمل'],
  'Tout ({count})': ['All ({count})', 'الكل ({count})'],
  'Autre nombre': ['Another number', 'عدد آخر'],
  'Combien voulez-vous lire ?': ['How many will you read?', 'كم تريد أن تقرأ؟'],
  'Il reste {count} lectures': ['{count} readings left', 'بقيت {count} قراءة'],
  '{count} déjà lues sur {target}': ['{count} read out of {target}', 'قُرئت {count} من {target}'],
  'lectures à lire': ['readings to do', 'قراءات للقراءة'],
  'lectures encore à lire': ['readings still to do', 'قراءات متبقية'],
  'Texte à lire': ['Text to read', 'النص المطلوب قراءته'],
  '{count} lectures': ['{count} readings', '{count} قراءة'],
  'Bientôt disponible': ['Coming soon', 'قريبًا'],
  'Connexion par téléphone': ['Sign in by phone', 'تسجيل الدخول بالهاتف'],
  'Ce moyen n’est pas encore ouvert. Continuez avec Google ou un lien reçu par email.': [
    'This option is not open yet. Continue with Google or a link sent by email.',
    'هذه الوسيلة غير متاحة بعد. تابع عبر Google أو عبر رابط يصلك بالبريد.',
  ],
  'Un wird, un nom…': ['A wird, a name…', 'ورد، اسم…'],
  'Choisir ce wird': ['Use this template', 'استخدام هذا النموذج'],
  'Ouvrez le lien que vous avez reçu pour retrouver cette lecture.': [
    'Use the organizer’s access link to find this reading.',
    'استخدم رابط المسؤول للوصول إلى هذه القراءة.',
  ],
  'Vibrer à chaque appui': ['Vibrate on each tap', 'اهتزاز مع كل ضغطة'],
  'Vibrer à la fin': ['Vibrate at goal', 'اهتزاز عند بلوغ الهدف'],
  'Voir les autres wirds': ['View other wirds', 'عرض أوراد أخرى'],
  'Vos wirds sont conservés. Reconnectez-vous pour les retrouver.': [
    'Your wirds are saved. Sign in again to find them.',
    'أورادك محفوظة. سجّل الدخول مجددًا للوصول إليها.',
  ],
  'Votre wird commencé': ['Your draft', 'مسودتك'],
  'Votre code d’accès': ['Your access code', 'رمز الدخول الخاص بك'],
  'Code d’accès et partage': ['Access code and sharing', 'رمز الدخول والمشاركة'],
  'Votre compte, vos wirds et vos parts seront effacés, avec les parts des autres dans vos wirds. On ne pourra pas les retrouver.':
    [
      'Your account, your wirds and all their contributions will be permanently deleted. Your shares in other wirds and your draft on this device will also be deleted.',
      'سيُحذف حسابك وأورادك وجميع مشاركاتها نهائيًا، وكذلك حصصك في الأوراد الأخرى ومسودتك على هذا الجهاز.',
    ],
  'Votre connexion': ['Your sign-in', 'تسجيل الدخول'],
  'Votre email': ['Your email', 'بريدك الإلكتروني'],
  'Vous avez déjà tout lu. Merci !': [
    'Your reading has already been confirmed. Thank you!',
    'تم تأكيد قراءتك بالفعل. شكرًا!',
  ],
  'Votre nom': ['Your name', 'اسمك'],
  'Votre nom et votre organisation apparaîtront comme auteur de vos wirds.': [
    'Your name and organization will appear as the author of your wirds.',
    'سيظهر اسمك ومؤسستك بوصفك ناشر أورادك.',
  ],
  'Votre note vocale': ['Your audio note', 'مقطعك الصوتي'],
  'Votre prénom': ['Your first name', 'اسمك الأول'],
  'Vous n’avez pas encore participé': ['You have not joined yet', 'لم تشارك بعد'],
  'Un instant…': ['Checking your sign-in…', 'جارٍ التحقق من تسجيل الدخول…'],
  'Vérification du code…': ['Checking code…', 'جارٍ التحقق من الرمز…'],
  'Ce wird n’est pas là': ['This wird is not here', 'هذا الورد غير موجود'],
  'Quand lire ce wird ?': ['How often?', 'كم مرة؟'],
  'à lire': ['to read', 'للقراءة'],
  lus: ['read', 'مقروءة'],
  lectures: ['readings', 'قراءات'],
  'lectures à partager': ['readings to share', 'قراءات للمشاركة'],
  'Chargement…': ['Loading…', 'جارٍ التحميل…'],
  'On ne peut pas écouter pour le moment. Réessayez.': [
    'Playback unavailable. Try again.',
    'الاستماع غير متاح. حاول مجددًا.',
  ],
  'Plus d’options': ['More options', 'المزيد من الخيارات'],
  'Ce wird': ['This wird', 'هذا الورد'],
  Partager: ['Share', 'مشاركة'],
  'Faire une copie': ['Duplicate', 'نسخ ورد مماثل'],
  'Modifier le wird': ['Edit wird', 'تعديل الورد'],
  Connexion: ['Sign in', 'تسجيل الدخول'],
  Profil: ['Profile', 'الملف الشخصي'],
  'Comment participer ?': ['How to participate?', 'كيف أشارك؟'],
  'Dites ce qu’il faut lire': ['Say what to read', 'قل ما يجب قراءته'],
  'Montrez une image': ['Show a picture', 'اعرض صورة'],
  'Écrivez une explication': ['Write an explanation', 'اكتب شرحًا'],
  'Voix ajoutée': ['Voice added', 'تمت إضافة الصوت'],
  'Photo ajoutée': ['Photo added', 'تمت إضافة الصورة'],
  Fichier: ['File', 'ملف'],
  'Choisissez un wird et touchez Je participe. Choisissez votre nombre, puis touchez Je commence.':
    [
      'Choose a wird and tap I take part. Choose your number, then tap I start.',
      'اختر وردًا والمس «أشارك». اختر العدد ثم المس «أبدأ».',
    ],
  'Le compteur s’ouvre. Touchez-le à chaque lecture.': [
    'The counter opens. Tap it at each reading.',
    'يُفتح العداد. المسه عند كل قراءة.',
  ],
  'Quand vous avez tout lu, touchez J’ai fini. Vous retrouvez tout dans Mes parts.': [
    'When you have read everything, tap I have finished. You find everything in My shares.',
    'عندما تنتهي من القراءة، المس «انتهيت». تجد كل شيء في «حصصي».',
  ],
  'Pour créer un wird, touchez Créer. Écrivez le nom et le nombre, puis touchez Publier. Il faut se connecter pour publier.':
    [
      'To create a wird, tap Create. Enter the name and the number, then tap Publish. You must sign in to publish.',
      'لإنشاء ورد، المس «إنشاء». اكتب الاسم والعدد ثم المس «نشر». يلزم تسجيل الدخول للنشر.',
    ],
  'Pour modifier, partager, copier ou supprimer votre wird, ouvrez-le et touchez les trois points.':
    [
      'To edit, share, copy or delete your wird, open it and tap the three dots.',
      'لتعديل وردك أو مشاركته أو نسخه أو حذفه، افتحه والمس النقاط الثلاث.',
    ],
  'Tasbih sert à compter librement, sans wird.': [
    'Tasbih lets you count freely, without a wird.',
    'التسبيح للعد بحرية دون ورد.',
  ],
  'Touchez la roue pour changer la langue, les couleurs ou le tasbih.': [
    'Tap the gear to change the language, the colours or the tasbih.',
    'المس الترس لتغيير اللغة أو الألوان أو السبحة.',
  ],
  'Pas encore de profil': ['No profile yet', 'لا يوجد ملف شخصي بعد'],
  'Le profil sert à publier vos wirds. Pour participer, pas besoin de compte.': [
    'The profile is for publishing your wirds. You need no account to take part.',
    'الملف الشخصي لنشر أورادك. لا تحتاج إلى حساب للمشاركة.',
  ],
  'Code à 4 chiffres': ['4-digit code', 'رمز من ٤ أرقام'],
  'Écrivez le montant': ['Enter the amount', 'اكتب المبلغ'],
  'La veille, WirdLink vous dit quel wird recommence quand vous l’ouvrez.': [
    'The day before, WirdLink tells you which wird starts again when you open it.',
    'في اليوم السابق، يخبرك WirdLink عند فتحه بالورد الذي يبدأ من جديد.',
  ],
  'Recevoir les rappels': ['Get reminders', 'تلقي التذكيرات'],
  'Ajouter si besoin': ['Add if needed', 'أضف عند الحاجة'],
  Texte: ['Text', 'النص'],
  Dates: ['Dates', 'التواريخ'],
  'Dès aujourd’hui': ['Starting today', 'ابتداءً من اليوم'],
  'À partir du {day}': ['From {day}', 'ابتداءً من {day}'],
  '{start} → {end}': ['{start} → {end}', '{start} ← {end}'],
  'Ces lectures ne comptent pas dans le total.': [
    'What to read before starting. It does not count towards the total.',
    'ما يُقرأ قبل البدء. لا يُحتسب ضمن المجموع.',
  ],
  'Ex. Fatiha ×1, Salatoul Fatihi ×7, Astaghfiroullah ×100.': [
    'E.g. Fatiha ×1, Salatoul Fatihi ×7, Astaghfiroullah ×100.',
    'مثال: الفاتحة ×١، صلاة الفاتح ×٧، أستغفر الله ×١٠٠.',
  ],
  'Écrivez un nom et un nombre pour publier.': [
    'Enter a name and a number to publish.',
    'اكتب اسمًا وعددًا للنشر.',
  ],
  'Arrêtez l’enregistrement de la voix avant de publier.': [
    'Stop the voice recording before publishing.',
    'أوقف تسجيل الصوت قبل النشر.',
  ],
  'Il faut Internet pour publier.': [
    'Reconnect to the Internet to publish.',
    'أعد الاتصال بالإنترنت للنشر.',
  ],
  'Votre compteur et le wird que vous préparez restent sur ce téléphone. Vos wirds publiés et vos parts sont gardés sur Internet.':
    [
      'Your draft and counter stay on this device. Your wirds and shares are saved with your session.',
      'تبقى مسودتك وعدادك على هذا الجهاز. تُحفظ أورادك وحصصك مع جلستك.',
    ],
  'Vous pouvez vous connecter avec Google ou un lien reçu par email. Votre profil est facultatif.':
    [
      'You can sign in with Google or an email link. Your profile is optional.',
      'يمكنك تسجيل الدخول باستخدام Google أو رابط يصلك بالبريد الإلكتروني. ملفك الشخصي اختياري.',
    ],
  'Votre prénom, votre nom et votre organisation peuvent apparaître comme auteur de vos wirds. ': [
    'Your first name, last name and organization may appear as the author of your wirds.',
    'قد يظهر اسمك الأول واسم العائلة ومؤسستك بوصفك ناشر أورادك.',
  ],
  'Depuis Mon profil, vous pouvez modifier vos informations, vous déconnecter ou supprimer votre compte et vos wirds.':
    [
      'In My profile, you can edit your information, sign out, or delete your account and wirds.',
      'من «ملفي الشخصي»، يمكنك تعديل معلوماتك أو تسجيل الخروج أو حذف حسابك وأورادك.',
    ],
  'À la publication, vos photos et fichiers audio sont enregistrés dans un espace protégé et accessibles aux personnes autorisées à voir le wird.':
    [
      'When published, your photos and audio are saved in protected storage and are available to people allowed to view the wird.',
      'عند النشر، تُحفظ صورك وملفاتك الصوتية في مساحة محمية، ويصل إليها الأشخاص المصرح لهم بعرض الورد.',
    ],
  'Un wird public est visible par toute personne qui possède son lien. Un wird avec un code demande ce code. Partagez-le seulement avec les personnes de votre choix.':
    [
      'Anyone with the link can view a public wird. A code-protected wird requires its code. Share it only with people you choose.',
      'يمكن لأي شخص يملك الرابط عرض الورد العام. يتطلب الورد المحمي رمز الدخول. شاركه فقط مع من تختار.',
    ],
  'WirdLink est un projet bénévole et gratuit. Les dons sont facultatifs et ne donnent aucun avantage dans l’application.':
    [
      'WirdLink is a free volunteer project. Donations are optional and give no advantage in the app.',
      'WirdLink مشروع تطوعي مجاني. التبرعات اختيارية ولا تمنح أي ميزة في التطبيق.',
    ],
  'Soutenir WirdLink': ['Support WirdLink', 'ادعم WirdLink'],
  'WirdLink est gratuit. Un don, même petit, aide à couvrir les frais du service.': [
    'WirdLink is free. Even a small donation helps cover its costs.',
    'WirdLink مجاني. أي تبرع، ولو صغير، يساعد على تغطية تكاليفه.',
  ],
  Montant: ['Amount', 'المبلغ'],
  'Autre montant': ['Other amount', 'مبلغ آخر'],
  'Ex. 3 000': ['e.g. 3,000', 'مثال: 3000'],
  'Entre {min} et {max} F CFA.': ['Between {min} and {max} CFA francs.', 'بين {min} و{max} فرنك.'],
  'Payer avec': ['Pay with', 'الدفع عبر'],
  'Ouvrez Wave, touchez Envoyer, puis collez le numéro.': [
    'Open Wave, tap Send, then paste the number.',
    'افتحوا Wave، اضغطوا على إرسال، ثم الصقوا الرقم.',
  ],
  'Envoyez {amount} F CFA à ce numéro :': [
    'Send {amount} CFA francs to this number:',
    'أرسلوا {amount} فرنك إلى هذا الرقم:',
  ],
  'Copier le numéro': ['Copy the number', 'نسخ الرقم'],
  'Numéro copié': ['Number copied', 'تم نسخ الرقم'],
  'Composer #144#': ['Dial #144#', 'اطلب #144#'],
  'Ouvrez Max it ou composez #144#, choisissez Transfert d’argent, puis collez le numéro.': [
    'Open Max it or dial #144#, choose Money transfer, then paste the number.',
    'افتحوا Max it أو اطلبوا #144#، اختاروا تحويل الأموال، ثم الصقوا الرقم.',
  ],
  'Faire un don': ['Donate', 'تبرّع'],
  'WirdLink est un projet bénévole et gratuit.': [
    'WirdLink is a free volunteer project.',
    'WirdLink مشروع تطوعي مجاني.',
  ],
  'Partagez un wird, choisissez votre part et comptez vos lectures simplement avec WirdLink.': [
    'Share a wird, choose your share and count your readings simply with WirdLink.',
    'شارك وردًا، واختر حصتك، وعدّ قراءاتك ببساطة مع WirdLink.',
  ],
  'Quand vous touchez Je commence, la part est à vous. Quand vous touchez J’ai fini, vos lectures s’ajoutent au total de tous.':
    [
      'Shares are reserved when confirmed. Confirm completed readings to update collective progress.',
      'تُحجز الحصص عند تأكيدها. أكد القراءات المكتملة لتحديث التقدم الجماعي.',
    ],
  'Publiez seulement les textes, images et audios que vous avez le droit de partager. Ne publiez pas les informations personnelles d’une autre personne sans son accord.':
    [
      'Only publish text, images and audio you have the right to share. Do not publish someone else’s personal information without their consent.',
      'انشر فقط النصوص والصور والأصوات التي يحق لك مشاركتها. لا تنشر معلومات شخص آخر دون موافقته.',
    ],
  'Ce téléphone ne garde pas ce choix. Il faudra le refaire la prochaine fois.': [
    'This choice applies to this session but could not be saved.',
    'يُطبّق هذا الخيار خلال الجلسة، لكن تعذر حفظه.',
  ],
  'Ce code n’est pas bon. Demandez-le à la personne qui a créé le wird.': [
    'This code is incorrect or expired. Check with the organizer.',
    'الرمز غير صحيح أو انتهت صلاحيته. تحقق منه مع المسؤول.',
  ],
  'Choisissez un nombre pour commencer.': [
    'Choose an available quantity to enable Start.',
    'اختر كمية متاحة لتفعيل «أبدأ».',
  ],
  'Code copié.': ['Code copied.', 'تم نسخ الرمز.'],
  'Vous n’êtes pas connecté. Votre wird est gardé, réessayez.': [
    'Unable to sign in right now. Try again; your draft is saved.',
    'يتعذر تسجيل الدخول حاليًا. حاول مجددًا، مسودتك محفوظة.',
  ],
  'Vous n’êtes pas connecté. Vérifiez Internet et réessayez.': [
    'Sign-in unavailable. Try again shortly.',
    'تسجيل الدخول غير متاح. حاول بعد قليل.',
  ],
  'Le code n’est pas copié. Écrivez les 4 chiffres vous-même.': [
    'Copy unavailable. Write down the 4 digits shown.',
    'النسخ غير متاح. دوّن الأرقام الأربعة الظاهرة.',
  ],
  'Ce n’est pas enregistré. Vérifiez Internet et le nombre, puis réessayez.': [
    'Unable to save. Check your connection and reserved shares, then try again.',
    'تعذر الحفظ. تحقق من اتصالك والحصص المحجوزة ثم حاول مجددًا.',
  ],
  'Les wirds ne s’affichent pas. Vérifiez Internet et réessayez.': [
    'Unable to load wirds. Try again.',
    'تعذر تحميل الأوراد. حاول مجددًا.',
  ],
  'Vos informations ne s’affichent pas. Vérifiez Internet et réessayez.': [
    'Unable to load your profile. Try again.',
    'تعذر تحميل ملفك الشخصي. حاول مجددًا.',
  ],
  'Vous êtes encore connecté. Réessayez.': [
    'Unable to sign out. Try again.',
    'تعذر تسجيل الخروج. حاول مجددًا.',
  ],
  'Ce n’est pas encore enregistré. Réessayez.': [
    'It is not saved yet. Try again.',
    'لم يُحفظ بعد. حاول مجددًا.',
  ],
  'Ce wird ne s’ouvre pas. Vérifiez Internet et réessayez.': [
    'Unable to open this wird. Try again shortly.',
    'تعذر فتح هذا الورد. حاول بعد قليل.',
  ],
  'Votre téléphone ajoute WirdLink.': ['Your phone is adding WirdLink.', 'يضيف هاتفك WirdLink.'],
  'Ce n’est pas encore enregistré. Votre compteur est gardé. Réessayez.': [
    'Confirmation failed. Your count is saved. Try again.',
    'فشل التأكيد. عدّادك محفوظ. حاول مجددًا.',
  ],
  'C’était trop long. Recommencez.': [
    'Your sign-in expired. Start again to continue.',
    'انتهت صلاحية تسجيل الدخول. أعد المحاولة للمتابعة.',
  ],
  'Vous n’êtes pas encore connecté. Réessayez.': [
    'Sign-in was interrupted. Try again.',
    'انقطع تسجيل الدخول. حاول مجددًا.',
  ],
  'Le premier jour est déjà passé.': [
    'The start date has passed. Choose today or a later date.',
    'فات تاريخ البدء. اختر اليوم أو تاريخًا لاحقًا.',
  ],
  'Commencer aujourd’hui': ['Start today', 'البدء اليوم'],
  'On ne peut pas participer pour le moment. Réessayez plus tard.': [
    'Participation without an account is unavailable right now. Try again later.',
    'المشاركة بدون حساب غير متاحة حاليًا. حاول لاحقًا.',
  ],
  'La part n’est pas prise. Vérifiez Internet et réessayez.': [
    'Unable to reserve your share. Check your connection and try again.',
    'تعذر حجز حصتك. تحقق من اتصالك وحاول مجددًا.',
  ],
  'Le wird n’est pas publié. Votre texte est gardé, réessayez.': [
    'Publishing failed. Your draft is saved; you can try again.',
    'فشل النشر. مسودتك محفوظة، يمكنك المحاولة مجددًا.',
  ],
  'Tout n’est pas encore effacé. Réessayez.': [
    'Deletion is incomplete. Try again to finish.',
    'لم يكتمل الحذف. حاول مجددًا لإتمامه.',
  ],
  'Votre wird commencé est perdu. Vous pouvez en faire un nouveau.': [
    'Your draft could not be restored. You can create a new one.',
    'تعذر استعادة المسودة. يمكنك إنشاء مسودة جديدة.',
  ],
  'Le compteur est revenu à zéro. Votre part est toujours à vous.': [
    'Your saved count could not be restored. Your share stays reserved.',
    'تعذر استعادة العداد المحفوظ. تبقى حصتك محجوزة.',
  ],
  'Le lien n’est pas envoyé. Vérifiez Internet et réessayez.': [
    'The link could not be sent. Try again.',
    'تعذر إرسال الرابط. حاول مجددًا.',
  ],
  'Cette page ne s’affiche pas. Vérifiez Internet et réessayez.': [
    'Sharing options could not be loaded. Try again.',
    'تعذر تحميل خيارات المشاركة. حاول مجددًا.',
  ],
  'Le wird n’est pas supprimé. Vérifiez Internet et réessayez.': [
    'The wird could not be deleted. Try again.',
    'تعذر حذف الورد. حاول مجددًا.',
  ],
  'Profil enregistré.': ['Profile saved.', 'تم حفظ الملف الشخصي.'],
  'Le code arrive…': ['Preparing QR code…', 'جارٍ تجهيز رمز QR…'],
  'Il faut Internet pour dire que vous avez fini.': [
    'Sign in again to confirm your completed reading.',
    'سجّل الدخول مجددًا لتأكيد إتمام قراءتك.',
  ],
  'Ce wird n’est pas bien effacé. Il peut revenir plus tard.': [
    'Local deletion unavailable. The draft may reappear next time.',
    'الحذف المحلي غير متاح. قد تظهر المسودة مجددًا عند الفتح التالي.',
  ],
  'Trop d’essais. Attendez un peu, puis réessayez.': [
    'Too many attempts. Wait before trying again.',
    'محاولات كثيرة. انتظر قبل المحاولة مجددًا.',
  ],
  'Le wird que vous avez commencé sera effacé. Il faudra remettre la photo et la voix.': [
    'This wird will replace the text, instructions and schedule of the current draft. Photo and audio will need to be added again.',
    'سيستبدل هذا الورد نص المسودة الحالية وتعليماتها وجدولها. ستحتاج إلى إضافة الصورة والصوت من جديد.',
  ],
  'Votre compte a été supprimé.': ['Your account has been deleted.', 'تم حذف حسابك.'],
  'La part est à vous. Elle est dans Mes parts.': [
    'Your share is reserved. Find it in My shares.',
    'تم حجز حصتك. تجدها في «حصصي».',
  ],
  'Votre part est terminée. Retrouvez-la dans Mes parts.': [
    'Your share is complete. Find it in My shares.',
    'اكتملت حصتك. تجدها في «حصصي».',
  ],
  'Ce téléphone ne garde pas vos parts. Ne fermez pas cette page.': [
    'Your phone cannot save your data. Keep this page open to find your shares.',
    'يتعذر الحفظ على هاتفك. أبقِ هذه الصفحة مفتوحة للوصول إلى حصصك.',
  ],
  'Vous pourrez l’ajouter plus tard.': ['You can add it later.', 'يمكنك إضافته لاحقًا.'],
  'Vous êtes déconnecté.': ['You are signed out.', 'تم تسجيل خروجك.'],
  'Vérifiez le nom et le nombre.': [
    'Check the name and choose a whole-number goal.',
    'تحقق من الاسم واختر هدفًا بعدد صحيح.',
  ],
  'WirdLink a été ajouté.': ['WirdLink has been added.', 'تمت إضافة WirdLink.'],
  'Écrivez un nombre, 1 ou plus.': [
    'Enter a whole number of 1 or more.',
    'أدخل عددًا صحيحًا لا يقل عن ١.',
  ],
  'Le wird est copié. Remettez la photo et la voix si besoin.': [
    'The wird was copied to your draft. Add photos and audio files again if needed.',
    'نُسخ الورد إلى مسودتك. أضف الصور والملفات الصوتية مجددًا عند الحاجة.',
  ],
  'À votre façon': ['Your own way', 'بطريقتك'],
  'Écrivez un nombre, 1 ou plus. Ce nombre est peut-être trop grand.': [
    'Choose a whole number between 1 and 2,147,483,647.',
    'اختر عددًا صحيحًا بين ١ و٢٬١٤٧٬٤٨٣٬٦٤٧.',
  ],
  Compter: ['Count', 'عدّ'],
  comptées: ['counted', 'محسوبة'],
  participations: ['contributions', 'مشاركات'],
  participation: ['contribution', 'مشاركة'],
  'Publié par': ['Published by', 'نشره'],
  'Toutes les parts sont prises': ['All shares are reserved', 'تم حجز جميع الحصص'],
  'Merci à toutes les personnes qui ont participé.': [
    'Thank you to everyone who contributed.',
    'شكرًا لكل من شارك.',
  ],
  'Des lectures sont encore en cours. Vous pouvez voir les participations.': [
    'Some readings are still in progress. You can view contributions.',
    'ما زالت بعض القراءات جارية. يمكنك عرض المشاركات.',
  ],
  'Il faut Internet pour commencer une part.': [
    'Reconnect to start a share.',
    'أعد الاتصال لبدء حصة.',
  ],
  'Toutes les parts sont prises pour le moment.': [
    'All shares are currently reserved.',
    'جميع الحصص محجوزة حاليًا.',
  ],
  'Confirmation…': ['Confirming…', 'جارٍ التأكيد…'],
  'Confirmez pour terminer votre part.': ['Confirm to complete your share.', 'أكد لإتمام حصتك.'],
  'Votre compteur est gardé. Il faut Internet pour finir.': [
    'Your count is saved. Reconnect to confirm.',
    'عدادك محفوظ. أعد الاتصال للتأكيد.',
  ],
  'Recommencer le compteur ?': ['Reset the counter?', 'إعادة بدء العداد؟'],
  'sur {target}': ['out of {target}', 'من {target}'],
  'Encore {count} à lire': ['{count} left to read', 'متبقي {count} للقراءة'],
  'lus sur {target}': ['read out of {target}', 'مقروءة من {target}'],
  'Prendre les {count} lectures disponibles': [
    'Reserve all {count} available readings',
    'حجز القراءات المتاحة وعددها {count}',
  ],
  'Ajouter une lecture. {count} sur {target} comptées.': [
    'Add a reading. {count} out of {target} counted.',
    'إضافة قراءة. تم عدّ {count} من {target}.',
  ],
  'Il ne reste que {count}. Écrivez un nombre plus petit.': [
    'Only {count} left. Enter a smaller number.',
    'لم يتبقَّ سوى {count}. أدخل عددًا أصغر.',
  ],
  'Mon propre wird': ['My own wird', 'وردي الخاص'],
  '{count} lectures à prendre': ['{count} readings available', '{count} قراءة متاحة'],
  'Écrivez les 4 chiffres du code.': [
    'Enter the 4-digit access code.',
    'أدخل رمز الدخول المكوّن من ٤ أرقام.',
  ],
  'Réessayer dans {seconds} s': ['Try again in {seconds} s', 'حاول مجددًا بعد {seconds} ث'],
  'Ouvrir le wird': ['Open wird', 'فتح الورد'],
  'Combien en tout': ['Goal', 'الهدف'],
  'Au moins {minimum}, car des parts sont déjà prises.': [
    'At least {minimum}: existing reserved shares are preserved.',
    'لا يقل عن {minimum}: تبقى الحصص المحجوزة محفوظة.',
  ],
  'Explication (si vous voulez)': ['Description (optional)', 'الوصف (اختياري)'],
  'À lire avant de commencer (si vous voulez)': ['Instructions (optional)', 'التعليمات (اختياري)'],
  'Les dates, la photo et la voix ne changent pas.': [
    'The schedule, files and access stay the same for participants.',
    'تبقى المواعيد والملفات وطريقة الدخول كما هي للمشاركين.',
  ],
  'Enregistrement…': ['Saving…', 'جارٍ الحفظ…'],
  'Vous ne pouvez pas modifier ce wird': ['Editing unavailable', 'التعديل غير متاح'],
  'Seule la personne qui a créé ce wird peut le modifier.': [
    'Only the author can edit this wird.',
    'يمكن للناشر فقط تعديل هذا الورد.',
  ],
  'Vues du wird': ['Wird views', 'عرض الورد'],
  'Cette photo ne marche pas ou elle est trop lourde. Choisissez-en une autre.': [
    'Choose a JPEG, PNG or WebP photo up to 10 MB.',
    'اختر صورة JPEG أو PNG أو WebP بحجم لا يتجاوز ١٠ ميغابايت.',
  ],
  'Ce son ne marche pas ou il est trop lourd. Choisissez-en un autre.': [
    'Choose an MP3, M4A, WAV, OGG or WebM audio file up to 10 MB.',
    'اختر صوتًا MP3 أو M4A أو WAV أو OGG أو WebM بحجم لا يتجاوز ١٠ ميغابايت.',
  ],
  'QR code pour ouvrir WirdLink sur le téléphone': [
    'QR code to open WirdLink on your phone',
    'رمز QR لفتح WirdLink على الهاتف',
  ],
  'Le code ne s’affiche pas': ['QR unavailable', 'رمز QR غير متاح'],
  'Les participants ne s’affichent pas. Vérifiez Internet et réessayez.': [
    'Unable to load contributions.',
    'تعذر تحميل المشاركات.',
  ],
  'Il faut Internet pour commencer une nouvelle part.': [
    'Reconnect to start a new share.',
    'أعد الاتصال لبدء حصة جديدة.',
  ],
  'Ce téléphone ne garde pas votre texte. Ne fermez pas cette page.': [
    'Local saving is unavailable. Keep this page open.',
    'الحفظ المحلي غير متاح. أبقِ هذه الصفحة مفتوحة.',
  ],
  'WirdLink n’est pas ajouté. Réessayez plus tard.': [
    'WirdLink was not added. Try again later.',
    'لم تتم إضافة WirdLink. حاول لاحقًا.',
  ],
  Merci: ['Thank you', 'شكرًا'],
  'Aller au contenu': ['Skip to content', 'انتقل إلى المحتوى'],
  'Navigation principale': ['Main navigation', 'التنقل الرئيسي'],
  Accueil: ['Home', 'الرئيسية'],
  'Mes parts': ['My shares', 'حصصي'],
  Créer: ['Create', 'إنشاء'],
  Aide: ['Help', 'المساعدة'],
  'Vos informations': ['Your information', 'معلوماتك'],
  'Règles d’utilisation': ['Terms of use', 'شروط الاستخدام'],
  'Pas d’Internet · vous pouvez voir vos parts.': [
    'Offline · your shares remain available.',
    'أنت غير متصل · لا يزال بإمكانك الاطلاع على حصصك.',
  ],
  'Ouvrir WirdLink sur le téléphone': ['Open WirdLink on your phone', 'افتح WirdLink على هاتفك'],
  'À ouvrir sur le téléphone.': ['Open on your phone.', 'افتح التطبيق على هاتفك.'],
  'Pas de compte pour participer.': [
    'No account needed to participate.',
    'لا تحتاج إلى حساب للمشاركة.',
  ],
  'Sur cet ordinateur': ['On this computer', 'على هذا الحاسوب'],
  'Scannez pour ouvrir sur votre téléphone.': [
    'Scan to open on your phone.',
    'امسح الرمز لفتح التطبيق على هاتفك.',
  ],
  'Le code à scanner s’affiche quand WirdLink est sur Internet.': [
    'The code to scan appears when WirdLink is online.',
    'يظهر رمز المسح عندما يكون WirdLink على الإنترنت.',
  ],
  'Envoyer ce wird': ['Share this wird', 'شارك هذا الورد'],
  'Partager WirdLink': ['Share WirdLink', 'شارك WirdLink'],
  'WirdLink, accueil': ['WirdLink, home', 'WirdLink، الرئيسية'],
  'Compte de': ['Account of', 'حساب'],
  'Votre compte': ['Your account', 'حسابك'],
  Réglages: ['Settings', 'الإعدادات'],
  'Les wirds': ['Wirds', 'الأوراد'],
  Réessayer: ['Try again', 'حاول مجددًا'],
  wirds: ['wirds', 'أوراد'],
  wird: ['wird', 'ورد'],
  'Aucun wird pour le moment': ['No wirds yet', 'لا توجد أوراد بعد'],
  'Créez votre premier wird pour commencer.': [
    'Create your first wird to get started.',
    'أنشئ وردك الأول للبدء.',
  ],
  'Créer un wird': ['Create a wird', 'إنشاء ورد'],
  'Aucun wird ici': ['No wirds found', 'لا توجد أوراد هنا'],
  'Essayez d’autres filtres pour retrouver un wird.': [
    'Try other filters to find a wird.',
    'جرّب مرشحات أخرى للعثور على ورد.',
  ],
  'Effacer les filtres': ['Clear filters', 'مسح المرشحات'],
  Commencer: ['Start', 'ابدأ'],
  'Tout afficher': ['Show all', 'عرض الكل'],
  Toutes: ['All', 'الكل'],
  Historique: ['History', 'السجل'],
  'Mes wirds en chiffres': ['My wirds in numbers', 'أورادي بالأرقام'],
  'Pass dahira': ['Dahira Pass', 'باقة الدائرة'],
  'Les dons ne sont pas ouverts pour le moment.': [
    'Donations are not open at the moment.',
    'التبرعات غير متاحة حاليًا.',
  ],
  'L’équipe WirdLink a masqué ce wird. Vous seul pouvez encore le voir.': [
    'The WirdLink team hid this wird. Only you can still see it.',
    'أخفى فريق WirdLink هذا الورد. أنت وحدك ما زلت تراه.',
  ],
  Administration: ['Administration', 'الإدارة'],
  'Se connecter': ['Sign in', 'تسجيل الدخول'],
  Renouveler: ['Renew', 'تجديد'],
  'Votre Pass dahira se termine aujourd’hui.': [
    'Your Dahira Pass ends today.',
    'تنتهي باقة الدائرة اليوم.',
  ],
  'Votre Pass dahira se termine dans {days} jours.': [
    'Your Dahira Pass ends in {days} days.',
    'تنتهي باقة الدائرة بعد {days} أيام.',
  ],
  'Vous avez déjà {count} wirds avec code en cours. Le Pass dahira permet d’en créer davantage.': [
    'You already have {count} wirds with a code in progress. The Dahira Pass lets you create more.',
    'لديك بالفعل {count} أوراد برمز جارية. تتيح لك باقة الدائرة إنشاء المزيد.',
  ],
  'Découvrir le Pass dahira': ['Discover the Dahira Pass', 'اكتشف باقة الدائرة'],
  'Vous pouvez aussi publier ce wird pour tout le monde.': [
    'You can also publish this wird for everyone.',
    'يمكنك أيضًا نشر هذا الورد للجميع.',
  ],
  'Le Pass dahira n’est pas encore proposé. WirdLink reste gratuit.': [
    'The Dahira Pass is not offered yet. WirdLink remains free.',
    'باقة الدائرة غير متاحة بعد. يبقى WirdLink مجانيًا.',
  ],
  'Offre désactivée : cette page n’est visible que par l’équipe.': [
    'Offer disabled: only the team can see this page.',
    'العرض معطل: هذه الصفحة مرئية للفريق فقط.',
  ],
  'Pour les dahiras et les organisateurs qui font beaucoup de wirds. Participer et créer des wirds pour tout le monde restent gratuits.':
    [
      'For dahiras and organizers who run many wirds. Joining and creating wirds for everyone stay free.',
      'للدوائر والمنظمين الذين ينشئون أورادًا كثيرة. تبقى المشاركة وإنشاء الأوراد للجميع مجانية.',
    ],
  'Plus de {count} wirds avec code en même temps.': [
    'More than {count} wirds with a code at the same time.',
    'أكثر من {count} أوراد برمز في الوقت نفسه.',
  ],
  'Tout l’historique des lectures de vos wirds.': [
    'The full reading history of your wirds.',
    'سجل القراءات الكامل لأورادك.',
  ],
  'Sans engagement : rien n’est prélevé automatiquement.': [
    'No commitment: nothing is charged automatically.',
    'بلا التزام: لا يُقتطع أي مبلغ تلقائيًا.',
  ],
  'Connectez-vous pour voir ou essayer votre pass.': [
    'Sign in to see or try your pass.',
    'سجّل الدخول لرؤية باقتك أو تجربتها.',
  ],
  'actif jusqu’au {date}.': ['active until {date}.', 'سارية حتى {date}.'],
  'Essayez le pass gratuitement pendant {days} jours, sans payer.': [
    'Try the pass free for {days} days, without paying.',
    'جرّب الباقة مجانًا لمدة {days} يومًا دون دفع.',
  ],
  'Commencer l’essai gratuit': ['Start the free trial', 'ابدأ التجربة المجانية'],
  'Votre pass est terminé. Choisissez une formule pour continuer.': [
    'Your pass has ended. Choose a plan to continue.',
    'انتهت باقتك. اختر صيغة للمتابعة.',
  ],
  'Vous avez déjà utilisé votre essai gratuit.': [
    'The free trial is no longer available for this account.',
    'التجربة المجانية لم تعد متاحة لهذا الحساب.',
  ],
  'L’essai n’a pas commencé. Vérifiez Internet et réessayez.': [
    'The trial could not start. Try again.',
    'تعذر بدء التجربة. حاول مرة أخرى.',
  ],
  'Choisir une formule': ['Choose a plan', 'اختر صيغة'],
  Formules: ['Plans', 'الصيغ'],
  'Essai gratuit': ['Free trial', 'تجربة مجانية'],
  'Pass mois': ['Monthly pass', 'باقة شهرية'],
  'Pass année': ['Yearly pass', 'باقة سنوية'],
  'Pass fondateur': ['Founder pass', 'باقة المؤسسين'],
  'par mois': ['per month', 'شهريًا'],
  'par an': ['per year', 'سنويًا'],
  'Prix réservé aux {count} premiers dahiras, gardé tant que vous renouvelez.': [
    'Price reserved for the first {count} dahiras, kept as long as you renew.',
    'سعر مخصص لأول {count} دائرة، يبقى ما دمت تجدد.',
  ],
  'Gardez votre reçu : l’équipe WirdLink active votre pass après vérification du paiement.': [
    'Keep your receipt: the WirdLink team activates your pass after checking the payment.',
    'احتفظ بالإيصال: يفعّل فريق WirdLink باقتك بعد التحقق من الدفع.',
  ],
  'Les {count} dernières périodes sont affichées.': [
    'The latest {count} periods are shown.',
    'تُعرض آخر {count} فترات.',
  ],
  'Tout l’historique avec le Pass dahira': [
    'Full history with the Dahira Pass',
    'السجل الكامل مع باقة الدائرة',
  ],
  'Filtres actifs': ['Active filters', 'عوامل التصفية النشطة'],
  'Retirer le filtre {label}': ['Remove the {label} filter', 'إزالة عامل التصفية {label}'],
  'wird publié': ['wird published', 'ورد منشور'],
  'wirds publiés': ['wirds published', 'أوراد منشورة'],
  'objectif atteint': ['goal reached', 'هدف محقق'],
  '{count} sur {total}': ['{count} of {total}', '{count} من {total}'],
  'objectifs atteints': ['goals reached', 'أهداف محققة'],
  'Autres wirds': ['Other wirds', 'أوراد أخرى'],
  participant: ['participant', 'مشارك'],
  participants: ['participants', 'مشاركين'],
  'lectures terminées': ['readings completed', 'قراءات مكتملة'],
  'Objectif atteint {count} fois sur {total}': [
    'Goal reached {count} times out of {total}',
    'تحقق الهدف {count} مرات من {total}',
  ],
  'Aujourd’hui': ['Today', 'اليوم'],
  'Cette semaine': ['This week', 'هذا الأسبوع'],
  'Ce mois-ci': ['This month', 'هذا الشهر'],
  État: ['Status', 'الحالة'],
  Date: ['Date', 'التاريخ'],
  'Voir mes parts': ['Show my shares', 'عرض حصصي'],
  'À propos de ce wird': ['About this wird', 'عن هذا الورد'],
  'Les autres verront ce nom. Vous pouvez ne rien écrire.': [
    'Shown with your share. Leave empty to stay anonymous.',
    'يظهر مع حصتك. اتركه فارغًا لتبقى مجهولًا.',
  ],
  'Objectif atteint': ['Goal reached', 'تحقق الهدف'],
  'Tour {round} sur {rounds}': ['Round {round} of {rounds}', 'الدورة {round} من {rounds}'],
  Enregistrement: ['Recording', 'تسجيل'],
  Arrêter: ['Stop', 'إيقاف'],
  Photo: ['Photo', 'صورة'],
  'WirdLink n’entend pas votre voix. Touchez « Autoriser » quand le téléphone le demande.': [
    'WirdLink cannot hear you. Tap “Allow” when the phone asks.',
    'لا يسمعك WirdLink. اضغط «سماح» عندما يطلب الهاتف ذلك.',
  ],
  'Aucun wird en cours': ['No active wirds', 'لا توجد أوراد جارية'],
  'Lancez un nouveau wird quand vous êtes prêt.': [
    'Start a new wird whenever you are ready.',
    'ابدأ وردًا جديدًا متى كنت مستعدًا.',
  ],
  'wirds en cours': ['active wirds', 'أوراد جارية'],
  'wird en cours': ['active wird', 'ورد جارٍ'],
  'Les wirds terminés sont juste en dessous.': [
    'Completed wirds are just below.',
    'الأوراد المكتملة أدناه مباشرة.',
  ],
  'Wirds terminés': ['Completed wirds', 'الأوراد المكتملة'],
  'Ce wird commence {day}.': ['This wird starts on {day}.', 'يبدأ هذا الورد يوم {day}.'],
  'Objectif atteint. Il recommence demain.': [
    'Goal reached. It starts again tomorrow.',
    'تحقق الهدف. يبدأ من جديد غدًا.',
  ],
  'Objectif atteint. Il recommence {day}.': [
    'Goal reached. It starts again on {day}.',
    'تحقق الهدف. يبدأ من جديد يوم {day}.',
  ],
  Couleurs: ['Appearance', 'المظهر'],
  'Choisir les couleurs': ['Choose a theme', 'اختر المظهر'],
  Automatique: ['Automatic', 'تلقائي'],
  Clair: ['Light', 'فاتح'],
  Sombre: ['Dark', 'داكن'],
  'Comme votre téléphone.': ['Follows your device theme.', 'يتبع مظهر جهازك.'],
  Langue: ['Language', 'اللغة'],
  'Choisir la langue': ['Choose a language', 'اختر اللغة'],
  'Les rappels': ['Reminders', 'التذكيرات'],
  'Activer les rappels': ['Turn on reminders', 'تفعيل التذكيرات'],
  'Retrouver WirdLink facilement': ['Keep WirdLink handy', 'الوصول إلى WirdLink بسهولة'],
  'WirdLink est ouvert depuis votre écran d’accueil.': [
    'WirdLink is open from your home screen.',
    'تم فتح WirdLink من شاشتك الرئيسية.',
  ],
  'Ajouter à mon écran d’accueil': ['Add to my home screen', 'إضافة إلى الشاشة الرئيسية'],
  'Dans Safari, ouvrez le menu Partager, puis choisissez « Sur l’écran d’accueil » si cette option est proposée.':
    [
      'In Safari, open Share, then choose “Add to Home Screen” if available.',
      'في Safari، افتح قائمة المشاركة ثم اختر «إضافة إلى الشاشة الرئيسية» إن كان الخيار متاحًا.',
    ],
  'Ouvrez le menu de votre navigateur, puis choisissez l’option d’ajout à l’écran d’accueil si elle est proposée. Vous pouvez aussi garder ce lien dans vos favoris.':
    [
      'Open your browser menu and choose Add to Home Screen if available. You can also bookmark this link.',
      'افتح قائمة المتصفح واختر الإضافة إلى الشاشة الرئيسية إن كانت متاحة. يمكنك أيضًا حفظ الرابط في المفضلة.',
    ],
  'À propos de WirdLink': ['About WirdLink', 'عن WirdLink'],
  Retour: ['Back', 'رجوع'],
  'En cours': ['In progress', 'جارية'],
  Filtrer: ['Filter', 'تصفية'],
  Tous: ['All', 'الكل'],
  'Tout le monde': ['Everyone', 'الجميع'],
  'Avec un code': ['With a code', 'برمز'],
  'Une fois': ['Once', 'مرة واحدة'],
  'Tous les jours': ['Every day', 'كل يوم'],
  'Chaque semaine': ['Every week', 'كل أسبوع'],
  'Chaque vendredi': ['Every Friday', 'كل جمعة'],
  Écouter: ['Listen', 'استماع'],
  Pause: ['Pause', 'إيقاف مؤقت'],
  'Je participe': ['Join in', 'أشارك'],
  'Je commence': ['Start', 'أبدأ'],
  'J’ai fini': ['I’m done', 'أتممت القراءة'],
  'Le wird': ['The wird', 'الورد'],
  'Les participants': ['Participants', 'المشاركون'],
  Explication: ['Explication', 'الوصف'],
  'À lire avant de commencer': ['Instructions', 'التعليمات'],
  Public: ['Public', 'عام'],
  Bientôt: ['Coming soon', 'قريبًا'],
  Téléphone: ['Phone', 'الهاتف'],
  Email: ['Email', 'البريد الإلكتروني'],
  'Se déconnecter': ['Sign out', 'تسجيل الخروج'],
  'Supprimer mon compte': ['Delete my account', 'حذف حسابي'],
  Enregistrer: ['Save', 'حفظ'],
  Annuler: ['Cancel', 'إلغاء'],
  Prénom: ['First name', 'الاسم الأول'],
  Nom: ['Last name', 'اسم العائلة'],
  Organisation: ['Organization', 'المؤسسة'],
  Tasbih: ['Tasbih', 'التسبيح'],
  'Réglages du tasbih': ['Tasbih settings', 'إعدادات السبحة'],
  Perles: ['Beads', 'خرز'],
  Rond: ['Round', 'دائرة'],
  Compteur: ['Counter', 'عداد'],
  Recommencer: ['Start over', 'البدء من جديد'],
  'Enlever 1': ['Remove 1', 'إنقاص 1'],
  'Reprendre mon compte': ['Restore my count', 'استعادة العدد'],
  'Touchez pour compter': ['Tap to count', 'المس للعد'],
  'Tour {round}': ['Round {round}', 'الدورة {round}'],
  'Ajouter une lecture. {count} comptées.': [
    'Add one reading. {count} counted.',
    'إضافة قراءة. تم عدّ {count}.',
  ],
  'Choisir un tasbih': ['Choose a tasbih', 'اختر سبحة'],
  'Son à la fin': ['Sound at the end', 'صوت عند الانتهاء'],
  Affichage: ['Display', 'العرض'],
  'Sur ce téléphone': ['On this phone', 'على هذا الهاتف'],
  'Votre wird du jour': ['Your wird for today', 'وردك اليوم'],
  'Votre wird de la semaine': ['Your wird for this week', 'وردك هذا الأسبوع'],
  'Votre wird du vendredi': ['Your Friday wird', 'وردك ليوم الجمعة'],
  'La dernière fois : {count} lectures': [
    'Last time: {count} readings',
    'المرة الماضية: {count} قراءة',
  ],
  'Ma part en cours': ['My current share', 'حصتي الحالية'],
  'Ça ne s’affiche pas': ['This is not showing', 'تعذر العرض'],
};

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly document = inject(DOCUMENT);
  private readonly selected = signal<Locale>('fr');
  readonly locale = this.selected.asReadonly();
  readonly languages: readonly { value: Locale; label: string }[] = [
    { value: 'fr', label: 'Français' },
    { value: 'en', label: 'English' },
    { value: 'ar', label: 'العربية' },
  ];

  constructor() {
    let locale: Locale = 'fr';
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'en' || stored === 'ar' || stored === 'fr') locale = stored;
    } catch {
      /* Default French remains usable when storage is restricted. */
    }
    this.apply(locale);
  }

  setLocale(locale: Locale): void {
    if (locale !== 'fr' && locale !== 'en' && locale !== 'ar') return;
    this.apply(locale);
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      /* Preference stays active in this tab. */
    }
  }

  translate(key: string, parameters: Readonly<Record<string, string | number>> = {}): string {
    const locale = this.locale();
    const text = locale === 'fr' ? key : (TRANSLATIONS[key]?.[locale === 'en' ? 0 : 1] ?? key);
    return text.replace(/\{(\w+)\}/g, (placeholder, name: string) => {
      const value = parameters[name];
      return value === undefined
        ? placeholder
        : typeof value === 'number'
          ? new Intl.NumberFormat(locale).format(value)
          : value;
    });
  }

  private apply(locale: Locale): void {
    this.selected.set(locale);
    this.document.documentElement.lang = locale;
    this.document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }
}
