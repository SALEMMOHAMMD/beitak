/* ==================================================================
   بيتك — بيانات المعرض / Beitak store data
   كل حاجة بتتعدل من هنا: الأقسام، المنتجات، الأسعار، الصور، المواصفات.

   الصيغة: البيانات جوة const PRODUCTS مكتوبة JSON صافي، وده اللي
   بيخلي لوحة التحكم (#/admin) تصدّر الملف ده وتستورده تاني بالظبط.
   لو بتعدل بإيدك، خلي علامات التنصيص مزدوجة " " والفواصل زي ما هي.

   مصدر بيانات المنتجات: منتجات ألفا الصيني (Alfa China) المنشورة عند
   موزعين في مصر — علوان للسيراميك (elwan.eg) للأسعار والأكواد،
   والمشرقي وكيان لمراجعة نفس العيلة (ACH 08 / ACH 09).
   الأسعار دي أسعار السوق المنشورة، وبتتأكد مع العميل على واتساب.

   المرايات لسه من غير كود ولا سعر من المورد، وعشان كده متعلّم عليها
   sample: true وبتظهر بـ"السعر على واتساب".

   الحقول لكل منتج:
     slug  cat  nameAr  nameEn  shortAr  shortEn  descAr  descEn
     price (رقم أو null)  code  stockAr  stockEn  img  altAr  altEn
     specsAr / specsEn  (مصفوفة [الاسم، القيمة])
     featured  sample
   الصورة: اسم الملف جوة assets/img، أو مسار كامل، أو أكتر من صورة
   بينهم فاصلة.
=================================================================== */

const STORE = {
  "nameAr": "بيتك",
  "nameEn": "Beitak",
  "taglineAr": "أدوات صحية",
  "taglineEn": "Sanitary ware",
  "whatsapp": "201094725433",
  "phoneDisplay": "01094725433",
  "shippingDaysAr": "٢–٥ أيام عمل",
  "shippingDaysEn": "2–5 working days",
  "adminPass": "beitak2026"
};

const CATEGORIES = [
  {
    "slug": "showers",
    "nameAr": "سماعات دش",
    "nameEn": "Shower sets",
    "subAr": "ستانلس ونحاس",
    "subEn": "Stainless & brass",
    "img": "ss-round-rose.webp"
  },
  {
    "slug": "outlets",
    "nameAr": "مخارج دفن",
    "nameEn": "Concealed outlets",
    "subAr": "علوي وسفلي بالمحول",
    "subEn": "Top and bottom, with diverter",
    "img": "outlet-square-gold.webp"
  },
  {
    "slug": "drains",
    "nameAr": "صفايات شاور",
    "nameEn": "Shower drains",
    "subAr": "من ٣٠ لـ ٦٠ سم",
    "subEn": "30 to 60 cm",
    "img": "drain-chrome.webp"
  },
  {
    "slug": "accessories",
    "nameAr": "إكسسوارات وشطافات",
    "nameEn": "Accessories & shattaf",
    "subAr": "علاقات وشطاف",
    "subEn": "Holders and shattaf",
    "img": "shattaf-black.webp"
  },
  {
    "slug": "mirrors",
    "nameAr": "مرايات",
    "nameEn": "Mirrors",
    "subAr": "دائرية بإضاءة",
    "subEn": "Round, backlit",
    "img": "mirror-80.webp"
  }
];

