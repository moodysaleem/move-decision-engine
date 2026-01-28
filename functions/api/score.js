export async function onRequestPost(context) {
  try {
    const body = await context.request.json();

    const uiLang = body.uiLang === "ar" ? "ar" : "en";

    const familySize = Number(body.familySize || 1);
    const profession = String(body.profession || "other");
    const budget = String(body.budget || "mid");
    const goal = String(body.goal || "safety");
    const languages = Array.isArray(body.languages) ? body.languages : [];

    const countries = [
      { country: "Canada", score: 50, reasons: [], warning: "" },
      { country: "Germany", score: 50, reasons: [], warning: "" },
      { country: "Sweden", score: 50, reasons: [], warning: "" },
    ];

    // Family size: safety nets vs cost
    if (familySize >= 4) {
      add(
        countries,
        "Sweden",
        10,
        t(
          "Strong family support systems & stability.",
          "أنظمة دعم قوية للعائلات واستقرار عام.",
          uiLang
        )
      );
      add(
        countries,
        "Germany",
        8,
        t(
          "Good infrastructure and family benefits in many regions.",
          "بنية تحتية قوية ومزايا للعائلات في مناطق عديدة.",
          uiLang
        )
      );
      add(
        countries,
        "Canada",
        -2,
        t(
          "Housing costs can be challenging for larger families in major cities.",
          "تكلفة السكن قد تكون صعبة للعائلات الكبيرة في المدن الرئيسية.",
          uiLang
        )
      );
    }

    // Profession
    if (profession === "it") {
      add(
        countries,
        "Germany",
        10,
        t(
          "Large job market for tech across multiple cities.",
          "سوق وظائف كبير للتقنية في عدة مدن.",
          uiLang
        )
      );
      add(
        countries,
        "Sweden",
        8,
        t(
          "Strong tech ecosystem and work-life balance.",
          "قطاع تقني قوي مع توازن جيد بين العمل والحياة.",
          uiLang
        )
      );
      add(
        countries,
        "Canada",
        6,
        t(
          "Solid tech market, especially around major hubs.",
          "سوق تقني جيد خصوصاً حول المراكز الكبرى.",
          uiLang
        )
      );
    } else if (profession === "healthcare") {
      add(
        countries,
        "Germany",
        9,
        t(
          "Healthcare demand can be strong, but credentialing matters.",
          "الطلب على القطاع الصحي قد يكون قوياً، لكن معادلة الشهادات مهمة.",
          uiLang
        )
      );
      add(
        countries,
        "Sweden",
        7,
        t(
          "Demand exists, but licensing can take time.",
          "يوجد طلب، لكن إجراءات الترخيص قد تأخذ وقتاً.",
          uiLang
        )
      );
      add(
        countries,
        "Canada",
        6,
        t(
          "Demand exists, but credential recognition can be slow.",
          "يوجد طلب، لكن الاعتراف بالمؤهلات قد يكون بطيئاً.",
          uiLang
        )
      );
    } else if (profession === "trades") {
      add(
        countries,
        "Germany",
        8,
        t(
          "Skilled trades can do well; certification paths vary.",
          "المهن الحرفية قد تكون جيدة؛ مسارات الشهادات تختلف.",
          uiLang
        )
      );
      add(
        countries,
        "Canada",
        8,
        t(
          "Trades can be strong, especially outside top metros.",
          "المهن الحرفية قوية خصوصاً خارج المدن الأغلى.",
          uiLang
        )
      );
      add(
        countries,
        "Sweden",
        4,
        t(
          "Opportunities exist but language can be more important.",
          "توجد فرص، لكن اللغة قد تكون أكثر أهمية.",
          uiLang
        )
      );
    }

    // Budget / runway
    if (budget === "low") {
      add(
        countries,
        "Germany",
        8,
        t(
          "Potentially lower upfront cost depending on city and setup.",
          "قد تكون التكلفة الأولية أقل حسب المدينة وطريقة الاستقرار.",
          uiLang
        )
      );
      add(
        countries,
        "Sweden",
        4,
        t(
          "Stability is good, but cost of living can be high.",
          "الاستقرار جيد، لكن تكلفة المعيشة قد تكون مرتفعة.",
          uiLang
        )
      );
      add(
        countries,
        "Canada",
        -6,
        t(
          "High housing costs in many areas can strain low runway.",
          "ارتفاع تكاليف السكن في مناطق عديدة قد يضغط الميزانية المحدودة.",
          uiLang
        )
      );
      warn(
        countries,
        "Canada",
        t(
          "If budget is low, avoid expensive metros at first.",
          "إذا كانت الميزانية محدودة، يُفضّل تجنب المدن الغالية في البداية.",
          uiLang
        )
      );
    } else if (budget === "high") {
      add(
        countries,
        "Canada",
        8,
        t(
          "More flexibility to handle housing and settlement costs.",
          "مرونة أكبر لتحمّل السكن وتكاليف الاستقرار.",
          uiLang
        )
      );
    }

    // Languages (multi-select with comfort level)
    const lvlPoints = (lvl) => {
      if (lvl === "advanced") return 10;
      if (lvl === "intermediate") return 6;
      return 2; // basic
    };

    for (const l of languages) {
      const code = String(l.code || "").toLowerCase();
      const level = String(l.level || "basic").toLowerCase();
      const pts = lvlPoints(level);

      if (code === "en") {
        add(
          countries,
          "Canada",
          Math.min(10, pts),
          t(
            "English comfort improves job and daily-life options.",
            "الراحة في الإنجليزية تُحسّن فرص العمل والحياة اليومية.",
            uiLang
          )
        );
        add(
          countries,
          "Sweden",
          Math.min(5, Math.round(pts / 2)),
          t(
            "English helps initially, but local language helps long-term.",
            "الإنجليزية تساعد في البداية، لكن اللغة المحلية مهمة على المدى الطويل.",
            uiLang
          )
        );
        add(
          countries,
          "Germany",
          Math.min(4, Math.round(pts / 3)),
          t(
            "English can work in some jobs; German helps more.",
            "الإنجليزية قد تكفي لبعض الوظائف؛ الألمانية تساعد أكثر.",
            uiLang
          )
        );
      }

      if (code === "de") {
        add(
          countries,
          "Germany",
          Math.min(12, pts + 2),
          t(
            "German gives a strong advantage for jobs and bureaucracy.",
            "الألمانية تمنح أفضلية قوية للوظائف والإجراءات الرسمية.",
            uiLang
          )
        );
      }

      if (code === "sv") {
        add(
          countries,
          "Sweden",
          Math.min(12, pts + 2),
          t(
            "Swedish gives a strong advantage for integration and jobs.",
            "السويدية تمنح أفضلية قوية للاندماج وفرص العمل.",
            uiLang
          )
        );
      }

      if (code === "fr") {
        add(
          countries,
          "Canada",
          Math.min(6, Math.round(pts / 2) + 2),
          t(
            "French can be an advantage in parts of Canada.",
            "الفرنسية قد تكون ميزة في بعض مناطق كندا.",
            uiLang
          )
        );
      }
    }

    // Goal
    if (goal === "income") {
      add(
        countries,
        "Canada",
        6,
        t(
          "Potential for higher salaries in some sectors.",
          "قد توجد رواتب أعلى في بعض القطاعات.",
          uiLang
        )
      );
      add(
        countries,
        "Germany",
        4,
        t(
          "Strong economy and job market, varies by industry.",
          "اقتصاد قوي وسوق عمل جيد، يختلف حسب المجال.",
          uiLang
        )
      );
      add(
        countries,
        "Sweden",
        2,
        t(
          "Good stability; salaries can be lower than some markets.",
          "استقرار جيد؛ الرواتب قد تكون أقل من بعض الأسواق.",
          uiLang
        )
      );
    } else if (goal === "safety") {
      add(
        countries,
        "Sweden",
        8,
        t(
          "High stability and strong social systems.",
          "استقرار مرتفع وأنظمة اجتماعية قوية.",
          uiLang
        )
      );
      add(
        countries,
        "Germany",
        6,
        t(
          "Strong infrastructure and safety in many areas.",
          "بنية تحتية قوية وأمان في مناطق عديدة.",
          uiLang
        )
      );
    } else if (goal === "passport") {
      add(
        countries,
        "Germany",
        6,
        t(
          "Long-term pathways exist; requirements vary.",
          "توجد مسارات طويلة المدى؛ المتطلبات تختلف.",
          uiLang
        )
      );
      add(
        countries,
        "Canada",
        6,
        t(
          "Immigration pathways exist; requirements vary.",
          "توجد مسارات هجرة؛ المتطلبات تختلف.",
          uiLang
        )
      );
      add(
        countries,
        "Sweden",
        5,
        t(
          "Pathways exist; requirements vary.",
          "توجد مسارات؛ المتطلبات تختلف.",
          uiLang
        )
      );
    } else if (goal === "lifestyle") {
      add(
        countries,
        "Sweden",
        8,
        t(
          "Work-life balance and family life are often a strong fit.",
          "توازن العمل والحياة والحياة العائلية غالباً مناسبة.",
          uiLang
        )
      );
      add(
        countries,
        "Germany",
        5,
        t(
          "Good balance in many regions.",
          "توازن جيد في مناطق كثيرة.",
          uiLang
        )
      );
    } else if (goal === "education") {
      add(
        countries,
        "Germany",
        9,
        t(
          "Often strong study options; details vary by program.",
          "خيارات دراسية قوية غالباً؛ التفاصيل تختلف حسب البرنامج.",
          uiLang
        )
      );
      add(
        countries,
        "Sweden",
        6,
        t(
          "Good options; competition varies.",
          "خيارات جيدة؛ المنافسة تختلف.",
          uiLang
        )
      );
      add(
        countries,
        "Canada",
        6,
        t(
          "Strong institutions; can be expensive.",
          "مؤسسات قوية؛ لكن قد تكون مكلفة.",
          uiLang
        )
      );
      warn(
        countries,
        "Canada",
        t(
          "Education costs can be higher—double-check tuition and funding.",
          "تكاليف الدراسة قد تكون أعلى — تحقق من الرسوم والتمويل.",
          uiLang
        )
      );
    }

    // Clamp scores and sort
    for (const c of countries) {
      c.score = Math.max(0, Math.min(100, c.score));
    }
    countries.sort((a, b) => b.score - a.score);

    // Confidence
    const gap = countries[0].score - countries[1].score;
    const confidence = gap >= 12 ? "High" : gap >= 6 ? "Medium" : "Low";

    return json({ ranked: countries, confidence });
  } catch (e) {
    return json({ error: "bad_request" }, 400);
  }
}

function t(en, ar, uiLang) {
  return uiLang === "ar" ? ar : en;
}

function add(list, name, delta, reason) {
  const obj = list.find(x => x.country === name);
  if (!obj) return;
  obj.score += delta;
  if (reason) obj.reasons.push(reason);
}

function warn(list, name, msg) {
  const obj = list.find(x => x.country === name);
  if (!obj) return;
  obj.warning = msg;
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}
