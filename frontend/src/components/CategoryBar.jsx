import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Wheat,
  CircleDot,
  Droplets,
  Carrot,
  Apple,
  Milk,
  Flame,
  Coffee,
  Sparkles,
  HeartHandshake,
  Baby,
  FlameKindling,
  Grid,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { getCategories } from '../services/api';

const ICON_MAP = {
  Wheat,
  CircleDot,
  Droplets,
  Carrot,
  Apple,
  Milk,
  Flame,
  Coffee,
  Sparkles,
  HeartHandshake,
  Baby,
  FlameKindling,
};

export default function CategoryBar() {
  const [categories, setCategories] = useState([]);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const scrollRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    getCategories()
      .then((res) => {
        if (res.data.success) {
          setCategories(res.data.categories);
        }
      })
      .catch((err) => console.error('Failed to load categories', err));
  }, []);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [categories]);

  const handleScroll = (direction) => {
    if (scrollRef.current) {
      const offset = direction === 'left' ? -260 : 260;
      scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
      setTimeout(checkScroll, 350);
    }
  };

  return (
    <div className="bg-white border-b border-gray-200/90 shadow-sm shrink-0 relative flex items-center group/bar select-none w-full overflow-hidden">
      {/* Scroll Left Button & Gradient Fade (Desktop) */}
      {canScrollLeft && (
        <div className="hidden sm:flex absolute left-0 top-0 bottom-0 z-20 items-center pl-1 pr-6 bg-gradient-to-r from-white via-white/80 to-transparent">
          <button
            onClick={() => handleScroll('left')}
            title="Scroll Left"
            className="p-1 rounded-full bg-white hover:bg-gray-100 text-gray-700 shadow-md border border-gray-200 transition flex items-center justify-center"
          >
            <ChevronLeft className="w-4 h-4 text-[#2874f0]" />
          </button>
        </div>
      )}

      {/* Categories Scrollable Track */}
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className="w-full px-2.5 sm:px-6 flex items-center gap-1 sm:gap-2 py-1.5 sm:py-2 overflow-x-auto scrollbar-none scroll-smooth"
      >
        {/* All Groceries */}
        <Link
          to="/category/all"
          className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-semibold transition shrink-0 whitespace-nowrap ${
            location.pathname === '/category/all' || location.pathname === '/'
              ? 'bg-blue-50 text-[#2874f0] font-bold border border-blue-200 shadow-sm'
              : 'text-gray-700 hover:bg-gray-100'
          }`}
        >
          <Grid className="w-3.5 h-3.5 text-[#2874f0]" />
          <span>All Groceries</span>
        </Link>

        {categories.map((cat) => {
          const IconComponent = ICON_MAP[cat.icon] || Wheat;
          const isActive = location.pathname === `/category/${cat.slug}`;

          return (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-semibold transition shrink-0 whitespace-nowrap ${
                isActive
                  ? 'bg-blue-600 text-white font-bold shadow-sm'
                  : 'text-gray-700 hover:bg-gray-100 hover:text-blue-600 border border-transparent hover:border-gray-200'
              }`}
            >
              <IconComponent className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-emerald-600'}`} />
              <span>{cat.name}</span>
            </Link>
          );
        })}
      </div>

      {/* Scroll Right Button & Gradient Fade (Desktop) */}
      {canScrollRight && (
        <div className="hidden sm:flex absolute right-0 top-0 bottom-0 z-20 items-center pr-1 pl-6 bg-gradient-to-l from-white via-white/80 to-transparent">
          <button
            onClick={() => handleScroll('right')}
            title="Scroll to see more supermarket aisles"
            className="p-1 rounded-full bg-white hover:bg-gray-100 text-gray-700 shadow-md border border-gray-200 transition flex items-center justify-center animate-pulse hover:animate-none"
          >
            <ChevronRight className="w-4 h-4 text-[#2874f0]" />
          </button>
        </div>
      )}
    </div>
  );
}
