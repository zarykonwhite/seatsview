import Header from '@/components/ui/Header';
import Link from 'next/link';
import {
  Handshake, Sparkles, Star, Megaphone, MapPin, Mail, ArrowRight,
  TrendingUp, Eye, Users, CheckCircle2, Clock,
} from 'lucide-react';

export const metadata = {
  title: 'Become a Partner — SeatsView',
  description: 'Showcase your event or brand on SeatsView — Popular Events, Featured banners, the wide ad slot, or a specific venue page. Contact partner@seatsview.com.',
};

const PLACEMENTS = [
  {
    icon: Sparkles,
    title: 'Popular Events (Super Hero)',
    tagline: 'For event organizers',
    description:
      'Launching an event? Put it front and centre at the top of our homepage — the Popular Events carousel. Main media, your event name, the venue, four highlight images, and a direct link to the venue page. This is the first thing every SeatsView visitor sees.',
    bestFor: 'Sports events, concerts, festivals, tours, conferences',
    color: 'text-[#4ade80]',
    bg: 'bg-[#4ade80]/10',
    border: 'border-[#4ade80]/30',
  },
  {
    icon: Star,
    title: 'Featured Banners (Hero)',
    tagline: 'For any brand or event',
    description:
      'Two premium banner slots in the Featured row on the homepage. Your background image, your headline, your subheadline, and a button that links wherever you want — your site, a ticket page, a landing page. Perfect for brand awareness.',
    bestFor: 'Any brand, product, or service',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/30',
  },
  {
    icon: Megaphone,
    title: 'Wide Ad Slot',
    tagline: 'For maximum visibility',
    description:
      'A full-width banner placed between the Trending and Most Visited sections on the homepage. Maximum attention, prime real estate. Your image as the background, your headline, your subheadline, and a button that sends visitors wherever you need them to go.',
    bestFor: 'High-impact campaigns, sponsorships, brand launches',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
  },
  {
    icon: MapPin,
    title: 'Venue Page Placements',
    tagline: 'For venue-specific campaigns',
    description:
      'Want to reach people already looking at a specific venue? We can place your ad on a chosen venue page — reaching an audience that already has a direct interest in that location, event, or atmosphere. Custom placement, discussed per venue.',
    bestFor: 'Local businesses, hotels, restaurants, ticket resellers, venue partners',
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/30',
  },
];

