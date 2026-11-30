import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
export async function POST(request:Request){
 try{
  const supabase=await createClient();
  const {data:{user},error:authError}=await supabase.auth.getUser();
  if(authError||!user)return NextResponse.json({error:"يجب تسجيل الدخول أولاً."},{status:401});
  const apiKey=process.env.GEMINI_API_KEY;
  if(!apiKey)return NextResponse.json({error:"لم يتم إعداد GEMINI_API_KEY على الخادم."},{status:500});
  const body=await request.json();
  const idea=typeof body.idea==="string"?body.idea.trim().slice(0,3000):"";
  const platform=typeof body.platform==="string"?body.platform.slice(0,40):"Facebook";
  if(!idea)return NextResponse.json({error:"فكرة المنشور مطلوبة."},{status:400});
  const prompt="أنت خبير تسويق رقمي عربي. اكتب منشوراً تسويقياً جذاباً وواضحاً باللغة العربية لمنصة "+platform+".\nالفكرة: "+idea+"\nأخرج نص المنشور مع دعوة لاتخاذ إجراء و3 إلى 6 وسوم مناسبة. لا تخترع أسعاراً أو عروضاً أو حقائق غير مذكورة.";
  const response=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key="+encodeURIComponent(apiKey),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:0.75,maxOutputTokens:700}}),signal:AbortSignal.timeout(25000)});
  const data=await response.json();
  if(!response.ok)return NextResponse.json({error:data?.error?.message||"فشل الاتصال بخدمة Gemini."},{status:response.status>=500?502:400});
  const content=data?.candidates?.[0]?.content?.parts?.map((p:{text?:string})=>p.text||"").join("").trim();
  if(!content)return NextResponse.json({error:"لم يُرجع Gemini محتوى."},{status:502});
  return NextResponse.json({content},{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"حدث خطأ أثناء إنشاء المحتوى."},{status:500});}
}
