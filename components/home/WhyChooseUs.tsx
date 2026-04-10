import { Shield, Clock, MapPin, Headphones, Award, Users } from 'lucide-react';

const features = [
  {
    icon: Shield,
    title: 'Safe & Reliable',
    description: 'All vehicles are regularly serviced and sanitized. Experienced, verified drivers for peace of mind.',
    color: 'text-green-600 bg-green-50',
  },
  {
    icon: Clock,
    title: 'On-Time Service',
    description: 'We respect your time. Our drivers arrive 15 minutes early and follow the itinerary precisely.',
    color: 'text-blue-600 bg-blue-50',
  },
  {
    icon: MapPin,
    title: 'Local Expertise',
    description: 'Born and raised in Kerala, our team knows every hidden gem and the best routes across the state.',
    color: 'text-amber-600 bg-amber-50',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    description: 'Our customer support team is available round the clock to assist you throughout your journey.',
    color: 'text-pink-600 bg-pink-50',
  },
  {
    icon: Award,
    title: 'Best Price Guarantee',
    description: 'We offer competitive prices with no hidden charges. Quality travel at affordable rates.',
    color: 'text-orange-600 bg-orange-50',
  },
  {
    icon: Users,
    title: 'Customized Tours',
    description: 'Every trip is tailored to your preferences, budget and group size for a truly personal experience.',
    color: 'text-teal-600 bg-teal-50',
  },
];

export default function WhyChooseUs() {
  return (
    <section className="py-16 bg-green-800 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-0 w-72 h-72 rounded-full bg-white -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-white translate-x-1/3 translate-y-1/3" />
      </div>

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="text-center mb-12">
          <span className="text-amber-400 font-semibold text-sm uppercase tracking-wider">Why Us</span>
          <h2 className="text-3xl md:text-4xl font-bold text-white mt-2">
            Why Choose Rainbow Holidays?
          </h2>
          <p className="text-green-200 mt-3 max-w-xl mx-auto">
            Over 15 years of creating unforgettable Kerala travel experiences with passion and professionalism
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div key={feature.title} className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300 group">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${feature.color} group-hover:scale-110 transition-transform`}>
                <feature.icon size={22} />
              </div>
              <h3 className="font-bold text-white text-lg mb-2">{feature.title}</h3>
              <p className="text-green-200 text-sm leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
