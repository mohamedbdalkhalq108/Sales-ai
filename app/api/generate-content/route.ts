import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const platforms = ["facebook", "instagram", "tiktok", "linkedin", "youtube", "x"] as const;
const formats = ["post", "story", "reel", "video", "carousel"] as const;

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "يجب تسجيل الدخول أولاً." }, { status: 401 });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "لم يتم إعداد GEMINI_API_KEY على الخادم." }, { status: 500 });

    const input = await request.json();
    const idea = typeof input.idea === "string" ? input.idea.trim().slice(0, 2500) : "";
    const platform = platforms.includes(input.platform) ? input.platform : "facebook";
    const contentType = formats.includes(input.contentType) ? input.contentType : "post";
    const tone = typeof input.tone === "string" ? input.tone.slice(0, 60) : "احترافي وجذاب";
    const audience = typeof input.audience === "string" ? input.audience.trim().slice(0, 300) : "";
    const offer = typeof input.offer === "string" ? input.offer.trim().slice(0, 300) : "";
    if (!idea) return NextResponse.json({ error: "اكتب فكرة المنشور أولاً." }, { status: 400 });

    const prompt = `أنت وكيل تسويق رقمي عربي محترف داخل Sales AI. أنشئ محتوى ${contentType} لمنصة ${platform}.
الفكرة الأساسية: ${idea}
نبرة العلامة: ${tone}
الجمهور المستهدف: ${audience || "الجمهور المناسب للمنتج أو الخدمة"}
تفاصيل العرض المؤكدة: ${offer || "لا يوجد عرض محدد"}
المطلوب:
- عنوان قصير واضح.
- نص منشور مناسب لطبيعة المنصة وشكل المحتوى.
- دعوة واحدة واضحة لاتخاذ إجراء.
- من 3 إلى 7 وسوم ذات صلة، بدون تكرار.
- اقتراح بصري قصير للصورة أو الفيديو.
- اقتراح وقت نشر مناسب بصيغة وصفية فقط، لا تنشئ موعداً فعلياً.
لا تخترع أسعاراً أو خصومات أو مواصفات أو وعوداً. إذا لم تتوفر معلومة فلا تذكرها.
أعد JSON صالحاً فقط بهذه المفاتيح: title, caption, call_to_action, hashtags (array of strings), visual_idea, best_time_hint. اجعل جميع القيم باللغة العربية عدا الوسوم عند الحاجة.`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(apiKey),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 1000, responseMimeType: "application/json" }
        }),
        signal: AbortSignal.timeout(30000)
      }
    );
    const data = await response.json();
    if (!response.ok) return NextResponse.json({ error: data?.error?.message || "تعذر الاتصال بخدمة Gemini." }, { status: response.status >= 500 ? 502 : 400 });

    const raw = data?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || "").join("").trim();
    if (!raw) return NextResponse.json({ error: "لم يُرجع Gemini محتوى." }, { status: 502 });
    let content;
    try {
      content = JSON.parse(raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, ""));
    } catch {
      return NextResponse.json({ error: "وصل رد غير منسق من Gemini. أعد المحاولة." }, { status: 502 });
    }
    const hashtags = Array.isArray(content.hashtags)
      ? content.hashtags.filter((tag: unknown) => typeof tag === "string").slice(0, 7)
      : [];
    return NextResponse.json({
      content: {
        title: String(content.title || "").slice(0, 180),
        caption: String(content.caption || ""),
        call_to_action: String(content.call_to_action || ""),
        hashtags,
        visual_idea: String(content.visual_idea || ""),
        best_time_hint: String(content.best_time_hint || "")
      }
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "حدث خطأ أثناء إنشاء المحتوى. تحقق من الاتصال ثم أعد المحاولة." }, { status: 500 });
  }
}
