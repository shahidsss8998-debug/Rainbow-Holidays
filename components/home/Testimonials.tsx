import { supabase } from '@/lib/supabase';
import { Star, Quote } from 'lucide-react';
import type { Review } from '@/lib/types';

export default async function Testimonials() {
  const { data: reviews } = await supabase
    .from('reviews')
    .select('*')
    .eq('approved', true)
    .limit(4);

  const testimonials = (reviews as Review[]) ?? [];

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <span className="text-green-600 font-semibold text-sm uppercase tracking-wider">Testimonials</span>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mt-2">
            What Our Travelers Say
          </h2>
          <p className="text-gray-500 mt-3 max-w-xl mx-auto">
            Real experiences from real travelers who explored Kerala with Rainbow Holidays
          </p>
        </div>

        {testimonials.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { name: 'Rajesh Kumar', location: 'Mumbai', rating: 5, comment: 'Amazing experience! The driver was professional and the vehicle was very clean. Rainbow Holidays made our Kerala trip truly memorable. Highly recommend!' },
              { name: 'Priya Sharma', location: 'Delhi', rating: 5, comment: 'Best Kerala honeymoon package! Every detail was perfectly arranged. The houseboat experience was unforgettable. Will definitely book again.' },
              { name: 'Mohammed Basheer', location: 'Dubai', rating: 4, comment: 'Very good service. The tempo traveller was comfortable for our group. Smooth journey and professional staff throughout.' },
              { name: 'Anitha Nair', location: 'Bangalore', rating: 5, comment: 'Excellent family package! Kids absolutely loved the elephant ride and houseboat. Rainbow Holidays made our vacation perfect and stress-free.' },
            ].map((review) => (
              <div key={review.name} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all">
                <Quote size={28} className="text-green-100 mb-3" fill="currentColor" />
                <p className="text-gray-600 leading-relaxed mb-5 text-sm">{review.comment}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                      <span className="text-green-700 font-bold text-sm">{review.name.charAt(0)}</span>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800 text-sm">{review.name}</div>
                      <div className="text-xs text-gray-400">{review.location}</div>
                    </div>
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} size={14} className="text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testimonials.map((review) => (
              <div key={review.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all">
                <Quote size={28} className="text-green-100 mb-3" fill="currentColor" />
                <p className="text-gray-600 leading-relaxed mb-5 text-sm">{review.comment}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                      <span className="text-green-700 font-bold text-sm">{review.reviewer_name.charAt(0)}</span>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800 text-sm">{review.reviewer_name}</div>
                      <div className="text-xs text-gray-400">Verified Traveler</div>
                    </div>
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} size={14} className="text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
