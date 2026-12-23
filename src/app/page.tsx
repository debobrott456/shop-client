import Link from 'next/link';
import { ArrowRight, ShieldCheck, Zap, Star } from 'lucide-react';

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-600 to-indigo-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex flex-col items-center text-center gap-6">
          <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">
            Your Small Business<br />Marketplace
          </h1>
          <p className="text-indigo-200 text-lg max-w-xl">
            Browse thousands of products from independent sellers. Quality goods, trusted payments, delivered to you.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 mt-2">
            <Link
              href="/products"
              className="bg-white text-indigo-600 font-semibold px-6 py-3 rounded-lg hover:bg-indigo-50 flex items-center gap-2"
            >
              Shop Now <ArrowRight size={18} />
            </Link>
            <Link
              href="/register?role=seller"
              className="border border-white text-white font-semibold px-6 py-3 rounded-lg hover:bg-white/10"
            >
              Start Selling
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl font-bold text-center mb-10">Why ShopHive?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {[
            { icon: <ShieldCheck size={32} className="text-indigo-600" />, title: 'Secure Payments', desc: 'Every checkout is processed through Stripe — your card details never touch our servers.' },
            { icon: <Zap size={32} className="text-indigo-600" />, title: 'Fast & Easy', desc: 'Browse, add to cart, pay, and track your order — all in a few clicks.' },
            { icon: <Star size={32} className="text-indigo-600" />, title: 'Real Reviews', desc: 'Only verified buyers can leave reviews, so ratings you see are always genuine.' },
          ].map((f) => (
            <div key={f.title} className="flex flex-col items-center text-center gap-3 p-6 rounded-xl border border-gray-100 shadow-sm">
              {f.icon}
              <h3 className="font-semibold text-gray-900">{f.title}</h3>
              <p className="text-sm text-gray-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-center mb-10">Shop by Category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {['electronics', 'clothing', 'home', 'books', 'sports', 'beauty', 'food', 'other'].map((cat) => (
              <Link
                key={cat}
                href={`/products?category=${cat}`}
                className="bg-white rounded-xl border border-gray-200 p-6 text-center hover:border-indigo-400 hover:shadow-sm transition-all group"
              >
                <div className="text-3xl mb-2">
                  {cat === 'electronics' ? '💻' : cat === 'clothing' ? '👗' : cat === 'home' ? '🏠' : cat === 'books' ? '📚' : cat === 'sports' ? '⚽' : cat === 'beauty' ? '💄' : cat === 'food' ? '🍎' : '📦'}
                </div>
                <span className="text-sm font-medium text-gray-700 capitalize group-hover:text-indigo-600">{cat}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h2 className="text-2xl font-bold mb-3">Ready to sell on ShopHive?</h2>
        <p className="text-gray-500 mb-6">Create your seller account for free and reach thousands of customers.</p>
        <Link href="/register?role=seller" className="bg-indigo-600 text-white font-semibold px-8 py-3 rounded-lg hover:bg-indigo-700 inline-block">
          Become a Seller
        </Link>
      </section>
    </div>
  );
}
