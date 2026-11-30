import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:"Sales AI | مساعد التسويق الذكي",description:"منصة عربية لإدارة التسويق وصناعة المحتوى"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ar" dir="rtl"><body>{children}</body></html>}
