import type {Metadata,Viewport} from 'next';
import './globals.css';
export const metadata:Metadata={title:'OpenInvest Guide',description:'Официальные новости, рынки и инвестиционный тренажёр',manifest:'/manifest.webmanifest',icons:{icon:'/icon-192.png?v=9',apple:'/icon-192.png?v=9'},appleWebApp:{capable:true,statusBarStyle:'black-translucent',title:'OpenInvest'}};
export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:'#030304'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ru"><body>{children}</body></html>;}
