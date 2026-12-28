import './globals.css'; import type { Metadata } from 'next';
export const metadata: Metadata={title:'IntraMind | Company Knowledge Assistant',description:'Trusted answers from your company knowledge base'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
