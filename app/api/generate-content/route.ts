import {NextResponse} from "next/server";

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({error:"لم يتم إعداد GEMINI_API_KEY في بيئة تشغيل الخادم."},{status:500});
  try {
    const body = await request.json();
    const idea = typeof body.idea === "string" ? body.idea.trim().slice(0,3000) : "";
    const platform = typeof body.platform === "string" ? body.platform.slice(0,40) : "Facebook";
    if (!idea) return NextResponse.json({error:"فكرة المنشور مطلوبة."},{status:400});
    const prompt = "أنت خبير تسويق رقمي عربي. اكتب منشوراً تسويقياً جذاباً وواضحاً باللغة العربية لمنصة "+platform+".\nالفكرة: "+idea+"\nأخرج نص المنشور مع دعوة لاتخاذ إجراء و3 إلى 6 وسوم مناسبة. لا تخترع أسعاراً أو عروضاً أو حقائق غير مذكورة.";
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key="+encodeURIComponent(apiKey),{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:0.75,maxOutputTokens:700}})
    });
    const data = await response.json();
    if (!response.ok) {
      const message = data?.error?.message || "فشل الاتصال بخدمة Gemini.";
      return NextResponse.json({error:message},{status:response.status});
    }
    const content = data?.candidates?.[0]?.content?.parts?.map((part:{text?:string})=>part.text||"").join("").trim();
    if (!content) return NextResponse.json({error:"لم يُرجع Gemini محتوى. حاول مرة أخرى."},{status:502});
    return NextResponse.json({content});
  } catch {
    return NextResponse.json({error:"حدث خطأ أثناء إنشاء المحتوى."},{status:500});
  }
}
