/* ¡Vamos! — محتوى الدروس. كلشي أصلي، بلا أنترنت. */
const UNITS = [
  {
    id: "u1",
    title: "التحيات",
    es: "Saludos",
    emoji: "👋",
    color: "#FF6B35",
    tip: "فالإسبانية كتقول «hola» فأي وقت. «buenos días» غير حتى الظهر، ومن بعدها «buenas tardes».",
    items: [
      { es: "hola", ar: "أهلاً / مرحبا", tr: "أولا" },
      { es: "buenos días", ar: "صباح الخير", tr: "بوينوس دياس" },
      { es: "buenas tardes", ar: "مسا الخير (بعد الظهر)", tr: "بويناس تارديس" },
      { es: "buenas noches", ar: "مسا الخير / تصبح على خير", tr: "بويناس نوتشيس" },
      { es: "¿cómo estás?", ar: "كيف حالك؟", tr: "كومو إستاس" },
      { es: "bien, gracias", ar: "بخير، شكراً", tr: "بيين، غراسياس" },
      { es: "¿y tú?", ar: "وأنت؟", tr: "إي تو" },
      { es: "mucho gusto", ar: "تشرفنا", tr: "موتشو غوستو" },
      { es: "por favor", ar: "من فضلك / عافاك", tr: "بور فابور" },
      { es: "gracias", ar: "شكراً", tr: "غراسياس" },
      { es: "hasta luego", ar: "إلى اللقاء", tr: "أستا لوويغو" },
      { es: "adiós", ar: "وداعاً", tr: "أديوس" }
    ]
  },
  {
    id: "u2",
    title: "الأرقام",
    es: "Números",
    emoji: "🔢",
    color: "#E4572E",
    tip: "الأرقام من 1 حتى 10 كتحفظ بسرعة بالصوت. «diez» هي عشرة، و«veinte» عشرين، و«cien» مية.",
    items: [
      { es: "uno", ar: "واحد (1)", tr: "أونو" },
      { es: "dos", ar: "جوج (2)", tr: "دوس" },
      { es: "tres", ar: "تلاتة (3)", tr: "تريس" },
      { es: "cuatro", ar: "ربعة (4)", tr: "كواترو" },
      { es: "cinco", ar: "خمسة (5)", tr: "سينكو" },
      { es: "seis", ar: "ستة (6)", tr: "سيس" },
      { es: "siete", ar: "سبعة (7)", tr: "سييتي" },
      { es: "ocho", ar: "تمنية (8)", tr: "أوتشو" },
      { es: "nueve", ar: "تسعة (9)", tr: "نويبي" },
      { es: "diez", ar: "عشرة (10)", tr: "دييس" },
      { es: "veinte", ar: "عشرين (20)", tr: "بينتي" },
      { es: "cien", ar: "مية (100)", tr: "سيين" }
    ]
  },
  {
    id: "u3",
    title: "الضمائر و ser/estar",
    es: "Pronombres y ser/estar",
    emoji: "🧩",
    color: "#C44536",
    tip: "«ser» للشيء الدايم (أنا مغربي)، و«estar» للحالة اللي كتبدل (أنا فرحان، أنا هنا).",
    items: [
      { es: "yo", ar: "أنا", tr: "يو" },
      { es: "tú", ar: "أنت", tr: "تو" },
      { es: "él", ar: "هو", tr: "إيل" },
      { es: "ella", ar: "هي", tr: "إيا" },
      { es: "nosotros", ar: "حنا", tr: "نوسوتروس" },
      { es: "ellos", ar: "هما / هوما", tr: "إيوس" },
      { es: "soy", ar: "أنا (هوية: أنا مغربي)", tr: "سوي" },
      { es: "eres", ar: "أنت (هوية)", tr: "إيريس" },
      { es: "es", ar: "هو/هي (هوية)", tr: "إس" },
      { es: "estoy", ar: "أنا (حالة: أنا هنا/بخير)", tr: "إستوي" },
      { es: "estás", ar: "أنت (حالة)", tr: "إستاس" },
      { es: "está", ar: "هو/هي (حالة)", tr: "إستا" }
    ]
  },
  {
    id: "u4",
    title: "أفعال يومية",
    es: "Verbos del día",
    emoji: "🏃",
    color: "#F2A65A",
    tip: "الأفعال فالإسبانية كتسالي بـ -ar و -er و -ir. دابا تعلم غير المعنى، والتصريف يجي من بعد.",
    items: [
      { es: "comer", ar: "ياكل", tr: "كومير" },
      { es: "beber", ar: "يشرب", tr: "بيبير" },
      { es: "hablar", ar: "يهدر / يتكلم", tr: "أبلار" },
      { es: "ir", ar: "يمشي", tr: "إير" },
      { es: "venir", ar: "يجي", tr: "بينير" },
      { es: "tener", ar: "عندو / يملك", tr: "تينير" },
      { es: "hacer", ar: "يدير / يفعل", tr: "أثير" },
      { es: "querer", ar: "يبغي", tr: "كيرير" },
      { es: "poder", ar: "يقدر", tr: "بودير" },
      { es: "dormir", ar: "ينعس", tr: "دورمير" },
      { es: "trabajar", ar: "يخدم", tr: "تراباخار" },
      { es: "estudiar", ar: "يقرا / يدرس", tr: "إستوديار" }
    ]
  },
  {
    id: "u5",
    title: "الأكل والطلب",
    es: "Comida y pedidos",
    emoji: "🍽️",
    color: "#17A673",
    tip: "فرقمعة كتبغي تطلب، بدا بـ «quiero» (بغيت). و«la cuenta» هي الحساب اللي كتخلص.",
    items: [
      { es: "agua", ar: "ماء", tr: "أغوا" },
      { es: "pan", ar: "خبز", tr: "بان" },
      { es: "café", ar: "قهوة", tr: "كافي" },
      { es: "té", ar: "أتاي", tr: "تي" },
      { es: "pollo", ar: "دجاج", tr: "بويو" },
      { es: "pescado", ar: "حوت", tr: "بيسكادو" },
      { es: "arroz", ar: "رز", tr: "أروس" },
      { es: "delicioso", ar: "بنين", tr: "ديليسوسو" },
      { es: "quiero un café", ar: "بغيت قهوة", tr: "كييرو أون كافي" },
      { es: "la cuenta", ar: "الحساب", tr: "لا كوينتا" },
      { es: "¿cuánto cuesta?", ar: "بشحال هادا؟", tr: "كوانتو كويستا" },
      { es: "tengo hambre", ar: "جعت", tr: "تينغو أمبري" }
    ]
  },
  {
    id: "u6",
    title: "الاتجاهات",
    es: "Direcciones",
    emoji: "🧭",
    color: "#1B998B",
    tip: "إلا ضيعتي، سول: «¿dónde está...?» (فين كاين...؟) وزيد المكان. كتفهم الجواب بـ «a la derecha» ولا «a la izquierda».",
    items: [
      { es: "izquierda", ar: "يسار", tr: "إيسكييردا" },
      { es: "derecha", ar: "يمين", tr: "ديريتشا" },
      { es: "recto", ar: "نيشان / دغيا", tr: "ريكتو" },
      { es: "cerca", ar: "قريب", tr: "سيركا" },
      { es: "lejos", ar: "بعيد", tr: "ليخوس" },
      { es: "aquí", ar: "هنا", tr: "أكي" },
      { es: "allí", ar: "تما", tr: "أيي" },
      { es: "la calle", ar: "الزنقة", tr: "لا كايي" },
      { es: "la plaza", ar: "الساحة", tr: "لا بلازا" },
      { es: "el centro", ar: "الوسط / سنتر فيل", tr: "إل سينترو" },
      { es: "¿dónde está el baño?", ar: "فين كاين الحمام؟", tr: "دوندي إستا إل بانيو" }
    ]
  },
  {
    id: "u7",
    title: "الوقت",
    es: "La hora",
    emoji: "⏰",
    color: "#3D5A80",
    tip: "«mañana» كتعني غير «غدا»؟ لا! كتعني حتى «الصباح». الفراق كيبان من الجملة: «hasta mañana» غدا، «por la mañana» فالصباح.",
    items: [
      { es: "¿qué hora es?", ar: "شحال فالساعة؟", tr: "كي أورا إس" },
      { es: "son las tres", ar: "الساعة ثلاثة", tr: "سون لاس تريس" },
      { es: "hoy", ar: "اليوم", tr: "أوي" },
      { es: "mañana", ar: "غدا / الصباح", tr: "مانيانا" },
      { es: "ayer", ar: "البارح", tr: "أيير" },
      { es: "ahora", ar: "دابا", tr: "أورا" },
      { es: "temprano", ar: "بكري", tr: "تيمبرانو" },
      { es: "tarde", ar: "متأخر / العشية", tr: "تاردي" },
      { es: "el lunes", ar: "الاثنين", tr: "إل لونيس" },
      { es: "la semana", ar: "السيمانة", tr: "لا سيمانا" },
      { es: "por la mañana", ar: "فالصباح", tr: "بور لا مانيانا" },
      { es: "la noche", ar: "الليل", tr: "لا نوتشي" }
    ]
  },
  {
    id: "u8",
    title: "التسوق",
    es: "Compras",
    emoji: "🛍️",
    color: "#E0A458",
    tip: "فالحانوت، «¿cuánto es?» كافية باش تسول على الثمن. وإلا بغيتي غير تشوف، قول «solo estoy mirando».",
    items: [
      { es: "el dinero", ar: "الفلوس", tr: "إل دينيرو" },
      { es: "el precio", ar: "الثمن", tr: "إل بريسيو" },
      { es: "caro", ar: "غالي", tr: "كارو" },
      { es: "barato", ar: "رخيص", tr: "باراتو" },
      { es: "¿cuánto es?", ar: "بشحال؟", tr: "كوانتو إس" },
      { es: "la tarjeta", ar: "الكارط", tr: "لا تارخيتا" },
      { es: "el efectivo", ar: "الكاش", tr: "إل إفيكتيفو" },
      { es: "la tienda", ar: "الحانوت", tr: "لا تييندا" },
      { es: "comprar", ar: "يشري", tr: "كومبرار" },
      { es: "quiero esto", ar: "بغيت هادا", tr: "كييرو إستو" },
      { es: "solo estoy mirando", ar: "غير كنت نشوف", tr: "سولو إستوي ميراندو" }
    ]
  },
  {
    id: "u9",
    title: "السفر",
    es: "Viajes",
    emoji: "✈️",
    color: "#5C6BC0",
    tip: "فالمطار ولا المحطة، سول «¿a qué hora sale?» (امتى كيخرج؟). و«una noche» كافية باش تحجز ليلة فالأوتيل.",
    items: [
      { es: "el aeropuerto", ar: "المطار", tr: "إل أيروبويرتو" },
      { es: "el billete", ar: "التذكرة", tr: "إل بيييتي" },
      { es: "la maleta", ar: "الفاليزة", tr: "لا ماليتا" },
      { es: "el hotel", ar: "الأوتيل", tr: "إل أوتيل" },
      { es: "la habitación", ar: "الغرفة / البيت", tr: "لا أبيراثيون" },
      { es: "una noche", ar: "ليلة وحدة", tr: "أونا نوتشي" },
      { es: "el pasaporte", ar: "الباسبور", tr: "إل باسابورتي" },
      { es: "el tren", ar: "التران", tr: "إل ترين" },
      { es: "la estación", ar: "المحطة", tr: "لا إستاثيون" },
      { es: "¿a qué hora sale?", ar: "امتى كيخرج؟", tr: "أكي أورا سالي" },
      { es: "la playa", ar: "البحر / الشاطئ", tr: "لا بلايا" }
    ]
  },
  {
    id: "u10",
    title: "الماضي (البداية)",
    es: "El pasado",
    emoji: "🕰️",
    color: "#8E5572",
    tip: "باش تهدر على البارح، الأفعال كتبدل: «como» كيولي «comí» (كليت)، و«voy» كيولي «fui» (مشيت).",
    items: [
      { es: "ayer comí", ar: "البارح كليت", tr: "أيير كومي" },
      { es: "fui al cine", ar: "مشيت للسينما", tr: "فوي إل سيني" },
      { es: "hablé con ella", ar: "هدرت معاها", tr: "أبلي كون إيا" },
      { es: "estuve en casa", ar: "كنت فالدار", tr: "إستوبي إن كاسا" },
      { es: "hice la comida", ar: "دّرت الماكلة", tr: "إيسي لا كوميدا" },
      { es: "compré pan", ar: "شريت خبز", tr: "كومبري بان" },
      { es: "viajé a España", ar: "سافرت لإسبانيا", tr: "بياخي أ إسبانيا" },
      { es: "no entendí", ar: "ما فهمتش", tr: "نو إنتيندي" },
      { es: "me gustó", ar: "عجبني", tr: "مي غوستو" },
      { es: "llegué tarde", ar: "وصلت متأخر", tr: "ليغي تاردي" },
      { es: "trabajé mucho", ar: "خدمت بزاف", tr: "تراباخي موتشو" }
    ]
  },
  {
    id: "u11",
    title: "دردشة صغيرة",
    es: "Small talk",
    emoji: "💬",
    color: "#2E86AB",
    tip: "هاد الجمل كتنجي فكل محادثة. «más despacio, por favor» كتنقذك إلا هدرو بزربة.",
    items: [
      { es: "¿de dónde eres?", ar: "منين نتا؟", tr: "دي دوندي إيريس" },
      { es: "soy de Marruecos", ar: "أنا من المغرب", tr: "سوي دي مارويكوس" },
      { es: "¿hablas inglés?", ar: "كتتكلم الإنجليزي؟", tr: "أبلاس إنغليس" },
      { es: "no entiendo", ar: "ما فهمتش", tr: "نو إنتيندو" },
      { es: "más despacio, por favor", ar: "بشوية عافاك", tr: "ماس ديس باسيو بور فابور" },
      { es: "¿cómo se dice?", ar: "كيفاش كيتقال؟", tr: "كومو سي ديسي" },
      { es: "me llamo Ibrahim", ar: "سميتي إبراهيم", tr: "مي يامو إبراهيم" },
      { es: "¿qué tal?", ar: "لاباس؟", tr: "كي تال" },
      { es: "hasta mañana", ar: "حتى غدا", tr: "أستا مانيانا" },
      { es: "tengo una pregunta", ar: "عندي سؤال", tr: "تينغو أونا بريغونتا" },
      { es: "claro", ar: "واضح / صافي", tr: "كلارو" },
      { es: "vale", ar: "واخا / صافي", tr: "بالي" }
    ]
  },
  {
    id: "u12",
    title: "أخطاء شائعة",
    es: "Errores comunes",
    emoji: "🎯",
    color: "#D1495B",
    tip: "المغاربة كيغلطو فـ «tengo 25 años» (عندي 25 عام) ماشي «soy 25». والعمر والجوع والعطش كيتستعملو مع «tener».",
    items: [
      { es: "estoy bien", ar: "أنا بخير", tr: "إستوي بيين" },
      { es: "tengo veinticinco años", ar: "عمري 25 عام", tr: "تينغو بينتي سينكو أنيوس" },
      { es: "me gusta el café", ar: "كنحب القهوة", tr: "مي غوستا إل كافي" },
      { es: "hace frío", ar: "كاين البرد", tr: "أسي فريو" },
      { es: "tengo sed", ar: "عطشت", tr: "تينغو سيد" },
      { es: "muy bien", ar: "مزيان بزاف (للحال)", tr: "موي بيين" },
      { es: "muy bueno", ar: "بنين / مزيان بزاف (للشيء)", tr: "موي بوينو" },
      { es: "también", ar: "حتى أنا / أيضاً", tr: "تامبيين" },
      { es: "pero", ar: "ولكن", tr: "بيرو" },
      { es: "porque", ar: "حيت", tr: "بوركي" },
      { es: "hay", ar: "كاين / كاينة", tr: "أي" },
      { es: "¿por qué?", ar: "علاش؟", tr: "بور كي" }
    ]
  }
];
