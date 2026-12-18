// "use client";

// import { useState } from 'react';
// import { Search } from 'lucide-react';
// import Image from 'next/image';
// import Link from 'next/link';
// import Menu from './Menu';
// import SearchBar from './SearchBar';

// export default function Header() {
//   const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

//   return (
//     <header className="sticky top-0 z-50 bg-[#0f0f0f] border-b border-white/5">
//       <div className="max-w-7xl mx-auto px-4 lg:px-0 h-16 md:h-20 flex items-center justify-between gap-4 relative">
        
//         <Link href="/" className="flex-shrink-0 flex items-center h-full pr-2 rounded-lg transition-all duration-300 hover:bg-white/5">
//           <Image 
//             src="/images/branding/sestsviewlogo-888.png" 
//             alt="SeatsView Logo" 
//             width={400} 
//             height={100} 
//             className="h-7 md:h-8 w-auto object-contain" 
//             priority 
//           />
//         </Link>
        
//         <div className="flex-1 flex justify-end md:justify-center items-center mx-2 md:mx-0">
//           {/* 🚨 MOBILE SEARCH TOGGLE 🚨 */}
//           <button 
//             onClick={() => setIsMobileSearchOpen(true)}
//             className="md:hidden text-gray-400 hover:text-[#4ade80] p-2 rounded-full transition-all"
//           >
//             <Search className="w-6 h-6" />
//           </button>

//           {/* DESKTOP SEARCH BAR */}
//           <div className="hidden md:block w-full max-w-md lg:max-w-xl">
//             <SearchBar />
//           </div>
//         </div>

//         <Menu />
//       </div>

//       {/* 🚨 MOBILE SEARCH OVERLAY 🚨 */}
//       {isMobileSearchOpen && (
//         <div className="fixed inset-0 bg-[#0f0f0f] z-[100] p-4 flex flex-col">
//           <div className="flex items-center justify-between mb-4">
//             <h2 className="text-white font-bold text-lg">Search</h2>
//             <button 
//               onClick={() => setIsMobileSearchOpen(false)}
//               className="text-gray-400 hover:text-white p-2"
//             >
//               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//               </svg>
//             </button>
//           </div>
          
//           <SearchBar isMobile={true} onClose={() => setIsMobileSearchOpen(false)} />
//         </div>
//       )}
//     </header>
//   );
// }

'use client'

import { useState, useEffect } from 'react'
import { Search, LogOut, User } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import Menu from './Menu'
import SearchBar from './SearchBar'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function Header() {
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
    }
    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-50 bg-[#0f0f0f] border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 lg:px-0 h-16 md:h-20 flex items-center justify-between gap-4 relative">
        <Link href="/" className="flex-shrink-0 flex items-center h-full pr-2 rounded-lg transition-all duration-300 hover:bg-white/5">
          <Image
            src="/images/branding/sestsviewlogo-888.png"
            alt="SeatsView Logo"
            width={400}
            height={100}
            className="h-7 md:h-8 w-auto object-contain"
            priority
          />
        </Link>

        <div className="flex-1 flex justify-end md:justify-center items-center mx-2 md:mx-0">
          <button onClick={() => setIsMobileSearchOpen(true)} className="md:hidden text-gray-400 hover:text-[#4ade80] p-2 rounded-full">
            <Search className="w-6 h-6" />
          </button>
          <div className="hidden md:block w-full max-w-md lg:max-w-xl">
            <SearchBar />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-[#4ade80]/20 flex items-center justify-center border border-[#4ade80]/30">
                {user.user_metadata?.avatar_url ? (
                  <img src={user.user_metadata.avatar_url} alt="User" className="w-full h-full rounded-full object-cover" />
                ) : (
                  <User className="w-4 h-4 text-[#4ade80]" />
                )}
              </div>
              <button onClick={handleSignOut} className="hidden md:flex items-center gap-1 text-gray-400 hover:text-white text-sm transition-colors">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link href="/sign-in" className="bg-[#4ade80] text-black font-bold text-sm px-4 py-2 rounded-xl hover:bg-green-400 transition-colors">
              Sign In
            </Link>
          )}
          <Menu />
        </div>
      </div>

      {isMobileSearchOpen && (
        <div className="fixed inset-0 bg-[#0f0f0f] z-[100] p-4 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold text-lg">Search</h2>
            <button onClick={() => setIsMobileSearchOpen(false)} className="text-gray-400 hover:text-white p-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <SearchBar isMobile={true} onClose={() => setIsMobileSearchOpen(false)} />
        </div>
      )}
    </header>
  )
}