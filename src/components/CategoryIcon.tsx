import {
  BookOpen,
  Briefcase,
  Coffee,
  Dumbbell,
  Moon,
  NotebookPen,
  Utensils,
} from 'lucide-react';
import {CategoryId} from '../types';

interface CategoryIconProps {
  category: CategoryId;
  className?: string;
}

export function CategoryIcon({category, className = 'w-5 h-5'}: CategoryIconProps) {
  switch (category) {
    case 'meal':
      return <Utensils className={className} />;
    case 'study':
      return <BookOpen className={className} />;
    case 'homework':
      return <NotebookPen className={className} />;
    case 'exercise':
      return <Dumbbell className={className} />;
    case 'work':
      return <Briefcase className={className} />;
    case 'rest':
      return <Coffee className={className} />;
    case 'sleep':
      return <Moon className={className} />;
  }
}
