// export const upcomingEvents = [
//   {
//     id: 'sh1',
//     title: 'FORMULA 1',
//     subtitle: 'Imola Ignores: Precision, Passion, and Pure Speed',
//     eventName: 'Emilia-Romagna Grand Prix',
//     venueName: 'Autodromo Enzo e Dino Ferrari',
//     location: 'Imola, Italy',
//     dates: 'May 15 - May 17, 2026',
    
//     // Match by name instead of ID
//     venueId: 'Centre Court', 
    
//     mainImage: '/images/events/f1/mainf1.png', 
//     highlights: [
//       '/images/events/png.png',
//       '/images/events/png(1).png',
//       '/images/events/png(2).png',
//       '/images/events/png(6).png',
//     ]
//   },
//   {
//     id: 'sh2',
//     title: 'NBA FINALS',
//     subtitle: 'The Ultimate Showdown',
//     eventName: 'NBA Finals Game 7',
//     venueName: 'TD Garden',
//     location: 'Boston, MA',
//     dates: 'June 18, 2026',
    
//     // Match by name instead of ID
//     venueId: 'Rod Laver Arena',
    
//     mainImage: '/images/events/nba/mainbsk.png',
//     highlights: [
//       '/images/events/png(6).png',
//       '/images/events/png(2).png',
//       '/images/events/png(1).png',
//       '/images/events/png.png',
//     ]
//   }
// ];

export const upcomingEvents = [
  {
    id: 'sh1',
    title: 'FORMULA 1', // The big text on the image
    subtitle: 'Imola Ignores: Precision, Passion, and Pure Speed', // The small text on the image
    eventName: 'Emilia-Romagna Grand Prix', // The bold text in the info section
    venueId: 'Centre Court', // 🚨 Must EXACTLY match the venue name in MongoDB
    dates: 'May 15 - May 17, 2026',
    
    // 🚨 MEDIA SECTION (Left side)
    // You can use local paths like '/images/events/f1/main.jpg' or full R2 URLs
    mediaUrl: '/images/events/f1/mainf1.png', 
    
    // 🚨 HIGHLIGHTS (Right side grid)
    highlights: [
      '/images/events/png.png',
      '/images/events/png(1).png',
      '/images/events/png(2).png',
      '/images/events/png(6).png',
    ]
  },
  {
    id: 'sh2',
    title: 'NBA FINALS',
    subtitle: 'The Ultimate Showdown',
    eventName: 'NBA Finals Game 7',
    venueId: 'Rod Laver Arena', // 🚨 Must EXACTLY match the venue name in MongoDB
    dates: 'June 18, 2026',
    
    mediaUrl: '/images/events/nba/mainbsk.png',
    
    highlights: [
      '/images/events/png(6).png',
      '/images/events/png(2).png',
      '/images/events/png(1).png',
      '/images/events/png.png',
    ]
  }
];