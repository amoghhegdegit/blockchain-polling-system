// Poll templates for quick poll creation
export const pollTemplates = [
  {
    id: 'yes-no',
    name: 'Yes/No Poll',
    description: 'Simple binary choice poll',
    icon: '✓',
    category: 'general',
    template: {
      title: '',
      description: '',
      options: ['Yes', 'No'],
      category: 'general',
      tags: [],
      duration: 7 // days
    }
  },
  {
    id: 'multiple-choice',
    name: 'Multiple Choice',
    description: 'Poll with 3-5 options',
    icon: '📝',
    category: 'general',
    template: {
      title: '',
      description: '',
      options: ['Option 1', 'Option 2', 'Option 3'],
      category: 'general',
      tags: [],
      duration: 7
    }
  },
  {
    id: 'rating-scale',
    name: 'Rating Scale',
    description: '1-5 star rating poll',
    icon: '⭐',
    category: 'general',
    template: {
      title: '',
      description: '',
      options: ['1 Star', '2 Stars', '3 Stars', '4 Stars', '5 Stars'],
      category: 'general',
      tags: [],
      duration: 14
    }
  },
  {
    id: 'product-feedback',
    name: 'Product Feedback',
    description: 'Collect product feedback',
    icon: '💡',
    category: 'business',
    template: {
      title: 'How would you rate our product?',
      description: 'We value your feedback to improve our product.',
      options: ['Excellent', 'Good', 'Average', 'Poor', 'Very Poor'],
      category: 'business',
      tags: ['feedback', 'product'],
      duration: 30
    }
  },
  {
    id: 'event-planning',
    name: 'Event Planning',
    description: 'Plan events and gatherings',
    icon: '🎉',
    category: 'social',
    template: {
      title: 'When should we schedule the event?',
      description: 'Help us find the best time for everyone.',
      options: ['This Weekend', 'Next Weekend', 'Weekday Evening', 'Next Month'],
      category: 'social',
      tags: ['event', 'planning'],
      duration: 7
    }
  },
  {
    id: 'team-decision',
    name: 'Team Decision',
    description: 'Make team decisions',
    icon: '👥',
    category: 'business',
    template: {
      title: 'Team Decision Poll',
      description: 'Let\'s make this decision together as a team.',
      options: ['Option A', 'Option B', 'Option C'],
      category: 'business',
      tags: ['team', 'decision'],
      duration: 3
    }
  },
  {
    id: 'tech-survey',
    name: 'Technology Survey',
    description: 'Technology preferences',
    icon: '💻',
    category: 'technology',
    template: {
      title: 'What\'s your preferred technology?',
      description: 'Share your technology preferences with the community.',
      options: ['React', 'Vue', 'Angular', 'Svelte', 'Other'],
      category: 'technology',
      tags: ['tech', 'survey'],
      duration: 14
    }
  },
  {
    id: 'food-choice',
    name: 'Food Choice',
    description: 'Food and dining polls',
    icon: '🍕',
    category: 'lifestyle',
    template: {
      title: 'What should we order for lunch?',
      description: 'Help us decide on our group meal.',
      options: ['Pizza', 'Chinese', 'Mexican', 'Sandwiches', 'Salads'],
      category: 'lifestyle',
      tags: ['food', 'lunch'],
      duration: 1
    }
  },
  {
    id: 'movie-night',
    name: 'Movie Night',
    description: 'Choose movies to watch',
    icon: '🎬',
    category: 'entertainment',
    template: {
      title: 'What movie should we watch?',
      description: 'Vote for tonight\'s movie selection.',
      options: ['Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi'],
      category: 'entertainment',
      tags: ['movie', 'entertainment'],
      duration: 1
    }
  },
  {
    id: 'learning-topic',
    name: 'Learning Topic',
    description: 'Educational content polls',
    icon: '📚',
    category: 'education',
    template: {
      title: 'What topic should we learn next?',
      description: 'Help us prioritize our learning curriculum.',
      options: ['Web Development', 'Data Science', 'Mobile Apps', 'AI/ML', 'DevOps'],
      category: 'education',
      tags: ['learning', 'education'],
      duration: 7
    }
  },
  {
    id: 'health-wellness',
    name: 'Health & Wellness',
    description: 'Health and fitness polls',
    icon: '🏃‍♂️',
    category: 'health',
    template: {
      title: 'What\'s your preferred workout time?',
      description: 'Help us schedule group fitness activities.',
      options: ['Early Morning', 'Lunch Break', 'Evening', 'Weekend', 'Flexible'],
      category: 'health',
      tags: ['health', 'fitness'],
      duration: 7
    }
  },
  {
    id: 'travel-destination',
    name: 'Travel Destination',
    description: 'Travel and vacation polls',
    icon: '✈️',
    category: 'lifestyle',
    template: {
      title: 'Where should we go for our next trip?',
      description: 'Vote for our group travel destination.',
      options: ['Beach Resort', 'Mountain Retreat', 'City Break', 'Adventure Tour', 'Cultural Tour'],
      category: 'lifestyle',
      tags: ['travel', 'vacation'],
      duration: 14
    }
  }
];

// Get template by ID
export const getTemplateById = (id) => {
  return pollTemplates.find(template => template.id === id);
};

// Get templates by category
export const getTemplatesByCategory = (category) => {
  return pollTemplates.filter(template => template.category === category);
};

// Get all template categories
export const getTemplateCategories = () => {
  const categories = [...new Set(pollTemplates.map(template => template.category))];
  return categories.sort();
};

export default pollTemplates;