export default function PartnerPage() {
  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-24">
      <Header />

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-white/5">
        <div className="absolute inset-0 bg-gradient-to-br from-[#4ade80]/10 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 pt-16 pb-14 text-center relative">
          <div className="inline-flex items-center gap-2 bg-[#4ade80]/10 border border-[#4ade80]/30 rounded-full px-4 py-1.5 mb-6">
            <Handshake className="w-4 h-4 text-[#4ade80]" />
            <span className="text-[#4ade80] text-xs font-bold uppercase tracking-wider">Partner with SeatsView</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-4">
            Reach a real, engaged audience.
          </h1>
          <p className="text-gray-400 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            SeatsView visitors are fans in the middle of planning their next live experience — they&apos;re looking at venues, seats, and events.
            If you&apos;re organizing an event, selling tickets, or building a brand, there&apos;s a placement for you.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
            <a
              href="mailto:partner@seatsview.com?subject=Partnership%20Inquiry"
              className="inline-flex items-center gap-2 bg-[#4ade80] text-black font-bold px-6 py-3 rounded-xl hover:bg-green-400 transition-colors"
            >
              <Mail className="w-4 h-4" /> Contact partner@seatsview.com
            </a>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-[#1a1a1a] text-white font-bold px-6 py-3 rounded-xl border border-white/10 hover:bg-[#2a2a2a] transition-colors"
            >
              See the site <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* WHY PARTNER */}
      <section className="max-w-4xl mx-auto px-4 pt-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            Why partner with SeatsView?
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            Our audience is highly engaged and actively looking — not passively scrolling.
            Every visitor is researching a real event.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: Eye, label: 'High-intent audience', desc: 'Visitors are planning a real event — booking tickets, planning travel, deciding on seats.' },
            { icon: Users, label: 'Real, engaged community', desc: 'No bots, no fake traffic. Real fans signing in with real accounts.' },
            { icon: TrendingUp, label: 'Premium placements', desc: 'Homepage slots, event carousels, and venue-specific targeting — where your message lands.' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="bg-[#141414] rounded-2xl border border-white/5 p-5 text-center">
                <div className="w-10 h-10 rounded-xl bg-[#4ade80]/10 border border-[#4ade80]/30 flex items-center justify-center mx-auto mb-3">
                  <Icon className="w-5 h-5 text-[#4ade80]" />
                </div>
                <h3 className="text-white font-bold mb-1">{item.label}</h3>
                <p className="text-gray-400 text-sm">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* PLACEMENTS */}
      <section className="max-w-4xl mx-auto px-4 pt-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            Where you can appear
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            Four different placements across the site — from the homepage&apos;s top section to specific venue pages.
          </p>
        </div>

        <div className="space-y-4">
          {PLACEMENTS.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="bg-[#141414] rounded-2xl border border-white/10 p-6">
                <div className="flex flex-col md:flex-row gap-5">
                  <div className={`w-14 h-14 rounded-2xl ${p.bg} border ${p.border} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-7 h-7 ${p.color}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="text-white font-bold text-lg">{p.title}</h3>
                      <span className="text-[10px] uppercase tracking-wider font-bold text-gray-500 bg-white/5 border border-white/10 rounded px-2 py-0.5">
                        {p.tagline}
                      </span>
                    </div>
                    <p className="text-gray-300 text-sm leading-relaxed mb-3">{p.description}</p>
                    <p className="text-xs text-gray-500">
                      <strong className="text-gray-400">Best for:</strong> {p.bestFor}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-4xl mx-auto px-4 pt-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            How it works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { step: '01', title: 'Email us', desc: 'Send us your goal — event, brand, or venue-specific. We reply within 5 business days.' },
            { step: '02', title: 'Plan the placement', desc: 'We discuss placement, timing, creative requirements, and pricing.' },
            { step: '03', title: 'Send your creative', desc: 'Images, headlines, button labels and links. We handle the rest.' },
            { step: '04', title: 'Go live', desc: 'Your banner is live in the chosen section and visible to real users immediately.' },
          ].map((item) => (
            <div key={item.step} className="bg-[#141414] rounded-2xl border border-white/5 p-5">
              <div className="text-[#4ade80]/40 font-bold text-3xl mb-1">{item.step}</div>
              <h4 className="text-white font-bold mb-1">{item.title}</h4>
              <p className="text-gray-400 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* WHAT WE NEED FROM YOU */}
      <section className="max-w-4xl mx-auto px-4 pt-16">
        <div className="bg-[#141414] rounded-2xl border border-white/5 p-6">
          <h2 className="text-white font-bold text-xl mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#4ade80]" />
            What we need from you
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              'A high-resolution image (JPG or PNG) — landscape orientation works best',
              'A clear headline (white, bold)',
              'A short subheadline (green accent colour)',
              'A button label (e.g. "JOIN NOW", "GET TICKETS", "LEARN MORE")',
              'The URL the button should link to',
              'Any specific timing or start/end date you need',
            ].map((item) => (
              <div key={item} className="flex items-start gap-2 text-gray-300 text-sm">
                <CheckCircle2 className="w-4 h-4 text-[#4ade80] flex-shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="max-w-4xl mx-auto px-4 pt-16">
        <div className="bg-gradient-to-br from-[#4ade80]/10 to-transparent rounded-3xl border border-[#4ade80]/30 p-8 md:p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-[#4ade80]/20 border border-[#4ade80]/30 flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-[#4ade80]" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            Let&apos;s talk.
          </h2>
          <p className="text-gray-400 mb-6 max-w-xl mx-auto">
            Every partnership starts with a conversation. Email us and tell us what you want to showcase — we&apos;ll get back to you within 5 business days.
          </p>
          <a
            href="mailto:partner@seatsview.com?subject=Partnership%20Inquiry"
            className="inline-flex items-center gap-2 bg-[#4ade80] text-black font-bold px-8 py-3 rounded-xl hover:bg-green-400 transition-colors text-base"
          >
            <Mail className="w-4 h-4" /> partner@seatsview.com
          </a>
          <p className="text-gray-500 text-xs mt-4 flex items-center justify-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> Response within 5 business days
          </p>
        </div>
      </section>

      {/* FOOTER LINKS */}
      <div className="max-w-4xl mx-auto px-4 pt-16 text-center text-gray-500 text-xs">
        <div className="flex flex-wrap justify-center gap-4 mb-3">
          <Link href="/about" className="hover:text-[#4ade80]">About</Link>
          <Link href="/faq" className="hover:text-[#4ade80]">FAQ</Link>
          <Link href="/contact" className="hover:text-[#4ade80]">Contact</Link>
          <Link href="/terms" className="hover:text-[#4ade80]">Legal</Link>
        </div>
        <p>
          <Link href="/" className="text-[#4ade80] hover:underline">← Back to Home</Link>
        </p>
      </div>
    </main>
  );
}