import Header from '@/components/ui/Header';
import Link from 'next/link';
import { Mail, Shield, Headphones, Handshake, Clock, MapPin } from 'lucide-react';

export const metadata = {
  title: 'Contact — SeatsView',
  description: 'Contact SeatsView for support, legal, privacy, data deletion, and partnership inquiries.',
};

const CONTACTS = [
  {
    icon: Headphones,
    title: 'General Support',
    email: 'support@seatsview.com',
    description: 'Questions about your account, how SeatsView works, bugs, feature requests, or anything else.',
    responseTime: 'We aim to respond within 3–5 business days.',
    color: 'text-[#4ade80]',
    bg: 'bg-[#4ade80]/10',
    border: 'border-[#4ade80]/30',
  },
  {
    icon: Shield,
    title: 'Legal, Privacy & Data Deletion',
    email: 'legal@seatsview.com',
    description: 'DMCA takedown notices, CSAM reports, privacy requests, data deletion, grievance officer complaints, and other legal matters.',
    responseTime: 'Acknowledgement within 48 hours. Resolution within 15 days.',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
  },
  {
    icon: Handshake,
    title: 'Partnerships',
    email: 'partner@seatsview.com',
    description: 'Venue partnerships, advertising, sponsorships, hotel and ticket-seller collaborations, or any business inquiry.',
    responseTime: 'We aim to respond within 5 business days.',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/30',
  },
];

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-24">
      <Header />

      <div className="max-w-3xl mx-auto px-4 pt-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Contact Us</h1>
          <p className="text-gray-400 text-sm">
            We&apos;re here to help. Choose the right channel for your inquiry below.
          </p>
        </div>

        {/* Contact cards */}
        <div className="space-y-4 mb-8">
          {CONTACTS.map((contact) => {
            const Icon = contact.icon;
            return (
              <div
                key={contact.email}
                className="bg-[#141414] rounded-2xl border border-white/5 p-5"
              >
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl ${contact.bg} border ${contact.border} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-5 h-5 ${contact.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="text-white font-bold text-lg mb-1">{contact.title}</h2>
                    <p className="text-gray-400 text-sm mb-3">{contact.description}</p>

                    <a
                      href={`mailto:${contact.email}`}
                      className="inline-flex items-center gap-2 text-[#4ade80] hover:underline font-medium text-sm break-all"
                    >
                      <Mail className="w-4 h-4 flex-shrink-0" />
                      {contact.email}
                    </a>

                    <div className="flex items-start gap-2 text-gray-500 text-xs mt-2">
                      <Clock className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                      <span>{contact.responseTime}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Before you write to us — FAQ hint */}
        <div className="bg-[#141414] rounded-2xl border border-white/5 p-5 mb-8">
          <h3 className="text-white font-bold mb-2">Before you email us</h3>
          <p className="text-gray-400 text-sm mb-3">
            Many common questions are answered on our FAQ page — it might be faster than waiting for a reply.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/faq"
              className="inline-flex items-center gap-1.5 text-sm text-[#4ade80] hover:underline font-medium"
            >
              Read the FAQ →
            </Link>
            <span className="text-gray-700">|</span>
            <Link
              href="/terms"
              className="inline-flex items-center gap-1.5 text-sm text-[#4ade80] hover:underline font-medium"
            >
              Legal / Privacy / Data Deletion →
            </Link>
          </div>
        </div>

        {/* Address / jurisdiction */}
        <div className="bg-[#141414] rounded-2xl border border-white/5 p-5 mb-8">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-white font-bold mb-1">SeatsView</h3>
              <p className="text-gray-400 text-sm">Uttar Pradesh, India</p>
              <p className="text-gray-500 text-xs mt-2">
                Please note: we do not accept physical mail or in-person visits.
                All inquiries must be sent by email to one of the addresses above.
              </p>
            </div>
          </div>
        </div>

        {/* Legal note */}
        <div className="text-center text-gray-500 text-xs">
          <p>
            For urgent safety or legal matters, email{' '}
            <a href="mailto:legal@seatsview.com" className="text-[#4ade80] hover:underline">
              legal@seatsview.com
            </a>{' '}
            directly.
          </p>
          <p className="mt-2">
            <Link href="/" className="text-[#4ade80] hover:underline">← Back to Home</Link>
          </p>
        </div>
      </div>
    </main>
  );
}