import Header from '@/components/ui/Header';
import Link from 'next/link';

export const metadata = {
  title: 'Legal — SeatsView',
  description: 'SeatsView Terms of Service, Privacy Policy, Data Deletion and contact information.',
};

export default async function LegalPage({
  searchParams,
}: {
  searchParams: Promise<{ embed?: string }>;
}) {
  const params = await searchParams;
  const isEmbed = params?.embed === '1';

  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-24">
      {!isEmbed && <Header />}
      <div className={`max-w-3xl mx-auto px-4 ${isEmbed ? 'pt-4' : 'pt-10'}`}>
        {!isEmbed && (
          <>
            <h1 className="text-3xl font-bold text-white mb-2">Legal</h1>
            <p className="text-gray-500 text-sm mb-6">
              Terms of Service · Privacy Policy · Data Deletion
            </p>
            <p className="text-gray-500 text-sm mb-8">
              Last updated: 25 December 2026
            </p>

            {/* Quick navigation */}
            <div className="bg-[#141414] border border-white/10 rounded-xl p-4 mb-8">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Jump to section</p>
              <div className="flex flex-wrap gap-2 text-sm">
                <a href="#terms" className="text-[#4ade80] hover:underline">Terms of Service</a>
                <span className="text-gray-600">·</span>
                <a href="#privacy" className="text-[#4ade80] hover:underline">Privacy Policy</a>
                <span className="text-gray-600">·</span>
                <a href="#data-deletion" className="text-[#4ade80] hover:underline">Data Deletion</a>
                <span className="text-gray-600">·</span>
                <a href="#contact" className="text-[#4ade80] hover:underline">Contact</a>
              </div>
            </div>
          </>
        )}

        <div className="space-y-12 text-gray-300 text-sm leading-relaxed">

          {/* ═══════════════════════════════════════════════════════════════════
              PART A — TERMS OF SERVICE
          ═══════════════════════════════════════════════════════════════════ */}
          <div id="terms" className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-white mb-6 pb-2 border-b border-white/10">Terms of Service</h2>

            <div className="space-y-8">
              {/* Acceptance */}
              <section>
                <h3 className="text-white font-bold text-lg mb-2">1. Acceptance</h3>
                <p>
                  By accessing or using SeatsView (&quot;the Service&quot;), you agree to these Terms. If you do not agree, do not use the Service.
                  The Service is operated as a community platform for sharing views and reviews of seats at live-event venues.
                </p>
              </section>

              {/* Eligibility — 18+ */}
              <section>
                <h3 className="text-white font-bold text-lg mb-2">2. Eligibility</h3>
                <p>
                  You must be at least <strong>18 years of age</strong> to use SeatsView. The Service is intended for adults only.
                  If you are under 18, you may not create an account or post content. By using the Service you confirm you are 18 or older
                  and have the legal capacity to agree to these Terms. We do not knowingly allow users under 18 to create accounts or post content,
                  and we will delete any account found to belong to a person under 18.
                </p>
              </section>

              {/* Accounts */}
              <section>
                <h3 className="text-white font-bold text-lg mb-2">3. Accounts</h3>
                <p>
                  Sign-in is via Google OAuth. You are responsible for the activity that occurs under your account.
                  You must provide accurate information and may not impersonate another person or entity.
                </p>
              </section>

              {/* User Content */}
              <section>
                <h3 className="text-white font-bold text-lg mb-2">4. Your Content</h3>
                <p>
                  You retain ownership of the reviews, images, videos and comments you post (&quot;Your Content&quot;). By posting, you grant SeatsView
                  a worldwide, non-exclusive, royalty-free licence to host, display, reproduce and distribute Your Content as part of the Service.
                </p>
                <p className="mt-2">
                  You confirm that you own or have the necessary rights to post Your Content, and that it does not infringe the rights of others.
                  If you post images or videos of other people, you are responsible for obtaining any necessary consent.
                </p>
              </section>

              {/* Community Guidelines */}
              <section>
                <h3 className="text-white font-bold text-lg mb-2">5. Community Guidelines</h3>
                <p>You agree not to post or upload content that:</p>
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>Is unlawful, defamatory, obscene, or otherwise objectionable</li>
                  <li>Promotes or incites violence, hatred, or harassment based on race, religion, gender, sexual orientation, disability or nationality</li>
                  <li>Contains nudity, sexual content, or sexual content involving minors</li>
                  <li>Contains someone else&apos;s personal or private information (e.g. phone numbers, addresses, ticket barcodes)</li>
                  <li>Is spam, phishing, malware, or commercial solicitation</li>
                  <li>Infringes any third-party copyright, trademark or other proprietary right</li>
                  <li>Impersonates any person or entity</li>
                </ul>
                <p className="mt-2">
                  We use a combination of automated tools and human moderation to review content. We may remove or restrict content that violates these Terms,
                  and may suspend or terminate accounts that repeatedly violate them.
                </p>
              </section>

              {/* Moderation */}
              <section>
                <h3 className="text-white font-bold text-lg mb-2">6. Moderation</h3>
                <p>
                  We may (but are not obliged to) review, edit, remove or restrict any content at our discretion. Content may be flagged by our moderation tools,
                  by other users, or by you. We may place flagged content in a review queue before it becomes publicly visible.
                </p>
                <p className="mt-2">
                  Automated checks may flag content for manual review. Flagging does not mean the content is permanently removed. You can appeal by contacting
                  our grievance contact (see §10).
                </p>
              </section>

              {/* Copyright / DMCA */}
              <section>
                <h3 className="text-white font-bold text-lg mb-2">7. Copyright &amp; DMCA</h3>
                <p>
                  If you believe content on SeatsView infringes your copyright, you may submit a takedown notice to our designated DMCA agent:
                </p>
                <div className="bg-[#141414] border border-white/10 rounded-xl p-4 mt-2 text-gray-300">
                  <p><strong>DMCA Agent:</strong> SeatsView Copyright Agent</p>
                  <p>Email: <a href="mailto:legal@seatsview.com" className="text-[#4ade80] hover:underline">legal@seatsview.com</a></p>
                </div>
                <p className="mt-2">
                  Your notice must include: identification of the copyrighted work, identification of the infringing material with URL, your contact details,
                  a good-faith statement, and a statement under penalty of perjury that the information is accurate and that you are authorised to act on behalf
                  of the copyright owner.
                </p>
                <p className="mt-2">
                  We will respond promptly to valid DMCA notices. Repeated infringement may result in account termination.
                </p>
              </section>

              {/* CSAM */}
              <section>
                <h3 className="text-white font-bold text-lg mb-2">8. Child Safety (CSAM)</h3>
                <p>
                  SeatsView strictly prohibits any content involving sexual abuse or exploitation of minors. Any such content is removed immediately and reported
                  to the appropriate authorities (NCMEC — National Center for Missing &amp; Exploited Children — and law enforcement).
                </p>
                <p className="mt-2">
                  We use Cloudflare&apos;s CSAM Scanning Tool and automated moderation to detect known abusive material. If you encounter such content,
                  report it immediately via the in-app &quot;Report&quot; button or email{' '}
                  <a href="mailto:legal@seatsview.com" className="text-[#4ade80] hover:underline">legal@seatsview.com</a>.
                </p>
              </section>

              {/* Prohibited use */}
              <section>
                <h3 className="text-white font-bold text-lg mb-2">9. Prohibited Use</h3>
                <p>You may not:</p>
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>Attempt to circumvent, disable, or interfere with security, rate limiting or moderation features</li>
                  <li>Use automated bots, scrapers, or scripts to access the Service without written permission</li>
                  <li>Upload viruses or malicious code</li>
                  <li>Reverse engineer or attempt to extract source code except as permitted by law</li>
                  <li>Use the Service for any illegal purpose</li>
                </ul>
              </section>

              {/* Grievance Officer — India IT Rules */}
              <section>
                <h3 className="text-white font-bold text-lg mb-2">10. Grievance Officer (India IT Rules)</h3>
                <p>
                  In compliance with the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021, we publish the details of our
                  Grievance Officer:
                </p>
                <div className="bg-[#141414] border border-white/10 rounded-xl p-4 mt-2 text-gray-300">
                  <p><strong>Grievance Officer:</strong> SeatsView</p>
                  <p>Email: <a href="mailto:legal@seatsview.com" className="text-[#4ade80] hover:underline">legal@seatsview.com</a></p>
                  <p>Jurisdiction: Uttar Pradesh, India</p>
                  <p>Response time: acknowledgement within 48 hours; resolution within 15 days of receipt</p>
                </div>
                <p className="mt-2">
                  Complaints about content are acknowledged within 48 hours. Content may be taken down within 36 hours if directed by a court or government order,
                  or within 2 hours for complaints about intimate images or content exposing private areas.
                </p>
              </section>

              {/* Disclaimer */}
              <section>
                <h3 className="text-white font-bold text-lg mb-2">11. Disclaimer</h3>
                <p>
                  Reviews and seat views are user-generated opinions and do not represent the views of SeatsView. We do not verify every review.
                  SeatsView is provided &quot;as is&quot; without warranties of any kind.
                </p>
              </section>

              {/* Limitation of liability */}
              <section>
                <h3 className="text-white font-bold text-lg mb-2">12. Limitation of Liability</h3>
                <p>
                  To the maximum extent permitted by law, SeatsView shall not be liable for any indirect, incidental, special or consequential damages arising from
                  your use of the Service.
                </p>
              </section>

              {/* Changes */}
              <section>
                <h3 className="text-white font-bold text-lg mb-2">13. Changes to These Terms</h3>
                <p>
                  We may update these Terms from time to time. Material changes will be announced on this page with an updated &quot;last updated&quot; date.
                  Your continued use of the Service after changes constitutes acceptance.
                </p>
              </section>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════════════
              PART B — PRIVACY POLICY
          ═══════════════════════════════════════════════════════════════════ */}
          <div id="privacy" className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-white mb-6 pb-2 border-b border-white/10">Privacy Policy</h2>

            <div className="space-y-8">
              <section>
                <h3 className="text-white font-bold text-lg mb-2">1. Information We Collect</h3>
                <p>We collect the following information when you use SeatsView:</p>
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li><strong>Account data</strong> — your name, email address, and profile picture from Google OAuth when you sign in.</li>
                  <li><strong>Content you post</strong> — reviews, comments, images, and videos you upload, along with the venue, block, row, and seat you associate with them.</li>
                  <li><strong>Usage data</strong> — page views, timestamps, and a hashed version of your IP address used for view counting and rate limiting. We do not store your raw IP address.</li>
                  <li><strong>Device data</strong> — browser type, operating system, and device type (mobile / desktop / tablet) collected in aggregate for analytics.</li>
                  <li><strong>Session cookies</strong> — a single cookie set by Supabase to keep you signed in.</li>
                </ul>
              </section>

              <section>
                <h3 className="text-white font-bold text-lg mb-2">2. How We Use Your Information</h3>
                <p>We use the information we collect to:</p>
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>Provide, maintain, and improve the Service</li>
                  <li>Display your reviews, comments, and media to other users</li>
                  <li>Moderate content and keep the community safe</li>
                  <li>Prevent spam, abuse, and fraud (rate limiting, moderation)</li>
                  <li>Respond to your requests and legal notices</li>
                </ul>
                <p className="mt-2">We do not sell your personal information to third parties.</p>
              </section>

              <section>
                <h3 className="text-white font-bold text-lg mb-2">3. Who We Share Your Information With</h3>
                <p>We share data only with the service providers we use to run SeatsView:</p>
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li><strong>Supabase</strong> — authentication (Google OAuth)</li>
                  <li><strong>MongoDB Atlas</strong> — database hosting</li>
                  <li><strong>Cloudflare</strong> — CDN, security, and R2 media storage</li>
                  <li><strong>OpenAI</strong> — text and image moderation (content is sent for automated review only)</li>
                  <li><strong>Cloudflare Workers AI</strong> — video and audio moderation</li>
                  <li><strong>Upstash</strong> — rate limiting</li>
                </ul>
                <p className="mt-2">
                  Each of these providers is bound by their own privacy and security obligations. We do not share your data with advertisers, data brokers,
                  or any other third party.
                </p>
              </section>

              <section>
                <h3 className="text-white font-bold text-lg mb-2">4. Advertising &amp; Analytics</h3>
                <p>
                  SeatsView currently does not use third-party advertising networks or analytics trackers. If this changes in the future, we will update this
                  policy and notify users before any such change takes effect.
                </p>
              </section>

              <section>
                <h3 className="text-white font-bold text-lg mb-2">5. Data Retention</h3>
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li><strong>Active content</strong> — kept for as long as you keep it posted.</li>
                  <li><strong>Deleted content</strong> — retained for 180 days for legal and moderation purposes (per India IT Rules), then permanently removed.</li>
                  <li><strong>Usage / view data</strong> — automatically deleted after 48 hours (TTL).</li>
                  <li><strong>Account data</strong> — kept while your account is active; deleted within 30 days of a deletion request.</li>
                </ul>
              </section>

              <section>
                <h3 className="text-white font-bold text-lg mb-2">6. Your Rights</h3>
                <p>You have the right to:</p>
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li><strong>Access</strong> the personal data we hold about you</li>
                  <li><strong>Correct</strong> inaccurate data (you can edit your username in your profile)</li>
                  <li><strong>Delete</strong> your reviews, comments, and account (see our <a href="#data-deletion" className="text-[#4ade80] hover:underline">Data Deletion</a> section)</li>
                  <li><strong>Object</strong> to our processing — email <a href="mailto:legal@seatsview.com" className="text-[#4ade80] hover:underline">legal@seatsview.com</a></li>
                  <li><strong>Data portability</strong> — request a copy of your data</li>
                </ul>
              </section>

              <section>
                <h3 className="text-white font-bold text-lg mb-2">7. Security</h3>
                <p>
                  We use industry-standard security measures: HTTPS encryption, secure authentication, access controls on our infrastructure, and regular
                  monitoring. No system is 100% secure — if you believe your account has been compromised, contact{' '}
                  <a href="mailto:legal@seatsview.com" className="text-[#4ade80] hover:underline">legal@seatsview.com</a> immediately.
                </p>
              </section>

              <section>
                <h3 className="text-white font-bold text-lg mb-2">8. Children&apos;s Privacy</h3>
                <p>
                  SeatsView is not intended for anyone under 18. We do not knowingly collect personal information from anyone under 18.
                  If you believe a user is under 18, contact <a href="mailto:legal@seatsview.com" className="text-[#4ade80] hover:underline">legal@seatsview.com</a>{' '}
                  and we will delete the account.
                </p>
              </section>

              <section>
                <h3 className="text-white font-bold text-lg mb-2">9. Jurisdiction</h3>
                <p>
                  This Privacy Policy is governed by the laws of India. Any disputes will be handled in the courts of Uttar Pradesh, India.
                </p>
              </section>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════════════
              PART C — DATA DELETION
          ═══════════════════════════════════════════════════════════════════ */}
          <div id="data-deletion" className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-white mb-6 pb-2 border-b border-white/10">Data Deletion</h2>

            <div className="space-y-8">
              <section>
                <h3 className="text-white font-bold text-lg mb-2">How to Request Deletion of Your Data</h3>
                <p>
                  You have full control over the content you post on SeatsView. There are two ways to delete your data:
                </p>

                <div className="bg-[#141414] border border-white/10 rounded-xl p-4 mt-3">
                  <p className="text-white font-bold mb-1">1. Delete a review or comment from the site</p>
                  <p className="text-gray-300">
                    Go to your <Link href="/profile" className="text-[#4ade80] hover:underline">profile page</Link> and click the delete icon
                    on any review. Deleted reviews are hidden immediately, and permanently removed from our systems after 180 days
                    (as required by India IT Rules).
                  </p>
                </div>

                <div className="bg-[#141414] border border-white/10 rounded-xl p-4 mt-3">
                  <p className="text-white font-bold mb-1">2. Request full account deletion</p>
                  <p className="text-gray-300">
                    Email <a href="mailto:legal@seatsview.com" className="text-[#4ade80] hover:underline">legal@seatsview.com</a> from the email address
                    you registered with, with the subject line &quot;Account Deletion Request&quot;. Include your SeatsView username.
                    We will confirm your identity and delete your account and all associated data within 30 days.
                  </p>
                </div>
              </section>

              <section>
                <h3 className="text-white font-bold text-lg mb-2">What Gets Deleted</h3>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Your account and profile (username, email, profile picture)</li>
                  <li>All reviews, comments, and replies you posted</li>
                  <li>All images and videos you uploaded</li>
                  <li>Your likes, bookmarks, and reports</li>
                  <li>Any associated analytics data (anonymized)</li>
                </ul>
              </section>

              <section>
                <h3 className="text-white font-bold text-lg mb-2">Facebook &amp; Google OAuth Data</h3>
                <p>
                  When you sign in with Google or Facebook, we receive only your name, email address, and profile picture from those services.
                  We do not access your Facebook friends, posts, or other data. When you delete your SeatsView account, the token connecting
                  your Google or Facebook account to SeatsView is revoked.
                </p>
                <p className="mt-2">
                  To remove SeatsView from your Google apps, visit{' '}
                  <a href="https://myaccount.google.com/connections" target="_blank" rel="noopener noreferrer" className="text-[#4ade80] hover:underline">
                    Google Account → Connections
                  </a>. For Facebook, visit{' '}
                  <a href="https://www.facebook.com/settings?tab=applications" target="_blank" rel="noopener noreferrer" className="text-[#4ade80] hover:underline">
                    Facebook Settings → Apps and Websites
                  </a>.
                </p>
              </section>

              <section>
                <h3 className="text-white font-bold text-lg mb-2">Timeline</h3>
                <ul className="list-disc pl-6 space-y-1">
                  <li><strong>Acknowledgement</strong> — within 48 hours of your request</li>
                  <li><strong>Review deletion</strong> — immediate (hidden from the public)</li>
                  <li><strong>Full account deletion</strong> — within 30 days of verified request</li>
                  <li><strong>Permanent removal from backups</strong> — within 90 days</li>
                </ul>
              </section>

              <section>
                <h3 className="text-white font-bold text-lg mb-2">Questions?</h3>
                <p>
                  If you have any questions about data deletion, email{' '}
                  <a href="mailto:legal@seatsview.com" className="text-[#4ade80] hover:underline">legal@seatsview.com</a>.
                </p>
              </section>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════════════
              PART D — CONTACT
          ═══════════════════════════════════════════════════════════════════ */}
          <div id="contact" className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-white mb-6 pb-2 border-b border-white/10">Contact</h2>
            <p>
              For all legal, privacy, and data deletion inquiries:
            </p>
            <div className="bg-[#141414] border border-white/10 rounded-xl p-4 mt-3">
              <p className="text-white"><strong>Email:</strong> <a href="mailto:legal@seatsview.com" className="text-[#4ade80] hover:underline">legal@seatsview.com</a></p>
            </div>
            <p className="mt-3">
              For general support, email{' '}
              <a href="mailto:support@seatsview.com" className="text-[#4ade80] hover:underline">support@seatsview.com</a>.
              See our <Link href="/contact" className="text-[#4ade80] hover:underline">Contact page</Link> for all contact options.
            </p>
            <p className="mt-2 text-gray-500">
              SeatsView · Uttar Pradesh, India
            </p>
          </div>

          {/* Footer — hidden in embed mode */}
          {!isEmbed && (
            <div className="pt-6 border-t border-white/5 text-gray-500 text-xs">
              <p>
                <Link href="/" className="text-[#4ade80] hover:underline">← Back to Home</Link>
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}