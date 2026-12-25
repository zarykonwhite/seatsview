import Header from '@/components/ui/Header';
import Link from 'next/link';
import {
  ChevronDown, HelpCircle, Shield, Star, Camera, Users, MessageSquare,
  Heart, Bookmark, Flag, Eye, MapPin, ArrowRight, Sparkles, CheckCircle2, Lock,
} from 'lucide-react';

export const metadata = {
  title: 'FAQ — SeatsView',
  description: 'Answers to the most common questions about SeatsView — how it works, why it\'s different, and how we keep the community trustworthy.',
};

function FaqItem({ question, children }: { question: string; children: React.ReactNode }) {
  return (
    <details className="group bg-[#141414] rounded-2xl border border-white/5 overflow-hidden transition-colors hover:border-white/10">
      <summary className="flex items-center justify-between gap-4 p-5 cursor-pointer list-none">
        <span className="text-white font-bold text-base md:text-lg">{question}</span>
        <ChevronDown className="w-5 h-5 text-gray-400 group-open:rotate-180 transition-transform flex-shrink-0" />
      </summary>
      <div className="px-5 pb-5 text-gray-300 text-sm md:text-base leading-relaxed space-y-3">
        {children}
      </div>
    </details>
  );
}

export default function FaqPage() {
  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-24">
      <Header />

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-white/5">
        <div className="absolute inset-0 bg-gradient-to-br from-[#4ade80]/10 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-3xl mx-auto px-4 pt-16 pb-12 text-center relative">
          <div className="inline-flex items-center gap-2 bg-[#4ade80]/10 border border-[#4ade80]/30 rounded-full px-4 py-1.5 mb-6">
            <HelpCircle className="w-4 h-4 text-[#4ade80]" />
            <span className="text-[#4ade80] text-xs font-bold uppercase tracking-wider">Questions, answered</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Everything you need to know
          </h1>
          <p className="text-gray-400 text-base md:text-lg max-w-xl mx-auto">
            How SeatsView works, why it&apos;s different from everything else out there, and how we keep this community trustworthy.
          </p>
        </div>
      </section>

      {/* QUICK STATS */}
      <section className="max-w-3xl mx-auto px-4 pt-10">
        <div className="grid grid-cols-3 gap-3">
          {[
            { value: '100%', label: 'Real fan media' },
            { value: '24/7', label: 'AI + human moderation' },
            { value: 'Free', label: 'For everyone, forever' },
          ].map((stat) => (
            <div key={stat.label} className="bg-[#141414] rounded-2xl border border-white/5 p-4 text-center">
              <p className="text-[#4ade80] text-2xl md:text-3xl font-bold">{stat.value}</p>
              <p className="text-gray-500 text-xs mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ SECTIONS */}
      <section className="max-w-3xl mx-auto px-4 pt-12 space-y-10">

        {/* GETTING STARTED */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#4ade80]" />
            Getting started
          </h2>
          <div className="space-y-3">
            <FaqItem question="What is SeatsView?">
              <p>
                SeatsView is a community-driven seat review platform where real fans share photos, videos, and honest reviews
                of the <strong className="text-white">exact seats</strong> they&apos;ve sat in at live events — concerts, sports, festivals, and cinema.
              </p>
              <p>
                Think of it like Google Maps reviews, but for the exact seat you&apos;re about to buy a ticket for.
                You see the real view before you pay — no surprises, no regrets.
              </p>
            </FaqItem>

            <FaqItem question="How is SeatsView different from seat maps and venue photos?">
              <p>Seat maps and official photos have one big problem: they&apos;re designed to sell seats, not to tell you the truth.</p>
              <div className="bg-[#0f0f0f] rounded-xl p-4 space-y-2 border border-white/5">
                <p className="text-gray-400"><strong className="text-red-400">❌ Seat maps</strong> — show a dot on a chart, not what you actually see.</p>
                <p className="text-gray-400"><strong className="text-red-400">❌ Official photos</strong> — taken from the best seats in the house, not the ones available to you.</p>
                <p className="text-gray-400"><strong className="text-red-400">❌ Google Maps reviews</strong> — about the venue&apos;s parking or hot dogs, not about the seat view.</p>
                <p className="text-gray-400"><strong className="text-red-400">❌ Reddit / forums</strong> — no photos, outdated, and half of it is advertising.</p>
                <p className="text-gray-300 pt-2 border-t border-white/5"><strong className="text-[#4ade80]">✅ SeatsView</strong> — real photos and videos, from the exact seat, posted by real people who sat there, moderated for authenticity.</p>
              </div>
            </FaqItem>

            <FaqItem question="Is SeatsView free?">
              <p>
                <strong className="text-white">Yes — 100% free.</strong> Viewing seats, reading reviews, posting your own reviews, and
                saving favourites are all free. No subscription, no hidden fees, no paywall.
              </p>
              <p>
                We may offer sponsorship slots to cover costs — but they&apos;ll always be clearly labelled, and they will never
                influence which reviews you see or how they&apos;re ranked.
              </p>
            </FaqItem>

            <FaqItem question="Do I need an account to browse?">
              <p>
                <strong className="text-white">No.</strong> You can browse venues, read reviews, and look at media freely without creating an account.
                You only need to sign in when you want to <strong className="text-white">post</strong> a review, <strong className="text-white">like</strong> or{' '}
                <strong className="text-white">bookmark</strong> one, or <strong className="text-white">comment</strong>.
              </p>
              <p>
                Sign-in is quick and secure — one click, no password, no extra form.
              </p>
            </FaqItem>
          </div>
        </div>

        {/* POSTING & REVIEWS */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Camera className="w-5 h-5 text-[#4ade80]" />
            Posting your own reviews
          </h2>
          <div className="space-y-3">
            <FaqItem question="How do I post a review?">
              <p>It&apos;s a simple 3-step process:</p>
              <ol className="list-decimal pl-6 space-y-1">
                <li>Choose the <strong className="text-white">venue</strong>, <strong className="text-white">block</strong>, <strong className="text-white">row</strong>, and <strong className="text-white">seat</strong> you sat in.</li>
                <li>Upload up to 2 photos or 1 short video (15 seconds max) showing what you actually saw.</li>
                <li>Rate the seat from 1–5 stars and write a short review about the experience.</li>
              </ol>
              <p>That&apos;s it. Your review goes live after automated checks (usually in seconds).</p>
            </FaqItem>

            <FaqItem question="What can I upload?">
              <p>SeatsView supports:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li><strong className="text-white">Images</strong> — JPG or PNG, max 3MB each (max 2 images per review)</li>
                <li><strong className="text-white">Video</strong> — MP4 or WebM, max 15 seconds, max 7MB</li>
              </ul>
              <p>
                Photos and videos are checked by our moderation system to keep things safe — nudity, violence, and abusive content are automatically caught
                before your review goes live.
              </p>
            </FaqItem>

            <FaqItem question="Do you edit or fake reviews?">
              <p>
                <strong className="text-white">Never.</strong> We don&apos;t edit, filter, or delete reviews for any reason other than a Community Guidelines violation.
                Our review order is <strong className="text-white">purely chronological</strong> (or by likes) — there are no sponsored placements in the feed.
              </p>
              <p>
                Reviews that violate our guidelines are removed and the reviewer is notified. We keep a moderation log so actions can be audited.
              </p>
            </FaqItem>

            <FaqItem question="Can I delete my review later?">
              <p>
                <strong className="text-white">Yes, anytime.</strong> Go to your <Link href="/profile" className="text-[#4ade80] hover:underline">profile page</Link> and
                click the delete icon on any review. Your review is hidden immediately and permanently removed from our systems after 180 days
                (per India IT Rules).
              </p>
            </FaqItem>
          </div>
        </div>

        {/* TRUST & MODERATION */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#4ade80]" />
            Trust &amp; moderation
          </h2>
          <div className="space-y-3">
            <FaqItem question="How does SeatsView make sure reviews are real?">
              <p>We combine <strong className="text-white">three layers of protection</strong>:</p>
              <div className="space-y-2">
                <div className="bg-[#0f0f0f] rounded-xl p-3 border border-white/5">
                  <p className="text-white font-bold text-sm mb-1">1. Every review is tied to a real signed-in user</p>
                  <p className="text-gray-400 text-sm">Every review has a real account behind it. No anonymous posts.</p>
                </div>
                <div className="bg-[#0f0f0f] rounded-xl p-3 border border-white/5">
                  <p className="text-white font-bold text-sm mb-1">2. Every piece of content is moderated</p>
                  <p className="text-gray-400 text-sm">Text is checked by AI for abuse, hate, and spam. Images and videos are checked by AI vision models for nudity, violence, and illegal content before going live.</p>
                </div>
                <div className="bg-[#0f0f0f] rounded-xl p-3 border border-white/5">
                  <p className="text-white font-bold text-sm mb-1">3. Community reports work</p>
                  <p className="text-gray-400 text-sm">Every review and comment has a Report button. Reported content goes straight to our moderation queue — our moderators review every report.</p>
                </div>
              </div>
            </FaqItem>

            <FaqItem question="What happens if someone posts abusive or fake content?">
              <p>
                Content that violates our <Link href="/terms" className="text-[#4ade80] hover:underline">Community Guidelines</Link> is hidden immediately and reviewed by a moderator.
                Outcomes range from content removal to permanent account suspension — depending on severity.
              </p>
              <p>
                Content that appears illegal (such as sexual content involving minors) is removed and reported to the appropriate authorities,
                as required by law.
              </p>
            </FaqItem>

            <FaqItem question="How do I report a review or comment?">
              <p>
                Every review and comment has a <Flag className="w-4 h-4 inline text-gray-400" /> <strong className="text-white">Report</strong> button.
                Click it, choose a reason (spam, harassment, hate speech, sexual content, violence, copyright, personal info, or other), and submit.
              </p>
              <p>
                Reports are reviewed by a moderator within 48 hours (24h for legal matters). We don&apos;t reveal who reported what.
              </p>
            </FaqItem>

            <FaqItem question="Do you sell my data?">
              <p>
                <strong className="text-white">No.</strong> We don&apos;t sell your personal information to anyone.
                We don&apos;t track you across other sites.
              </p>
              <p>
                The only data we share is with our infrastructure providers (MongoDB Atlas, Supabase, Cloudflare, OpenAI, Upstash) — and only for the purpose of running the service.
                See our <Link href="/terms#privacy" className="text-[#4ade80] hover:underline">Privacy Policy</Link> for full details.
              </p>
            </FaqItem>
          </div>
        </div>

        {/* COMPARISON */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-[#4ade80]" />
            Why SeatsView is the best choice
          </h2>
          <div className="space-y-3">
            <FaqItem question="What makes SeatsView better than Reddit, Google Maps, or Ticketmaster seat maps?">
              <p>Each platform does something well — but none of them show you the <strong className="text-white">real seat view</strong>:</p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left py-2 pr-3 text-gray-500 font-medium">Feature</th>
                      <th className="text-center py-2 px-2 text-[#4ade80] font-bold">SeatsView</th>
                      <th className="text-center py-2 px-2 text-gray-500">Reddit</th>
                      <th className="text-center py-2 px-2 text-gray-500">Google Maps</th>
                      <th className="text-center py-2 px-2 text-gray-500">Seat Maps</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-400">
                    <tr className="border-b border-white/5">
                      <td className="py-2 pr-3">Real seat photos</td>
                      <td className="text-center text-[#4ade80]">✅</td>
                      <td className="text-center">❌</td>
                      <td className="text-center">❌</td>
                      <td className="text-center">❌</td>
                    </tr>
                    <tr className="border-b border-white/5">
                      <td className="py-2 pr-3">Seat-level reviews</td>
                      <td className="text-center text-[#4ade80]">✅</td>
                      <td className="text-center">❌</td>
                      <td className="text-center">❌</td>
                      <td className="text-center">❌</td>
                    </tr>
                    <tr className="border-b border-white/5">
                      <td className="py-2 pr-3">Video views</td>
                      <td className="text-center text-[#4ade80]">✅</td>
                      <td className="text-center">❌</td>
                      <td className="text-center">❌</td>
                      <td className="text-center">❌</td>
                    </tr>
                    <tr className="border-b border-white/5">
                      <td className="py-2 pr-3">AI + human moderation</td>
                      <td className="text-center text-[#4ade80]">✅</td>
                      <td className="text-center">❌</td>
                      <td className="text-center">partial</td>
                      <td className="text-center">❌</td>
                    </tr>
                    <tr className="border-b border-white/5">
                      <td className="py-2 pr-3">No sponsored placements</td>
                      <td className="text-center text-[#4ade80]">✅</td>
                      <td className="text-center">❌</td>
                      <td className="text-center">❌</td>
                      <td className="text-center">❌</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3">Free forever</td>
                      <td className="text-center text-[#4ade80]">✅</td>
                      <td className="text-center">✅</td>
                      <td className="text-center">✅</td>
                      <td className="text-center">✅</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="pt-2">
                <strong className="text-white">Reddit</strong> has good conversations but no photos and no seat-level structure.{' '}
                <strong className="text-white">Google Maps</strong> has reviews but they&apos;re about the venue, not the seat.{' '}
                <strong className="text-white">Seat maps</strong> show you a dot, not the view.{' '}
                <strong className="text-white">SeatsView</strong> is the only platform that puts all of it together — seat-level, photo-backed, moderated, honest.
              </p>
            </FaqItem>

            <FaqItem question="Can I trust the ratings?">
              <p>
                Every rating comes from a signed-in user who posted a review. Ratings are <strong className="text-white">seat-specific</strong> —
                the average rating you see for Block 14, Row 14, Seat 14 is the average of reviews <em>for that exact seat</em>, not the whole venue.
              </p>
              <p>
                We don&apos;t boost ratings for partners or promotions. What you see is what real fans voted.
              </p>
            </FaqItem>
          </div>
        </div>

        {/* ACCOUNT & DATA */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Lock className="w-5 h-5 text-[#4ade80]" />
            Account &amp; data
          </h2>
          <div className="space-y-3">
            <FaqItem question="What happens to my data?">
              <p>
                We collect only what we need to run the service: your sign-in name, email, and profile picture,
                plus the content you post and anonymous usage data. We <strong className="text-white">never sell</strong> your data.
              </p>
              <p>
                Want to delete your account and all data? Email{' '}
                <a href="mailto:legal@seatsview.com" className="text-[#4ade80] hover:underline">legal@seatsview.com</a> — we&apos;ll handle it within 30 days.
                Full details in our <Link href="/terms#data-deletion" className="text-[#4ade80] hover:underline">Data Deletion</Link> section.
              </p>
            </FaqItem>

            <FaqItem question="Why do you need to sign up?">
              <p>
                Two reasons: <strong className="text-white">security</strong> (every review has a real account behind it — no anonymous spam) and{' '}
                <strong className="text-white">simplicity</strong> (one-click sign-in, no password to remember or leak).
              </p>
              <p>
                We only ask for your name, email, and profile picture. We never access your contacts, emails, or any other data.
              </p>
            </FaqItem>

            <FaqItem question="Can I change my username?">
              <p>
                Yes — go to your <Link href="/profile" className="text-[#4ade80] hover:underline">profile page</Link> and click the pencil icon next to your username.
                Usernames are 3–20 characters (letters, numbers, underscores) and must be unique.
              </p>
              <p>
                Note: your old reviews keep the name they were originally posted under — this is intentional so review history is authentic.
              </p>
            </FaqItem>
          </div>
        </div>

        {/* STILL HAVE QUESTIONS */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[#4ade80]" />
            Still have questions?
          </h2>
          <div className="space-y-3">
            <FaqItem question="How do I contact SeatsView?">
              <p>We have dedicated channels for different inquiries:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li><strong className="text-white">General support:</strong> <a href="mailto:support@seatsview.com" className="text-[#4ade80] hover:underline">support@seatsview.com</a></li>
                <li><strong className="text-white">Legal, privacy, DMCA, data deletion:</strong> <a href="mailto:legal@seatsview.com" className="text-[#4ade80] hover:underline">legal@seatsview.com</a></li>
                <li><strong className="text-white">Partnerships:</strong> <a href="mailto:partner@seatsview.com" className="text-[#4ade80] hover:underline">partner@seatsview.com</a></li>
              </ul>
              <p>
                See the full <Link href="/contact" className="text-[#4ade80] hover:underline">Contact page</Link> for response times and more details.
              </p>
            </FaqItem>

            <FaqItem question="I have a feature suggestion or found a bug. Where do I report it?">
              <p>
                Email <a href="mailto:support@seatsview.com" className="text-[#4ade80] hover:underline">support@seatsview.com</a> with the subject line &quot;Suggestion&quot; or &quot;Bug&quot;.
                We read every message. If your idea makes SeatsView better, we&apos;ll build it.
              </p>
            </FaqItem>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="max-w-3xl mx-auto px-4 pt-16 text-center">
        <div className="bg-gradient-to-br from-[#4ade80]/10 to-transparent rounded-3xl border border-[#4ade80]/20 p-8 md:p-10">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            Still want to know more?
          </h2>
          <p className="text-gray-400 mb-6">
            The best way to understand SeatsView is to use it. Start exploring — or post your first review and become part of the community.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-[#4ade80] text-black font-bold px-8 py-3 rounded-xl hover:bg-green-400 transition-colors"
            >
              Explore SeatsView <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/sign-in"
              className="inline-flex items-center gap-2 bg-[#1a1a1a] text-white font-bold px-8 py-3 rounded-xl border border-white/10 hover:bg-[#2a2a2a] transition-colors"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER LINKS */}
      <div className="max-w-3xl mx-auto px-4 pt-12 text-center text-gray-500 text-xs">
        <div className="flex flex-wrap justify-center gap-4 mb-3">
          <Link href="/about" className="hover:text-[#4ade80]">About</Link>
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