import Header from '@/components/ui/Header';
import Link from 'next/link';
import {
  Eye, Star, Shield, Users, Camera, MapPin, Heart, CheckCircle2,
  ArrowRight, Sparkles, MessageSquare, Bookmark, Flag,
} from 'lucide-react';

export const metadata = {
  title: 'About — SeatsView',
  description: 'SeatsView is the community-driven seat review platform. See the real view before you buy your ticket.',
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-24">
      <Header />

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-white/5">
        <div className="absolute inset-0 bg-gradient-to-br from-[#4ade80]/10 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 pt-16 pb-14 text-center relative">
          <div className="inline-flex items-center gap-2 bg-[#4ade80]/10 border border-[#4ade80]/30 rounded-full px-4 py-1.5 mb-6">
            <Sparkles className="w-4 h-4 text-[#4ade80]" />
            <span className="text-[#4ade80] text-xs font-bold uppercase tracking-wider">Community-driven · Since 2026</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight mb-4">
            Every seat has a story.<br />
            <span className="text-[#4ade80]">We help you read it.</span>
          </h1>
          <p className="text-gray-400 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            SeatsView is the place where real fans share the real view from their real seat — so you never buy a ticket blindly again.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-[#4ade80] text-black font-bold px-6 py-3 rounded-xl hover:bg-green-400 transition-colors"
            >
              Explore Seat Views <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="#how-it-works"
              className="inline-flex items-center gap-2 bg-[#1a1a1a] text-white font-bold px-6 py-3 rounded-xl border border-white/10 hover:bg-[#2a2a2a] transition-colors"
            >
              How it works
            </Link>
          </div>
        </div>
      </section>

      {/* THE PROBLEM */}
      <section className="max-w-4xl mx-auto px-4 pt-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            Buying a ticket shouldn&apos;t be a gamble
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            You&apos;ve been there — the official seat map looks perfect, but the actual view is a pole in your face.
            We&apos;ve all wasted money on a bad seat. SeatsView exists to end that.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              icon: MapPin,
              title: 'Seat maps lie',
              text: 'They show you a dot on a chart, not what you actually see when the lights go down.',
            },
            {
              icon: Camera,
              title: 'Stock photos mislead',
              text: 'Official venue photos are taken from the best seats — not the ones you can afford.',
            },
            {
              icon: MessageSquare,
              title: 'Reviews are scattered',
              text: 'Google Maps reviews aren\'t about the seat. Reddit threads don\'t have photos. Nobody puts it together.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-[#141414] rounded-2xl border border-white/5 p-5">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5 text-red-400" />
                </div>
                <h3 className="text-white font-bold mb-1.5">{item.title}</h3>
                <p className="text-gray-400 text-sm">{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* THE SOLUTION */}
      <section className="max-w-4xl mx-auto px-4 pt-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            So we built the fix.
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            SeatsView is the first community platform where every review is attached to a <strong className="text-white">specific seat</strong> —
            with real photos and short videos from people who sat there.
          </p>
        </div>

        <div className="bg-gradient-to-br from-[#141414] to-[#0f0f0f] rounded-3xl border border-[#4ade80]/20 p-6 md:p-10 mb-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            {[
              { icon: Eye, label: 'See the actual view', desc: 'Photos and videos from real seats — not press shots.' },
              { icon: Star, label: 'Rate your experience', desc: 'Rate the view, the comfort, the noise level.' },
              { icon: Users, label: 'Trust the community', desc: 'Reviews come from real fans, moderated for quality.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label}>
                  <div className="w-12 h-12 rounded-full bg-[#4ade80]/20 border border-[#4ade80]/30 flex items-center justify-center mx-auto mb-3">
                    <Icon className="w-6 h-6 text-[#4ade80]" />
                  </div>
                  <h3 className="text-white font-bold mb-1">{item.label}</h3>
                  <p className="text-gray-400 text-sm">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* How it works — anchor target */}
        <h3 id="how-it-works" className="text-white font-bold text-xl mb-5 text-center scroll-mt-24">
          How SeatsView works
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { step: '01', title: 'Find your venue', desc: 'Search by venue, city, or event name.' },
            { step: '02', title: 'Pick your exact seat', desc: 'Block → Row → Seat — see real reviews for that spot.' },
            { step: '03', title: 'Read the truth', desc: 'Photos, videos, and honest reviews from real fans.' },
            { step: '04', title: 'Buy with confidence', desc: 'Know exactly what you\'re getting before you pay.' },
          ].map((item) => (
            <div key={item.step} className="relative bg-[#141414] rounded-2xl border border-white/5 p-5">
              <div className="text-[#4ade80]/40 font-bold text-3xl mb-1">{item.step}</div>
              <h4 className="text-white font-bold mb-1">{item.title}</h4>
              <p className="text-gray-400 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* WHY WE'RE DIFFERENT */}
      <section className="max-w-4xl mx-auto px-4 pt-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            Why people trust SeatsView
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              icon: Shield,
              title: 'Moderated, not a free-for-all',
              text: 'Every review and image is checked by our moderation pipeline — AI + human — before it goes live. Spam, abuse, and misleading content get removed.',
            },
            {
              icon: Camera,
              title: 'Real media, not stock photos',
              text: 'Photos and videos are uploaded directly by the reviewer. No fake promotional images.',
            },
            {
              icon: Star,
              title: 'Seat-level accuracy',
              text: 'Reviews aren\'t just "Venue X" — they\'re for Block 14, Row 14, Seat 14. The exact spot you\'re considering.',
            },
            {
              icon: Heart,
              title: 'Built for fans, by fans',
              text: 'No ticket-selling monopoly. No sponsored placements. Just honest reviews from real people who sat there.',
            },
            {
              icon: Bookmark,
              title: 'Save your favourites',
              text: 'Bookmark reviews you want to come back to. Like the ones that helped. Share your own.',
            },
            {
              icon: Flag,
              title: 'Report anything',
              text: 'Every review and comment has a Report button. If something looks wrong, our moderators review it within 48 hours.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-[#141414] rounded-2xl border border-white/5 p-5">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#4ade80]/15 border border-[#4ade80]/30 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4 h-4 text-[#4ade80]" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold mb-1">{item.title}</h3>
                    <p className="text-gray-400 text-sm">{item.text}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* FOR VENUES */}
      <section className="max-w-4xl mx-auto px-4 pt-16">
        <div className="bg-gradient-to-r from-[#4ade80]/10 to-transparent rounded-3xl border border-[#4ade80]/20 p-6 md:p-10">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex-1">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
                Are you a venue or event partner?
              </h2>
              <p className="text-gray-400 mb-4">
                Venues love SeatsView because it turns their seating chart into a living, breathing recommendation engine.
                Real fans see real views — and buy more confidently. Reach out to discuss partnership options.
              </p>
              <Link
                href="/partner"
                className="inline-flex items-center gap-2 bg-[#4ade80] text-black font-bold px-6 py-3 rounded-xl hover:bg-green-400 transition-colors"
              >
                Become a Partner <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-[#4ade80]/20 border border-[#4ade80]/30 flex items-center justify-center flex-shrink-0">
              <Shield className="w-12 h-12 md:w-16 md:h-16 text-[#4ade80]" />
            </div>
          </div>
        </div>
      </section>

      {/* COMMUNITY VALUES */}
      <section className="max-w-4xl mx-auto px-4 pt-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            What we stand for
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            'Honest reviews from real people who sat there',
            'Moderation that protects real users and blocks bad actors',
            'No hidden sponsored placements — the truth comes first',
            'Full control over your data — delete anytime',
            'Built for the love of live events and the thrill of the perfect seat',
            'Free to use — for everyone',
          ].map((value) => (
            <div key={value} className="flex items-start gap-3 bg-[#141414] rounded-xl border border-white/5 p-4">
              <CheckCircle2 className="w-5 h-5 text-[#4ade80] flex-shrink-0 mt-0.5" />
              <span className="text-gray-300 text-sm">{value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="max-w-4xl mx-auto px-4 pt-16 text-center">
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
          Ready to see the real view?
        </h2>
        <p className="text-gray-400 mb-6">
          Join the community. Share your seat. Help someone else buy with confidence.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-[#4ade80] text-black font-bold px-8 py-3 rounded-xl hover:bg-green-400 transition-colors text-base"
          >
            Explore SeatsView <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/sign-in"
            className="inline-flex items-center gap-2 bg-[#1a1a1a] text-white font-bold px-8 py-3 rounded-xl border border-white/10 hover:bg-[#2a2a2a] transition-colors text-base"
          >
            Sign in
          </Link>
        </div>
      </section>

      {/* FOOTER LINKS */}
      <div className="max-w-4xl mx-auto px-4 pt-16 text-center text-gray-500 text-xs">
        <div className="flex flex-wrap justify-center gap-4 mb-3">
          <Link href="/faq" className="hover:text-[#4ade80]">FAQ</Link>
          <Link href="/partner" className="hover:text-[#4ade80]">Partner</Link>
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