import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { HydrationBoundary } from '@/components/HydrationBoundary';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Rainbow Holidays - Kerala Tour Packages & Vehicle Rentals | Pattambi',
  description: 'Book Kerala tour packages, tempo travellers, buses and cars with Rainbow Holidays, Pattambi. Explore Munnar, Alleppey, Wayanad, Kovalam and more. Best deals guaranteed!',
  keywords: 'Kerala tour packages, vehicle rental Pattambi, tempo traveller Kerala, bus rental Kerala, Munnar tour, Alleppey houseboat',
  openGraph: {
    title: 'Rainbow Holidays - Kerala Tour Packages & Vehicle Rentals',
    description: 'Your trusted travel partner in Kerala. Best tour packages and vehicle rentals from Pattambi.',
    images: [{ url: 'https://images.pexels.com/photos/962464/pexels-photo-962464.jpeg' }],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning={true}>
      <body className={inter.className}>
        <HydrationBoundary>
          <Navbar />
        </HydrationBoundary>
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
