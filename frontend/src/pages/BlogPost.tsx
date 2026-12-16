import React from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, Calendar, Clock, User } from 'lucide-react';
import { blogPosts } from '../data/blogPosts';
import SEO from '../components/SEO';
import Footer from '../components/layout/Footer';

const BlogPost: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  
  const post = blogPosts.find(p => p && p.slug === slug);
  const relatedPosts = blogPosts.filter(p => p && p.slug !== slug).slice(0, 2);

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Post not found</h1>
          <button onClick={() => navigate('/blog')} className="text-emerald-600 hover:underline">
            ← Back to Blog
          </button>
        </div>
      </div>
    );
  }

  // ✅ Auto-generate SEO keywords from tags + category + defaults
  const postKeywords = [
    ...(post.tags || []),
    post.category,
    'MonsterX AI',
    'Xone AI',
    'free AI tools',
    'AI coding assistant',
    'AI blog'
  ].filter((v, i, a) => a.indexOf(v) === i && v).join(', ');

  // ✅ Description with safe fallback (never undefined)
  const postDescription = (post.excerpt && post.excerpt.trim().length > 0)
    ? post.excerpt
    : `Read "${post.title}" on MonsterX AI Blog. Free AI tools, coding tutorials, and guides for developers.`;

  // ✅ Advanced GEO Schema: BlogPosting + BreadcrumbList
  const articleSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: post.title,
        description: postDescription,
        author: {
          '@type': 'Person',
          name: post.author,
          url: 'https://www.xoneai.in/about'
        },
        publisher: {
          '@type': 'Organization',
          name: 'MonsterX AI',
          logo: {
            '@type': 'ImageObject',
            url: 'https://www.xoneai.in/favicon-512.png'
          }
        },
        datePublished: post.date,
        dateModified: post.date,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `https://www.xoneai.in/blog/${post.slug}`
        },
        image: 'https://www.xoneai.in/og-image.png',
        keywords: postKeywords
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: 'https://www.xoneai.in/'
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Blog',
            item: 'https://www.xoneai.in/blog'
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: post.title,
            item: `https://www.xoneai.in/blog/${post.slug}`
          }
        ]
      }
    ]
  };

  return (
    <>
      <SEO
        title={`${post.title} — MonsterX AI Blog`}
        description={postDescription}
        keywords={postKeywords}
        canonical={`https://www.xoneai.in/blog/${post.slug}`}
        type="article"
        schema={articleSchema}
      />

      <div className="h-screen overflow-y-auto bg-white dark:bg-slate-950">
        <header className="border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
          <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
            <button onClick={() => navigate('/blog')} className="text-slate-700 dark:text-slate-300 hover:text-emerald-600 transition font-medium text-sm flex items-center gap-2">
              <ArrowLeft size={16} /> Back to Blog
            </button>
            <div className="font-bold text-slate-900 dark:text-white">Article</div>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-6 py-12 md:py-20">
          {/* Article Header */}
          <div className="mb-10 text-center border-b border-slate-200 dark:border-slate-800 pb-8">
            <div className="flex items-center justify-center gap-2 text-xs font-semibold text-emerald-600 mb-4 uppercase tracking-wider">
              {post.category}
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-6 leading-tight">
              {post.title}
            </h1>
            <div className="flex items-center justify-center gap-6 text-sm text-slate-500 flex-wrap mb-6">
              <span className="flex items-center gap-1.5"><User size={14} /> {post.author}</span>
              <span className="flex items-center gap-1.5"><Calendar size={14} /> {post.date}</span>
              <span className="flex items-center gap-1.5"><Clock size={14} /> {post.readTime}</span>
            </div>
            {/* ✅ Visible excerpt for SEO + user clarity */}
            {post.excerpt && post.excerpt.trim().length > 0 && (
              <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl mx-auto italic">
                {post.excerpt}
              </p>
            )}
          </div>

          {/* Article Content */}
          <div className="text-base">
            <ReactMarkdown 
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({node, ...props}) => <h1 className="text-2xl md:text-3xl font-bold mt-10 mb-4 text-slate-900 dark:text-white" {...props} />,
                h2: ({node, ...props}) => <h2 className="text-xl md:text-2xl font-bold mt-8 mb-4 pb-2 border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white" {...props} />,
                h3: ({node, ...props}) => <h3 className="text-lg font-bold mt-6 mb-3 text-slate-900 dark:text-white" {...props} />,
                p: ({node, ...props}) => <p className="mb-5 leading-relaxed text-slate-700 dark:text-slate-300" {...props} />,
                ul: ({node, ...props}) => <ul className="list-disc pl-6 mb-5 text-slate-700 dark:text-slate-300 space-y-2" {...props} />,
                ol: ({node, ...props}) => <ol className="list-decimal pl-6 mb-5 text-slate-700 dark:text-slate-300 space-y-2" {...props} />,
                li: ({node, ...props}) => <li className="pl-1 leading-relaxed" {...props} />,
                strong: ({node, ...props}) => <strong className="font-bold text-slate-900 dark:text-white" {...props} />,
                blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-emerald-500 pl-4 py-2 my-6 italic text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50 rounded-r-lg" {...props} />,
                a: ({node, ...props}) => <a className="text-emerald-600 hover:underline font-medium" {...props} />,
                code: ({node, ...props}) => <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-sm font-mono text-emerald-600 dark:text-emerald-400" {...props} />
              }}
            >
              {post.content}
            </ReactMarkdown>
          </div>

          {/* Related Blogs */}
          {relatedPosts.length > 0 && (
            <section className="mt-12 mb-12">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Related Blogs</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {relatedPosts.map(related => (
                  <Link
                    key={related.slug}
                    to={`/blog/${related.slug}`}
                    className="block p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-emerald-300 dark:hover:border-emerald-700 hover:shadow-md transition group"
                  >
                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-wide">{related.category}</span>
                    <h3 className="font-bold text-slate-900 dark:text-white mt-2 mb-2 group-hover:text-emerald-600 transition">{related.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{related.excerpt}</p>
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-600 mt-3">
                      Read more →
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <div className="mt-16 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-2xl p-8 text-center text-white shadow-xl">
            <h3 className="text-xl font-bold mb-2">Try MonsterX AI for Free</h3>
            <p className="text-emerald-50 mb-4 text-sm">30 messages/day. No credit card required.</p>
            <button onClick={() => navigate('/chat')} className="bg-white text-emerald-700 px-6 py-2.5 rounded-lg font-bold hover:bg-emerald-50 transition">
              Start Chatting
            </button>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default BlogPost;