const PRODUCTS = [
  {
    "slug": "shower-al100-gold",
    "cat": "showers",
    "nameAr": "سماعة دش مربعة جولد",
    "nameEn": "Square Shower Set, Polished Gold",
    "shortAr": "رأس مربع على ذراع حائط، وسماعة يد على علاقة وخرطوم.",
    "shortEn": "Square head on a wall arm, hand shower on its holder, hose included.",
    "descAr": "سماعة دش كاملة من ألفا: رأس مربع على ذراع حائط، وسماعة يد بتتحرك على علاقة، وخرطوم مرن. الخامة ستانلس ستيل 304 والتشطيب جولد لامع، وبتيجي بعلاقة وخرطوم جاهزين للتركيب.",
    "descEn": "A complete ALFA shower set: a square head on a wall arm, a hand shower that slides on its holder, and a flexible hose. 304 stainless steel in a polished gold finish, with the holder and hose ready to fit.",
    "price": 861,
    "code": "AL 100",
    "featured": true,
    "sample": false,
    "img": "ss-square-gold.webp",
    "altAr": "سماعة دش مربعة جولد لامع برأس مربع وسماعة يد على علاقة",
    "altEn": "Polished gold square shower set with a square head and hand shower on a holder",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "سماعة دش كاملة"
      ],
      [
        "الشكل",
        "مربع"
      ],
      [
        "الخامة",
        "ستانلس ستيل 304"
      ],
      [
        "التشطيب",
        "جولد لامع"
      ],
      [
        "الكود",
        "AL 100"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Complete shower set"
      ],
      [
        "Shape",
        "Square"
      ],
      [
        "Material",
        "304 stainless steel"
      ],
      [
        "Finish",
        "Polished gold"
      ],
      [
        "Code",
        "AL 100"
      ]
    ]
  },
  {
    "slug": "shower-al100-black",
    "cat": "showers",
    "nameAr": "سماعة دش مربعة أسود مط",
    "nameEn": "Square Shower Set, Matte Black",
    "shortAr": "نفس السماعة المربعة، بتشطيب أسود مط.",
    "shortEn": "The same square set, in matte black.",
    "descAr": "سماعة دش مربعة من ألفا بخامة ستانلس ستيل 304 وتشطيب أسود مط، ومعاها علاقة وخرطوم وسماعة يد. الشكل الهندسي والأسود المط بيمشي مع الحمامات الحديثة.",
    "descEn": "A square ALFA shower set in 304 stainless steel with a matte black finish, with the holder, hose and hand shower included. The clean geometry and matte black suit modern bathrooms.",
    "price": 795,
    "code": "AL 100",
    "featured": false,
    "sample": false,
    "img": "ss-square-black.webp",
    "altAr": "سماعة دش مربعة أسود مط برأس مربع وسماعة يد",
    "altEn": "Matte black square shower set with a square head and hand shower",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "سماعة دش كاملة"
      ],
      [
        "الشكل",
        "مربع"
      ],
      [
        "الخامة",
        "ستانلس ستيل 304"
      ],
      [
        "التشطيب",
        "أسود مط"
      ],
      [
        "الكود",
        "AL 100"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Complete shower set"
      ],
      [
        "Shape",
        "Square"
      ],
      [
        "Material",
        "304 stainless steel"
      ],
      [
        "Finish",
        "Matte black"
      ],
      [
        "Code",
        "AL 100"
      ]
    ]
  },
  {
    "slug": "shower-al100-rose",
    "cat": "showers",
    "nameAr": "سماعة دش مربعة روز جولد",
    "nameEn": "Square Shower Set, Rose Gold",
    "shortAr": "المربعة بتشطيب روز جولد لامع.",
    "shortEn": "The square set in a polished rose gold finish.",
    "descAr": "سماعة دش مربعة بخامة ستانلس ستيل 304 وتشطيب روز جولد لامع، بعلاقة وخرطوم وسماعة يد. لون دافي بيدي إحساس فخم من غير ما يكون صارخ.",
    "descEn": "A square shower set in 304 stainless steel with a polished rose gold finish, holder, hose and hand shower included. A warm tone that reads rich without shouting.",
    "price": 861,
    "code": "AL 100",
    "featured": false,
    "sample": false,
    "img": "ss-square-rose.webp",
    "altAr": "سماعة دش مربعة روز جولد برأس مربع وسماعة يد",
    "altEn": "Rose gold square shower set with a square head and hand shower",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "سماعة دش كاملة"
      ],
      [
        "الشكل",
        "مربع"
      ],
      [
        "الخامة",
        "ستانلس ستيل 304"
      ],
      [
        "التشطيب",
        "روز جولد لامع"
      ],
      [
        "الكود",
        "AL 100"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Complete shower set"
      ],
      [
        "Shape",
        "Square"
      ],
      [
        "Material",
        "304 stainless steel"
      ],
      [
        "Finish",
        "Polished rose gold"
      ],
      [
        "Code",
        "AL 100"
      ]
    ]
  },
  {
    "slug": "shower-al200-black",
    "cat": "showers",
    "nameAr": "سماعة دش دائرية أسود مط",
    "nameEn": "Round Shower Set, Matte Black",
    "shortAr": "رأس دائري بذراع، وسماعة يد على علاقة.",
    "shortEn": "Round head on an arm, hand shower on its holder.",
    "descAr": "سماعة دش دائرية من ألفا بخامة ستانلس ستيل 304 وتشطيب أسود مط، ومعاها علاقة وخرطوم وسماعة يد. أبسط شكل في العيلة، وبيتباع أكتر من غيره.",
    "descEn": "A round ALFA shower set in 304 stainless steel with a matte black finish, plus holder, hose and hand shower. The simplest shape in the family, and the one that sells most.",
    "price": 760,
    "code": "AL 200",
    "featured": false,
    "sample": false,
    "img": "ss-round-black.webp",
    "altAr": "سماعة دش دائرية أسود مط برأس دائري وسماعة يد",
    "altEn": "Matte black round shower set with a round head and hand shower",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "سماعة دش كاملة"
      ],
      [
        "الشكل",
        "دائري"
      ],
      [
        "الخامة",
        "ستانلس ستيل 304"
      ],
      [
        "التشطيب",
        "أسود مط"
      ],
      [
        "الكود",
        "AL 200"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Complete shower set"
      ],
      [
        "Shape",
        "Round"
      ],
      [
        "Material",
        "304 stainless steel"
      ],
      [
        "Finish",
        "Matte black"
      ],
      [
        "Code",
        "AL 200"
      ]
    ]
  },
  {
    "slug": "shower-al200-rose",
    "cat": "showers",
    "nameAr": "سماعة دش دائرية روز جولد",
    "nameEn": "Round Shower Set, Rose Gold",
    "shortAr": "الدائرية بتشطيب روز جولد لامع.",
    "shortEn": "The round set in polished rose gold.",
    "descAr": "سماعة دش دائرية بخامة ستانلس ستيل 304 وتشطيب روز جولد لامع، بعلاقة وخرطوم وسماعة يد. شكلها هادي وبتمشي مع الرخامة البيج والأخشاب الفاتحة.",
    "descEn": "A round shower set in 304 stainless steel with a polished rose gold finish, holder, hose and hand shower included. Quiet on the eye, and it sits well with beige marble and pale wood.",
    "price": 828,
    "code": "AL 200",
    "featured": true,
    "sample": false,
    "img": "ss-round-rose.webp",
    "altAr": "سماعة دش دائرية روز جولد برأس دائري وسماعة يد",
    "altEn": "Rose gold round shower set with a round head and hand shower",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "سماعة دش كاملة"
      ],
      [
        "الشكل",
        "دائري"
      ],
      [
        "الخامة",
        "ستانلس ستيل 304"
      ],
      [
        "التشطيب",
        "روز جولد لامع"
      ],
      [
        "الكود",
        "AL 200"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Complete shower set"
      ],
      [
        "Shape",
        "Round"
      ],
      [
        "Material",
        "304 stainless steel"
      ],
      [
        "Finish",
        "Polished rose gold"
      ],
      [
        "Code",
        "AL 200"
      ]
    ]
  },
  {
    "slug": "shower-k100-black",
    "cat": "showers",
    "nameAr": "سماعة دش كوهلر مربعة أسود مط",
    "nameEn": "Kohler Square Shower Set in Brass, Matte Black",
    "shortAr": "نسخة النحاس من السماعة المربعة.",
    "shortEn": "The brass version of the square set.",
    "descAr": "سماعة دش مربعة من عيلة كوهلر بتاعة ألفا: جسم نحاس وتشطيب أسود مط، بعلاقة وخرطوم وسماعة يد. النحاس بيتحمل أكتر ووزنه محسوس في الإيد.",
    "descEn": "A square shower set from ALFA's Kohler line: a brass body in matte black, with holder, hose and hand shower. Brass takes more wear, and you feel the weight in the hand.",
    "price": 1833,
    "code": "K 100",
    "featured": false,
    "sample": false,
    "img": "ss-square-brass.webp",
    "altAr": "سماعة دش كوهلر مربعة أسود مط من النحاس",
    "altEn": "Kohler square shower set in brass with a matte black finish",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "سماعة دش كاملة"
      ],
      [
        "الشكل",
        "مربع"
      ],
      [
        "الخامة",
        "نحاس"
      ],
      [
        "التشطيب",
        "أسود مط"
      ],
      [
        "الكود",
        "K 100"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Complete shower set"
      ],
      [
        "Shape",
        "Square"
      ],
      [
        "Material",
        "Brass"
      ],
      [
        "Finish",
        "Matte black"
      ],
      [
        "Code",
        "K 100"
      ]
    ]
  },
  {
    "slug": "shower-k200-black",
    "cat": "showers",
    "nameAr": "سماعة دش كوهلر دائرية أسود مط",
    "nameEn": "Kohler Round Shower Set in Brass, Matte Black",
    "shortAr": "دائرية نحاس، أثقل وأمتن في العيلة.",
    "shortEn": "Round brass set, the heaviest in the family.",
    "descAr": "سماعة دش دائرية من عيلة كوهلر: جسم نحاس وتشطيب أسود مط، بعلاقة وخرطوم وسماعة يد. أغلى من الستانلس لأن الخامة نحاس، وده اللي بيفرق في العمر.",
    "descEn": "A round shower set from the Kohler line: brass body, matte black finish, with holder, hose and hand shower. Pricier than stainless because of the brass, and that is what shows up in the years it lasts.",
    "price": 1833,
    "code": "K 200",
    "featured": true,
    "sample": false,
    "img": "ss-brass-black.webp",
    "altAr": "سماعة دش كوهلر دائرية أسود مط من النحاس",
    "altEn": "Kohler round shower set in brass with a matte black finish",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "سماعة دش كاملة"
      ],
      [
        "الشكل",
        "دائري"
      ],
      [
        "الخامة",
        "نحاس"
      ],
      [
        "التشطيب",
        "أسود مط"
      ],
      [
        "الكود",
        "K 200"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Complete shower set"
      ],
      [
        "Shape",
        "Round"
      ],
      [
        "Material",
        "Brass"
      ],
      [
        "Finish",
        "Matte black"
      ],
      [
        "Code",
        "K 200"
      ]
    ]
  },
  {
    "slug": "rainhead-30",
    "cat": "showers",
    "nameAr": "طاسة دش دفن مستطيلة ٣٠ سم",
    "nameEn": "Recessed Rain Head, 30 cm",
    "shortAr": "طاسة دفن للأسقف، كروم من برة وأسود من جوة.",
    "shortEn": "Ceiling-recessed head, chrome outside and black inside.",
    "descAr": "طاسة دش مستطيلة ٣٠ سم بتتركب دفن في السقف، ABS بتشطيب كروم من برة ووش أسود من جوة. بتدي مطر مظبوط على مساحة الحمام من غير ذراع بارز.",
    "descEn": "A 30 cm rectangular head that sits flush in the ceiling. ABS with a chrome outside and a black face inside. It gives an even rain over the shower area without an arm sticking out of the wall.",
    "price": 1615,
    "code": "61",
    "featured": false,
    "sample": false,
    "img": "rainhead-abs.webp",
    "altAr": "طاسة دش دفن مستطيلة ٣٠ سم كروم بوش أسود",
    "altEn": "Recessed rectangular rain head, 30 cm, chrome with a black face",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "طاسة دش دفن"
      ],
      [
        "المقاس",
        "٣٠ سم"
      ],
      [
        "الخامة",
        "ABS"
      ],
      [
        "التشطيب",
        "كروم × أسود"
      ],
      [
        "الكود",
        "61"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Recessed rain head"
      ],
      [
        "Size",
        "30 cm"
      ],
      [
        "Material",
        "ABS"
      ],
      [
        "Finish",
        "Chrome × black"
      ],
      [
        "Code",
        "61"
      ]
    ]
  },
  {
    "slug": "outlet-top-square-gold",
    "cat": "outlets",
    "nameAr": "مخرج دفن علوي مربع ٤٠ سم جولد",
    "nameEn": "Top Concealed Outlet, Square 40 cm, Gold",
    "shortAr": "بلاطة نحاس مربعة بمحبس وذراع دش.",
    "shortEn": "Square brass plate with a valve and shower arm.",
    "descAr": "مخرج دش دفن علوي من النحاس، بلاطة مربعة ٤٠ سم بتشطيب جولد لامع، بمحبس تحكم وذراع للرأس. بيتركب جوة الحيطة وبيطلع منه الدش.",
    "descEn": "A top concealed shower outlet in brass: a 40 cm square plate in polished gold with a control valve and a shower arm. It sets into the wall and the shower comes off it.",
    "price": 760,
    "code": "20",
    "featured": false,
    "sample": false,
    "img": "outlet-square-gold.webp",
    "altAr": "مخرج دش دفن علوي مربع جولد من النحاس",
    "altEn": "Square top concealed shower outlet in gold brass",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "مخرج دفن علوي"
      ],
      [
        "المقاس",
        "٤٠ سم"
      ],
      [
        "الخامة",
        "نحاس"
      ],
      [
        "التشطيب",
        "جولد لامع"
      ],
      [
        "الكود",
        "20"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Top concealed outlet"
      ],
      [
        "Size",
        "40 cm"
      ],
      [
        "Material",
        "Brass"
      ],
      [
        "Finish",
        "Polished gold"
      ],
      [
        "Code",
        "20"
      ]
    ]
  },
  {
    "slug": "outlet-top-square-rose",
    "cat": "outlets",
    "nameAr": "مخرج دفن علوي مربع ٤٠ سم روز جولد",
    "nameEn": "Top Concealed Outlet, Square 40 cm, Rose Gold",
    "shortAr": "نفس المخرج بتشطيب روز جولد لامع.",
    "shortEn": "The same outlet in polished rose gold.",
    "descAr": "مخرج دش دفن علوي من النحاس، بلاطة مربعة ٤٠ سم بتشطيب روز جولد لامع، بمحبس تحكم وذراع للرأس. نفس مقاس الجولد بالظبط، والفرق في اللون.",
    "descEn": "A top concealed shower outlet in brass: a 40 cm square plate in polished rose gold with a control valve and a shower arm. Exactly the same size as the gold one, only the colour changes.",
    "price": 760,
    "code": "21",
    "featured": false,
    "sample": false,
    "img": "outlet-square-rose.webp",
    "altAr": "مخرج دش دفن علوي مربع روز جولد من النحاس",
    "altEn": "Square top concealed shower outlet in rose gold brass",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "مخرج دفن علوي"
      ],
      [
        "المقاس",
        "٤٠ سم"
      ],
      [
        "الخامة",
        "نحاس"
      ],
      [
        "التشطيب",
        "روز جولد لامع"
      ],
      [
        "الكود",
        "21"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Top concealed outlet"
      ],
      [
        "Size",
        "40 cm"
      ],
      [
        "Material",
        "Brass"
      ],
      [
        "Finish",
        "Polished rose gold"
      ],
      [
        "Code",
        "21"
      ]
    ]
  },
  {
    "slug": "outlet-bottom-square-gold",
    "cat": "outlets",
    "nameAr": "مخرج دفن سفلي بالمحول مربع جولد",
    "nameEn": "Bottom Concealed Outlet with Diverter, Square, Gold",
    "shortAr": "بلاطة مربعة بمحبس ومحول للسماعة اليد.",
    "shortEn": "Square plate with a valve and a diverter for the hand shower.",
    "descAr": "مخرج دش دفن سفلي من النحاس، بلاطة مربعة بتشطيب جولد لامع، بمحبس تحكم ومحول يوزّع بين الرأس والسماعة اليد. مناسب لو بتجهز الحمام من الأول.",
    "descEn": "A bottom concealed shower outlet in brass: a square plate in polished gold with a control valve and a diverter that switches between the head and the hand shower. The right piece when you are fitting the bathroom from scratch.",
    "price": 849,
    "code": "52",
    "featured": true,
    "sample": false,
    "img": "outlet-diverter-square.webp",
    "altAr": "مخرج دش دفن سفلي بالمحول مربع جولد من النحاس",
    "altEn": "Square bottom concealed shower outlet with diverter in gold brass",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "مخرج دفن سفلي بمحول"
      ],
      [
        "الشكل",
        "مربع"
      ],
      [
        "الخامة",
        "نحاس"
      ],
      [
        "التشطيب",
        "جولد لامع"
      ],
      [
        "الكود",
        "52"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Bottom concealed outlet with diverter"
      ],
      [
        "Shape",
        "Square"
      ],
      [
        "Material",
        "Brass"
      ],
      [
        "Finish",
        "Polished gold"
      ],
      [
        "Code",
        "52"
      ]
    ]
  },
  {
    "slug": "outlet-bottom-round-rose",
    "cat": "outlets",
    "nameAr": "مخرج دفن سفلي بالمحول دائري روز جولد",
    "nameEn": "Bottom Concealed Outlet with Diverter, Round, Rose Gold",
    "shortAr": "نسخة دائرية بالمحول، روز جولد.",
    "shortEn": "The round diverter version, in rose gold.",
    "descAr": "مخرج دش دفن سفلي من النحاس، بلاطة دائرية بتشطيب روز جولد لامع، بمحبس تحكم ومحول. بيتباع مع السماعة اللي على نفس اللون.",
    "descEn": "A bottom concealed shower outlet in brass: a round plate in polished rose gold with a control valve and a diverter. It goes with the shower set in the same colour.",
    "price": 760,
    "code": "58",
    "featured": false,
    "sample": false,
    "img": "outlet-round-rose.webp",
    "altAr": "مخرج دش دفن سفلي بالمحول دائري روز جولد",
    "altEn": "Round bottom concealed shower outlet with diverter in rose gold",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "مخرج دفن سفلي بمحول"
      ],
      [
        "الشكل",
        "دائري"
      ],
      [
        "الخامة",
        "نحاس"
      ],
      [
        "التشطيب",
        "روز جولد لامع"
      ],
      [
        "الكود",
        "58"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Bottom concealed outlet with diverter"
      ],
      [
        "Shape",
        "Round"
      ],
      [
        "Material",
        "Brass"
      ],
      [
        "Finish",
        "Polished rose gold"
      ],
      [
        "Code",
        "58"
      ]
    ]
  },
  {
    "slug": "drain-30",
    "cat": "drains",
    "nameAr": "صفاية شاور طول ٣٠ سم",
    "nameEn": "Linear Shower Drain, 30 cm",
    "shortAr": "صفاية خطية ستانلس، أقصر مقاس.",
    "shortEn": "Linear stainless drain, the shortest size.",
    "descAr": "صفاية شاور خطية بعرض ٥.٥ سم وطول ٣٠ سم، ستانلس ستيل 304 بتشطيب كروم وملمس تاتش. بتتركب في أرضية الحمام الدش وبتاخد المية بسرعة.",
    "descEn": "A linear shower drain 5.5 cm wide and 30 cm long, 304 stainless steel with a chrome touch finish. It sets into the shower floor and takes the water away fast.",
    "price": 935,
    "code": "80",
    "featured": false,
    "sample": false,
    "img": "drain-30.webp",
    "altAr": "صفاية شاور خطية ستانلس كروم ٣٠ سم",
    "altEn": "Linear stainless steel shower drain, chrome, 30 cm",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "صفاية شاور خطية"
      ],
      [
        "العرض",
        "٥.٥ سم"
      ],
      [
        "الطول",
        "٣٠ سم"
      ],
      [
        "الخامة",
        "ستانلس ستيل 304"
      ],
      [
        "التشطيب",
        "كروم تاتش"
      ],
      [
        "الكود",
        "80"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Linear shower drain"
      ],
      [
        "Width",
        "5.5 cm"
      ],
      [
        "Length",
        "30 cm"
      ],
      [
        "Material",
        "304 stainless steel"
      ],
      [
        "Finish",
        "Chrome touch"
      ],
      [
        "Code",
        "80"
      ]
    ]
  },
  {
    "slug": "drain-40",
    "cat": "drains",
    "nameAr": "صفاية شاور طول ٤٠ سم",
    "nameEn": "Linear Shower Drain, 40 cm",
    "shortAr": "مقاس ٤٠ سم للحمامات المتوسطة.",
    "shortEn": "The 40 cm size for a mid-size bathroom.",
    "descAr": "صفاية شاور خطية ٥.٥ × ٤٠ سم، ستانلس ستيل 304 بتشطيب كروم وملمس تاتش. المقاس اللي بيمشي في معظم الحمامات.",
    "descEn": "A linear shower drain, 5.5 × 40 cm, 304 stainless steel with a chrome touch finish. The size that fits most bathrooms.",
    "price": 1050,
    "code": "81",
    "featured": false,
    "sample": false,
    "img": "drain-40.webp",
    "altAr": "صفاية شاور خطية ستانلس كروم ٤٠ سم",
    "altEn": "Linear stainless steel shower drain, chrome, 40 cm",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "صفاية شاور خطية"
      ],
      [
        "العرض",
        "٥.٥ سم"
      ],
      [
        "الطول",
        "٤٠ سم"
      ],
      [
        "الخامة",
        "ستانلس ستيل 304"
      ],
      [
        "التشطيب",
        "كروم تاتش"
      ],
      [
        "الكود",
        "81"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Linear shower drain"
      ],
      [
        "Width",
        "5.5 cm"
      ],
      [
        "Length",
        "40 cm"
      ],
      [
        "Material",
        "304 stainless steel"
      ],
      [
        "Finish",
        "Chrome touch"
      ],
      [
        "Code",
        "81"
      ]
    ]
  },
  {
    "slug": "drain-50",
    "cat": "drains",
    "nameAr": "صفاية شاور طول ٥٠ سم",
    "nameEn": "Linear Shower Drain, 50 cm",
    "shortAr": "مقاس ٥٠ سم للحمام الكبير.",
    "shortEn": "The 50 cm size for a large bathroom.",
    "descAr": "صفاية شاور خطية ٥.٥ × ٥٠ سم، ستانلس ستيل 304 بتشطيب كروم وملمس تاتش. بتغطي مساحة دش أوسع وتقلل تجميع المية.",
    "descEn": "A linear shower drain, 5.5 × 50 cm, 304 stainless steel with a chrome touch finish. It covers a wider shower area and leaves less standing water.",
    "price": 1165,
    "code": "82",
    "featured": false,
    "sample": false,
    "img": "drain-50.webp",
    "altAr": "صفاية شاور خطية ستانلس كروم ٥٠ سم",
    "altEn": "Linear stainless steel shower drain, chrome, 50 cm",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "صفاية شاور خطية"
      ],
      [
        "العرض",
        "٥.٥ سم"
      ],
      [
        "الطول",
        "٥٠ سم"
      ],
      [
        "الخامة",
        "ستانلس ستيل 304"
      ],
      [
        "التشطيب",
        "كروم تاتش"
      ],
      [
        "الكود",
        "82"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Linear shower drain"
      ],
      [
        "Width",
        "5.5 cm"
      ],
      [
        "Length",
        "50 cm"
      ],
      [
        "Material",
        "304 stainless steel"
      ],
      [
        "Finish",
        "Chrome touch"
      ],
      [
        "Code",
        "82"
      ]
    ]
  },
  {
    "slug": "drain-60",
    "cat": "drains",
    "nameAr": "صفاية شاور طول ٦٠ سم",
    "nameEn": "Linear Shower Drain, 60 cm",
    "shortAr": "أطول مقاس، للحمامات الواسعة.",
    "shortEn": "The longest size, for wide bathrooms.",
    "descAr": "صفاية شاور خطية ٥.٥ × ٦٠ سم، ستانلس ستيل 304 بتشطيب كروم وملمس تاتش. أكبر مقاس في العيلة، وبتدّي شكل نضيف في أرضية الدش.",
    "descEn": "A linear shower drain, 5.5 × 60 cm, 304 stainless steel with a chrome touch finish. The largest in the family, and it gives a clean line in the shower floor.",
    "price": 1275,
    "code": "83",
    "featured": true,
    "sample": false,
    "img": "drain-chrome.webp",
    "altAr": "صفاية شاور خطية ستانلس كروم ٦٠ سم",
    "altEn": "Linear stainless steel shower drain, chrome, 60 cm",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "صفاية شاور خطية"
      ],
      [
        "العرض",
        "٥.٥ سم"
      ],
      [
        "الطول",
        "٦٠ سم"
      ],
      [
        "الخامة",
        "ستانلس ستيل 304"
      ],
      [
        "التشطيب",
        "كروم تاتش"
      ],
      [
        "الكود",
        "83"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Linear shower drain"
      ],
      [
        "Width",
        "5.5 cm"
      ],
      [
        "Length",
        "60 cm"
      ],
      [
        "Material",
        "304 stainless steel"
      ],
      [
        "Finish",
        "Chrome touch"
      ],
      [
        "Code",
        "83"
      ]
    ]
  },
  {
    "slug": "holder-chrome",
    "cat": "accessories",
    "nameAr": "علاقة سماعة ايديال كروم",
    "nameEn": "Hand Shower Holder, Ideal, Chrome",
    "shortAr": "علاقة حائط للسماعة اليد، موديل ايديال.",
    "shortEn": "Wall holder for the hand shower, Ideal model.",
    "descAr": "علاقة سماعة يد بتتركب على الحيطة، موديل ايديال بتشطيب كروم. بتتحرك عشان تظبط زاوية السماعة، وبتتباع لوحدها لو العلاقة القديمة باظت.",
    "descEn": "A wall-mounted holder for the hand shower, Ideal model, chrome finish. It tilts to set the angle, and you can buy it on its own when an old holder gives up.",
    "price": 39,
    "code": "72",
    "featured": false,
    "sample": false,
    "img": "holder-chrome.webp",
    "altAr": "علاقة سماعة يد كروم بتثبيت حائط",
    "altEn": "Chrome hand shower holder with wall fixing",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "علاقة سماعة يد"
      ],
      [
        "الموديل",
        "ايديال"
      ],
      [
        "التشطيب",
        "كروم"
      ],
      [
        "الكود",
        "72"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Hand shower holder"
      ],
      [
        "Model",
        "Ideal"
      ],
      [
        "Finish",
        "Chrome"
      ],
      [
        "Code",
        "72"
      ]
    ]
  },
  {
    "slug": "holder-gold",
    "cat": "accessories",
    "nameAr": "علاقة سماعة ايديال جولد",
    "nameEn": "Hand Shower Holder, Ideal, Gold",
    "shortAr": "نفس العلاقة بتشطيب جولد لامع.",
    "shortEn": "The same holder in polished gold.",
    "descAr": "علاقة سماعة يد موديل ايديال بتشطيب جولد لامع. بتكمّل السماعة الجولد وتخلي الطقم شكله واحد.",
    "descEn": "An Ideal hand shower holder in polished gold. It matches the gold shower set so the whole thing reads as one piece.",
    "price": 88,
    "code": "73",
    "featured": false,
    "sample": false,
    "img": "holder-gold.webp",
    "altAr": "علاقة سماعة يد جولد لامع",
    "altEn": "Polished gold hand shower holder",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "علاقة سماعة يد"
      ],
      [
        "الموديل",
        "ايديال"
      ],
      [
        "التشطيب",
        "جولد لامع"
      ],
      [
        "الكود",
        "73"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Hand shower holder"
      ],
      [
        "Model",
        "Ideal"
      ],
      [
        "Finish",
        "Polished gold"
      ],
      [
        "Code",
        "73"
      ]
    ]
  },
  {
    "slug": "holder-black",
    "cat": "accessories",
    "nameAr": "علاقة سماعة ايديال أسود مط",
    "nameEn": "Hand Shower Holder, Ideal, Matte Black",
    "shortAr": "نفس العلاقة بتشطيب أسود مط.",
    "shortEn": "The same holder in matte black.",
    "descAr": "علاقة سماعة يد موديل ايديال بتشطيب أسود مط. أنسب حاجة لو السماعة عندك أسود مط.",
    "descEn": "An Ideal hand shower holder in matte black. The right match when your shower set is matte black.",
    "price": 82,
    "code": "76",
    "featured": false,
    "sample": false,
    "img": "holder-black.webp",
    "altAr": "علاقة سماعة يد أسود مط",
    "altEn": "Matte black hand shower holder",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "علاقة سماعة يد"
      ],
      [
        "الموديل",
        "ايديال"
      ],
      [
        "التشطيب",
        "أسود مط"
      ],
      [
        "الكود",
        "76"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Hand shower holder"
      ],
      [
        "Model",
        "Ideal"
      ],
      [
        "Finish",
        "Matte black"
      ],
      [
        "Code",
        "76"
      ]
    ]
  },
  {
    "slug": "shattaf-kohler",
    "cat": "accessories",
    "nameAr": "شطاف اتوماتيك كوهلر ٢ نظام",
    "nameEn": "Automatic Shattaf, Kohler, 2 Settings",
    "shortAr": "شطاف ABS بنظامين وخرطوم حراري.",
    "shortEn": "ABS shattaf with two settings and a thermal hose.",
    "descAr": "شطاف اتوماتيك من عيلة كوهلر، ABS بتشطيب أسود، بنظامين (رش ومركز) وخرطوم حراري. بيتركب على مخرج المية العادي.",
    "descEn": "An automatic shattaf from the Kohler line: ABS in black, two settings (spray and centre) and a thermal hose. It fits a standard water outlet.",
    "price": 390,
    "code": "—",
    "featured": true,
    "sample": false,
    "img": "shattaf-black.webp",
    "altAr": "شطاف اتوماتيك أسود بنظامين وخرطوم",
    "altEn": "Black automatic shattaf with two settings and a hose",
    "stockAr": "متوفر عند المورد",
    "stockEn": "In stock at the supplier",
    "specsAr": [
      [
        "النوع",
        "شطاف اتوماتيك"
      ],
      [
        "الأنظمة",
        "٢ نظام"
      ],
      [
        "الخامة",
        "ABS"
      ],
      [
        "التشطيب",
        "أسود"
      ],
      [
        "الكود",
        "—"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Automatic shattaf"
      ],
      [
        "Settings",
        "2"
      ],
      [
        "Material",
        "ABS"
      ],
      [
        "Finish",
        "Black"
      ],
      [
        "Code",
        "—"
      ]
    ]
  },
  {
    "slug": "mirror-80",
    "cat": "mirrors",
    "nameAr": "مراية دائرية بإضاءة ٨٠ سم",
    "nameEn": "Round Backlit Mirror, 80 cm",
    "shortAr": "إطار ذهبي رفيع وإضاءة خلفية دافية.",
    "shortEn": "Slim gold rim with warm light behind it.",
    "descAr": "مراية دائرية قطر ٨٠ سم بإطار ذهبي رفيع وإضاءة خلفية دافية. الإضاءة من ورا المراية بتدي هالة على الحيطة، والمراية نفسها بتفضل نضيفة من غير لمبات ظاهرة.",
    "descEn": "A round mirror, 80 cm across, with a slim gold rim and warm light behind it. The light from behind gives a halo on the wall, and the face stays clean with no bulbs on show.",
    "price": null,
    "code": "",
    "featured": true,
    "sample": true,
    "img": "mirror-80.webp",
    "altAr": "مراية دائرية بإطار ذهبي وإضاءة خلفية",
    "altEn": "Round mirror with a slim gold rim and backlight",
    "stockAr": "بيتأكد من المورد",
    "stockEn": "Confirmed with the supplier",
    "specsAr": [
      [
        "النوع",
        "مراية دائرية بإضاءة"
      ],
      [
        "القطر",
        "٨٠ سم"
      ],
      [
        "الإطار",
        "ذهبي رفيع"
      ],
      [
        "الإضاءة",
        "خلفية دافية"
      ],
      [
        "الكود والسعر",
        "من المورد — لسه مش متوفرين"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Round backlit mirror"
      ],
      [
        "Diameter",
        "80 cm"
      ],
      [
        "Rim",
        "Slim gold"
      ],
      [
        "Light",
        "Warm, from behind"
      ],
      [
        "Code and price",
        "From the supplier, not yet confirmed"
      ]
    ]
  },
  {
    "slug": "mirror-60",
    "cat": "mirrors",
    "nameAr": "مراية دائرية بإضاءة ٦٠ سم",
    "nameEn": "Round Backlit Mirror, 60 cm",
    "shortAr": "نفس المراية بمقاس أصغر للحمامات الصغيرة.",
    "shortEn": "The same mirror, smaller, for a small bathroom.",
    "descAr": "نفس المراية الدائرية بإطار ذهبي رفيع وإضاءة خلفية دافية، بقطر ٦٠ سم. مناسبة للحمامات الصغيرة أو الحمام اللي فيه مراية تانية.",
    "descEn": "The same round mirror with a slim gold rim and warm light behind it, 60 cm across. Good for a small bathroom, or one that already has a second mirror.",
    "price": null,
    "code": "",
    "featured": false,
    "sample": true,
    "img": "mirror-60.webp",
    "altAr": "مراية دائرية ٦٠ سم بإطار ذهبي وإضاءة خلفية",
    "altEn": "60 cm round mirror with a slim gold rim and backlight",
    "stockAr": "بيتأكد من المورد",
    "stockEn": "Confirmed with the supplier",
    "specsAr": [
      [
        "النوع",
        "مراية دائرية بإضاءة"
      ],
      [
        "القطر",
        "٦٠ سم"
      ],
      [
        "الإطار",
        "ذهبي رفيع"
      ],
      [
        "الإضاءة",
        "خلفية دافية"
      ],
      [
        "الكود والسعر",
        "من المورد — لسه مش متوفرين"
      ]
    ],
    "specsEn": [
      [
        "Type",
        "Round backlit mirror"
      ],
      [
        "Diameter",
        "60 cm"
      ],
      [
        "Rim",
        "Slim gold"
      ],
      [
        "Light",
        "Warm, from behind"
      ],
      [
        "Code and price",
        "From the supplier, not yet confirmed"
      ]
    ]
  }
];
