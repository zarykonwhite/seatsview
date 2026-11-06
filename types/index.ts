export interface Venue {
  id: string;
  name: string;
  location: string;
  image: string;
  views: string;
  capacity: string;
  likes: string;
  rating: number;
}

export interface Banner {
  id: string;
  image: string;
  title: string;
  description: string;
  link: string;
  type: 'hero' | 'sponsor';
}