'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Star, Phone } from 'lucide-react';

const slides = [
  {
    image: 'https://images.pexels.com/photos/962464/pexels-photo-962464.jpeg?auto=compress&cs=tinysrgb&w=1920',
    title: "Discover God's Own Country",
    subtitle: 'Explore Kerala\'s backwaters, hills & beaches with Rainbow Holidays',
    tag: 'Alleppey Backwaters',
  },
  {
    image: 'https://images.pexels.com/photos/1268855/pexels-photo-1268855.jpeg?auto=compress&cs=tinysrgb&w=1920',
    title: 'Misty Hills of Munnar',
    subtitle: 'Wake up to tea gardens and cool mountain air in Kerala\'s crown jewel',
    tag: 'Munnar Tea Gardens',
  },
  {
    image: 'https://images.pexels.com/photos/1450353/pexels-photo-1450353.jpeg?auto=compress&cs=tinysrgb&w=1920',
    title: 'Golden Beaches Await',
    subtitle: 'Unwind at Kerala\'s pristine beaches from Kovalam to Varkala',
    tag: 'Kerala Beaches',
  },
  {
    image: 'https://images.pexels.com/photos/1008155/pexels-photo-1008155.jpeg?auto=compress&cs=tinysrgb&w=1920',
    title: 'Wayanad Wilderness',
    subtitle: 'Adventure through forests, waterfalls and tribal culture of Wayanad',
    tag: 'Wayanad Wildlife',
  },
];

export default function HeroSection() {
  const [current, setCurrent] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide();
    }, 5000);
    return () => clearInterval(timer);
  }, [current]);

  function nextSlide() {
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
      setIsTransitioning(false);
    }, 300);
  }

  function prevSlide() {
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
      setIsTransitioning(false);
    }, 300);
  }

  const slide = slides[current];

  return (
    <div className="relative h-screen min-h-[600px] max-h-[800px] overflow-hidden">
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}
        style={{
          backgroundImage: `url(${slide.image})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <div className="absolute inset-0 hero-overlay" />

      <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4">
        <span className="inline-block bg-amber-500 text-white text-xs font-semibold px-3 py-1 rounded-full mb-4 animate-fade-in">
          {slide.tag}
        </span>
        <h1 className={`text-4xl md:text-6xl font-extrabold text-white mb-4 hero-text-shadow max-w-4xl leading-tight transition-all duration-500 ${isTransitioning ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
          {slide.title}
        </h1>
        <p className={`text-lg md:text-xl text-gray-200 mb-8 max-w-2xl transition-all duration-500 delay-100 ${isTransitioning ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
          {slide.subtitle}
        </p>

        <div className="flex flex-col sm:flex-row gap-3 mb-10">
          <Link
            href="/packages"
            className="bg-green-600 hover:bg-green-700 text-white font-semibold px-8 py-3.5 rounded-full transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 text-sm"
          >
            Explore Packages
          </Link>
          <Link
            href="/booking"
            className="bg-amber-500 hover:bg-amber-600 text-white font-semibold px-8 py-3.5 rounded-full transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 text-sm"
          >
            Book Now
          </Link>
          <a
            href="tel:+917592037434"
            className="border-2 border-white text-white hover:bg-white hover:text-gray-800 font-semibold px-8 py-3.5 rounded-full transition-all duration-200 text-sm flex items-center gap-2 justify-center"
          >
            <Phone size={15} />
            Call Us
          </a>
        </div>

        <div className="flex items-center gap-6 text-white text-sm">
          <div className="text-center">
            <div className="font-bold text-2xl">10K+</div>
            <div className="text-gray-300 text-xs">Happy Travelers</div>
          </div>
          <div className="w-px h-10 bg-white/30" />
          <div className="text-center">
            <div className="font-bold text-2xl">500+</div>
            <div className="text-gray-300 text-xs">Tours Completed</div>
          </div>
          <div className="w-px h-10 bg-white/30" />
          <div className="flex items-center gap-1 flex-col">
            <div className="flex items-center gap-1">
              <span className="font-bold text-2xl">4.9</span>
              <Star size={18} fill="gold" stroke="gold" />
            </div>
            <div className="text-gray-300 text-xs">Rating</div>
          </div>
          <div className="w-px h-10 bg-white/30" />
          <div className="text-center">
            <div className="font-bold text-2xl">15+</div>
            <div className="text-gray-300 text-xs">Years Experience</div>
          </div>
        </div>
      </div>

      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 hover:bg-white/40 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all z-20"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 hover:bg-white/40 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all z-20"
      >
        <ChevronRight size={20} />
      </button>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`h-2 rounded-full transition-all duration-300 ${i === current ? 'bg-white w-8' : 'bg-white/50 w-2'}`}
          />
        ))}
      </div>
    </div>
  );
}
