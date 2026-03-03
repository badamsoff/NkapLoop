import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Calendar, User, Share2, ArrowLeft, ArrowRight, BookOpen } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const supabase = await createClient()
  const { data: blog } = await supabase
    .from('blogs')
    .select('title, excerpt, image_url')
    .eq('slug', params.slug)
    .single()

  if (!blog) return {}

  return {
    title: `${blog.title} | Blog NkapLoop`,
    description: blog.excerpt,
    openGraph: {
      images: [blog.image_url || ''],
    },
  }
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const supabase = await createClient()
  
  const { data: blog } = await supabase
    .from('blogs')
    .select('*, profiles:author_id(full_name, bio, company_name)')
    .eq('slug', params.slug)
    .single()

  if (!blog) notFound()

  // Fetch recent posts for recommendation
  const { data: recentPosts } = await supabase
    .from('blogs')
    .select('title, slug, image_url, created_at')
    .neq('id', blog.id)
    .order('created_at', { ascending: false })
    .limit(2)

  return (
    <main className="min-h-screen bg-[#fcfcfc]">
      <Navbar />
      
      {/* Article Header */}
      <header className="pt-48 pb-24 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-primary/5 -skew-x-12 translate-x-1/2 -z-10" />
        <div className="container mx-auto px-6 max-w-5xl space-y-12">
          <Link href="/blog" className="inline-flex items-center space-x-3 text-primary/40 hover:text-primary font-black uppercase tracking-widest text-[10px] transition-all group">
            <ArrowLeft className="w-4 h-4 text-accent group-hover:-translate-x-1 transition-transform" />
            <span>Retour au blog</span>
          </Link>
          
          <div className="space-y-10">
            <div className="flex flex-wrap items-center gap-6">
              <span className="bg-primary text-secondary px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-soft">
                {blog.category || 'Stratégie'}
              </span>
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
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black text-primary tracking-tighter uppercase leading-[0.9] max-w-4xl">
              {blog.title}
            </h1>
            
            <p className="text-2xl text-foreground/60 font-medium leading-relaxed max-w-3xl italic border-l-8 border-accent pl-10 py-4 bg-white shadow-soft rounded-r-[3rem]">
              {blog.excerpt}
            </p>
          </div>
        </div>
      </header>

      {/* Main Image */}
      {blog.image_url && (
        <section className="container mx-auto px-6 max-w-6xl pb-24">
          <div className="aspect-[21/9] rounded-[4rem] overflow-hidden shadow-deep border-8 border-white">
            <img 
              src={blog.image_url} 
              alt={blog.title} 
              className="w-full h-full object-cover" 
            />
          </div>
        </section>
      )}

      {/* Article Content */}
      <section className="container mx-auto px-6 max-w-4xl pb-32">
        <div className="flex flex-col md:flex-row gap-16">
          {/* Social Share Sidebar */}
          <aside className="md:w-20">
            <div className="sticky top-40 flex md:flex-col items-center gap-4">
              <button className="p-5 bg-white border-2 border-primary/5 rounded-3xl text-primary/40 hover:text-primary hover:border-primary transition-all shadow-soft active:scale-90">
                <Share2 className="w-6 h-6" />
              </button>
              <div className="hidden md:block w-0.5 h-20 bg-primary/5" />
            </div>
          </aside>

          {/* Body Content */}
          <div className="flex-grow space-y-12">
            <div className="prose prose-xl prose-primary max-w-none prose-headings:font-black prose-headings:uppercase prose-headings:tracking-tighter prose-p:text-foreground/80 prose-p:leading-[1.8] prose-p:font-medium prose-img:rounded-[3rem] prose-img:shadow-soft prose-a:text-accent prose-a:no-underline hover:prose-a:underline font-serif text-xl leading-relaxed whitespace-pre-wrap">
              {blog.content}
            </div>

            {/* Author Card */}
            <div className="mt-32 p-12 bg-white border-2 border-primary/5 rounded-[4rem] shadow-soft flex flex-col md:flex-row items-center gap-10">
              <div className="w-24 h-24 bg-primary text-secondary rounded-3xl flex items-center justify-center font-black text-3xl shrink-0 shadow-deep">
                {blog.profiles?.full_name?.[0]}
              </div>
              <div className="space-y-4 text-center md:text-left">
                <p className="text-[10px] font-black uppercase tracking-widest text-accent">À propos de l'auteur</p>
                <h4 className="text-2xl font-black text-primary uppercase tracking-tighter">{blog.profiles?.full_name}</h4>
                <p className="text-foreground/60 font-medium leading-relaxed">
                  {blog.profiles?.bio || `Analyste stratégique chez ${blog.profiles?.company_name || 'NkapLoop'}, spécialisé dans les enjeux de durabilité en Afrique Centrale.`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Posts */}
      <section className="bg-primary py-32 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 w-[200%] h-full bg-accent/5 -translate-x-1/2 -skew-y-3 -z-10" />
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-end justify-between gap-8 mb-20 max-w-5xl mx-auto">
            <div className="space-y-4">
              <h2 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter">Continuer la <span className="text-accent italic">Lecture</span></h2>
              <p className="text-white/40 font-bold uppercase tracking-widest text-xs">Poursuivez votre exploration de l'économie circulaire</p>
            </div>
            <Link href="/blog" className="px-10 py-5 bg-white text-primary rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-accent hover:text-white transition-all shadow-deep">
              Tout le blog
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-5xl mx-auto">
            {recentPosts?.map((post) => (
              <Link 
                key={post.slug} 
                href={`/blog/${post.slug}`}
                className="group bg-white/5 border-2 border-white/10 p-10 rounded-[3.5rem] hover:bg-white transition-all space-y-8"
              >
                <div className="aspect-[16/8] rounded-[2.5rem] overflow-hidden relative">
                  {post.image_url ? (
                    <img src={post.image_url} alt={post.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-white/5 text-white/20">
                      <BookOpen className="w-12 h-12" />
                    </div>
                  )}
                </div>
                <div className="space-y-4">
                  <h3 className="text-2xl font-black text-white group-hover:text-primary uppercase tracking-tighter transition-colors leading-tight">
                    {post.title}
                  </h3>
                  <div className="flex items-center space-x-3 text-white/40 group-hover:text-accent font-black uppercase tracking-widest text-[10px] transition-all">
                    <span>Découvrir</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
