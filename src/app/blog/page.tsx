import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { BookOpen, User, Calendar, ArrowRight, Search, Filter } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

export const metadata = {
  title: 'Blog & Actualités | NkapLoop - Économie Circulaire au Cameroun',
  description: 'Découvrez nos derniers articles sur le recyclage, la valorisation des déchets et les innovations durables en Afrique Centrale.',
}

export default async function BlogPage() {
  const supabase = await createClient()
  
  const { data: blogs } = await supabase
    .from('blogs')
    .select('*, profiles:author_id(full_name)')
    .order('published_at', { ascending: false })

  return (
    <main className="min-h-screen bg-white">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-40 pb-20 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-accent rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-secondary rounded-full translate-x-1/2 translate-y-1/2 blur-3xl" />
        </div>
        
        <div className="container mx-auto px-6 relative z-10 text-center space-y-8">
          <div className="inline-flex items-center space-x-3 bg-white/10 px-6 py-2 rounded-full border border-white/20">
            <BookOpen className="w-5 h-5 text-accent" />
            <span className="text-[10px] font-black uppercase tracking-widest text-white">Insights & Stratégies</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter uppercase leading-tight max-w-4xl mx-auto">
            Le Blog de la <span className="text-accent italic">Circularité</span>
          </h1>
          <p className="text-xl text-white/60 font-bold max-w-2xl mx-auto uppercase tracking-widest text-xs">
            Décryptage, expertises et succès de l'économie durable en Afrique
          </p>
        </div>
      </section>

      {/* Blog Listing */}
      <section className="py-24 container mx-auto px-6">
        <div className="flex flex-col lg:flex-row gap-16">
          {/* Main Content */}
          <div className="lg:w-2/3 space-y-16">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {blogs && blogs.length > 0 ? (
                blogs.map((blog) => (
                  <Link 
                    key={blog.id} 
                    href={`/blog/${blog.slug}`}
                    className="group space-y-6 block"
                  >
                    <div className="aspect-[16/10] bg-primary/5 rounded-[3rem] overflow-hidden relative border-2 border-transparent group-hover:border-primary transition-all shadow-soft group-hover:shadow-deep">
                      {blog.image_url ? (
                        <img 
                          src={blog.image_url} 
                          alt={blog.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
                          <BookOpen className="w-16 h-16 opacity-10" />
                        </div>
                      )}
                      <div className="absolute top-6 left-6">
                        <span className="bg-white/90 backdrop-blur-md text-primary px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-soft">
                          {blog.category || 'Stratégie'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex items-center space-x-6 text-[10px] font-black uppercase tracking-widest text-primary/40">
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{new Date(blog.published_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <User className="w-3.5 h-3.5" />
                          <span>{blog.profiles?.full_name || 'Équipe NkapLoop'}</span>
                        </div>
                      </div>
                      <h3 className="text-3xl font-black text-primary tracking-tighter group-hover:text-accent transition-colors leading-tight">
                        {blog.title}
                      </h3>
                      <p className="text-foreground/60 font-medium leading-relaxed line-clamp-3">
                        {blog.excerpt}
                      </p>
                      <div className="pt-4 flex items-center space-x-3 text-primary font-black uppercase tracking-widest text-[10px] group-hover:translate-x-2 transition-transform">
                        <span>Lire l'article</span>
                        <ArrowRight className="w-4 h-4 text-accent" />
                      </div>
                    </div>
                  </Link>
                )
              )) : (
                <div className="col-span-full py-40 text-center space-y-6">
                  <BookOpen className="w-20 h-20 text-primary/10 mx-auto" />
                  <p className="text-2xl font-black text-primary uppercase tracking-tighter">Bientôt de nouveaux articles...</p>
                  <p className="text-foreground/40 font-bold uppercase tracking-widest text-xs">Nos experts rédigent actuellement les prochains sujets</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="lg:w-1/3 space-y-12">
            <div className="bg-primary/5 p-10 rounded-[3.5rem] space-y-8 border border-primary/10">
              <h4 className="text-xl font-black text-primary uppercase tracking-tighter">Rechercher</h4>
              <div className="relative">
                <Search className="w-5 h-5 absolute left-5 top-1/2 -translate-y-1/2 text-primary/40" />
                <input 
                  type="text" 
                  placeholder="Mots-clés..." 
                  className="w-full bg-white border-2 border-transparent focus:border-primary rounded-3xl py-4 pl-14 pr-6 font-bold transition-all shadow-soft outline-none"
                />
              </div>
            </div>

            <div className="bg-primary text-white p-10 rounded-[3.5rem] space-y-8 shadow-deep relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-accent/20 rounded-full translate-x-1/2 -translate-y-1/2 blur-3xl" />
              <h4 className="text-xl font-black text-secondary uppercase tracking-tighter relative z-10">Newsletter Circularité</h4>
              <p className="text-sm font-medium text-white/60 leading-relaxed relative z-10">Recevez mensuellement nos analyses sur le marché camerounais de la valorisation des déchets.</p>
              <form className="space-y-4 relative z-10">
                <input 
                  type="email" 
                  placeholder="votre@email.com" 
                  className="w-full bg-white/10 border border-white/20 rounded-2xl py-4 px-6 font-bold text-white placeholder:text-white/30 outline-none focus:border-accent transition-all"
                />
                <button className="w-full bg-accent text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-soft hover:bg-white hover:text-primary transition-all">
                  S'abonner
                </button>
              </form>
            </div>

            <div className="space-y-8 p-6">
              <h4 className="text-xl font-black text-primary uppercase tracking-tighter">Catégories</h4>
              <div className="flex flex-wrap gap-3">
                {['Innovation', 'Recyclage', 'Cameroun', 'Finance', 'Success Story', 'B2B'].map((cat) => (
                  <button key={cat} className="px-6 py-2 bg-primary/5 hover:bg-primary hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border border-primary/10">
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>

      <Footer />
    </main>
  )
}
