// use socket

// src/app/layout.tsx
import { getMessages } from 'next-intl/server';
import { cookies } from 'next/headers';
import LayoutContent from './LayoutContent';
import Providers from './providers';
import SocketRoot from './SocketRoot';          
import "./globals.css";

const RTL_LOCALES = ['ar'];

async function getLocale(): Promise<string> {
  const cookieStore = await cookies();
  return cookieStore.get('NEXT_LOCALE')?.value || 'ar';
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  const isRTL = RTL_LOCALES.includes(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} dir={isRTL ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <body className="bg-white select-none" suppressHydrationWarning>
        <Providers messages={messages} locale={locale}>
          <SocketRoot>                           
            <LayoutContent isRTL={isRTL} locale={locale}>
              {children}
            </LayoutContent>
          </SocketRoot>
        </Providers>
      </body>
    </html>
  );
}