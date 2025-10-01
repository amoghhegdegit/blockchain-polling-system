import { 
  Vote, 
  Building2, 
  Gamepad2, 
  Heart, 
  Briefcase, 
  GraduationCap, 
  Utensils, 
  Plane, 
  Music, 
  Palette,
  Users,
  HelpCircle
} from 'lucide-react';

export const POLL_CATEGORIES = {
  GENERAL: {
    id: 'general',
    name: 'General',
    icon: Vote,
    color: 'bg-blue-500',
    description: 'General polls and discussions'
  },
  POLITICS: {
    id: 'politics',
    name: 'Politics',
    icon: Building2,
    color: 'bg-red-500',
    description: 'Political discussions and voting'
  },
  ENTERTAINMENT: {
    id: 'entertainment',
    name: 'Entertainment',
    icon: Gamepad2,
    color: 'bg-purple-500',
    description: 'Movies, games, TV shows, and entertainment'
  },
  LIFESTYLE: {
    id: 'lifestyle',
    name: 'Lifestyle',
    icon: Heart,
    color: 'bg-pink-500',
    description: 'Health, fitness, and lifestyle choices'
  },
  BUSINESS: {
    id: 'business',
    name: 'Business',
    icon: Briefcase,
    color: 'bg-green-500',
    description: 'Business decisions and workplace topics'
  },
  EDUCATION: {
    id: 'education',
    name: 'Education',
    icon: GraduationCap,
    color: 'bg-indigo-500',
    description: 'Educational topics and learning'
  },
  FOOD: {
    id: 'food',
    name: 'Food & Dining',
    icon: Utensils,
    color: 'bg-orange-500',
    description: 'Food preferences and dining choices'
  },
  TRAVEL: {
    id: 'travel',
    name: 'Travel',
    icon: Plane,
    color: 'bg-cyan-500',
    description: 'Travel destinations and experiences'
  },
  MUSIC: {
    id: 'music',
    name: 'Music',
    icon: Music,
    color: 'bg-yellow-500',
    description: 'Music preferences and artists'
  },
  ART: {
    id: 'art',
    name: 'Art & Design',
    icon: Palette,
    color: 'bg-teal-500',
    description: 'Art, design, and creative topics'
  },
  COMMUNITY: {
    id: 'community',
    name: 'Community',
    icon: Users,
    color: 'bg-emerald-500',
    description: 'Community decisions and local topics'
  },
  OTHER: {
    id: 'other',
    name: 'Other',
    icon: HelpCircle,
    color: 'bg-gray-500',
    description: 'Miscellaneous topics'
  }
};

export const getCategoryById = (categoryId) => {
  return Object.values(POLL_CATEGORIES).find(cat => cat.id === categoryId) || POLL_CATEGORIES.GENERAL;
};

export const getAllCategories = () => {
  return Object.values(POLL_CATEGORIES);
};