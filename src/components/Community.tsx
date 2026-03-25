import React from 'react';
import { motion } from 'motion/react';
import { Users, ThumbsUp, MessageSquare, Share2 } from 'lucide-react';

export function Community() {
  const posts = [
    {
      id: 1,
      author: 'Sarah Jenkins',
      role: 'Freelance Designer',
      avatar: 'SJ',
      title: 'My ultimate client handoff automation',
      content: 'I finally perfected my handoff process! When I move a project to "Done" in Trello, it automatically zips the Figma exports, uploads to Drive, generates a share link, and drafts an email to the client with the link and a feedback form. Saves me ~30 mins per project.',
      likes: 124,
      comments: 18,
      time: '2 hours ago'
    },
    {
      id: 2,
      author: 'Marcus Chen',
      role: 'Indie Developer',
      avatar: 'MC',
      title: 'Handling support tickets with AI',
      content: 'Just shared a new template. It uses the AI step to read incoming support emails, categorize them by urgency, and draft a suggested reply. It only alerts me on Slack if the urgency is "High". Highly recommend for solo devs!',
      likes: 89,
      comments: 12,
      time: '5 hours ago'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Community</h1>
          <p className="text-zinc-500 mt-2">Share ideas, get inspired, and collaborate with other solopreneurs.</p>
        </div>
        <button className="bg-zinc-900 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-zinc-800 transition-colors shadow-sm">
          Share a Workflow
        </button>
      </header>

      <div className="space-y-6">
        {posts.map((post, i) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold text-lg">
                {post.avatar}
              </div>
              <div>
                <h3 className="font-bold text-zinc-900">{post.author}</h3>
                <div className="flex items-center gap-2 text-sm text-zinc-500">
                  <span>{post.role}</span>
                  <span>•</span>
                  <span>{post.time}</span>
                </div>
              </div>
            </div>

            <h4 className="text-xl font-bold text-zinc-900 mb-2">{post.title}</h4>
            <p className="text-zinc-600 mb-6 leading-relaxed">{post.content}</p>

            <div className="flex items-center gap-6 pt-4 border-t border-zinc-100">
              <button className="flex items-center gap-2 text-zinc-500 hover:text-indigo-600 transition-colors">
                <ThumbsUp size={18} />
                <span className="font-medium">{post.likes}</span>
              </button>
              <button className="flex items-center gap-2 text-zinc-500 hover:text-indigo-600 transition-colors">
                <MessageSquare size={18} />
                <span className="font-medium">{post.comments}</span>
              </button>
              <button className="flex items-center gap-2 text-zinc-500 hover:text-indigo-600 transition-colors ml-auto">
                <Share2 size={18} />
                <span className="font-medium">Share</span>
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
