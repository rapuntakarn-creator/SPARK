
import React, { useState } from 'react';
import { MessageCircle, Heart, Share2, MoreHorizontal } from 'lucide-react';
import { Post } from '../types';

interface PostCardProps {
  post: Post;
  onLike: (id: string) => void;
  onShare?: (id: string) => void;
}

export const PostCard: React.FC<PostCardProps> = ({ post, onLike, onShare }) => {
  const [isAnimating, setIsAnimating] = useState(false);

  const handleLike = () => {
    setIsAnimating(true);
    onLike(post.id);
    setTimeout(() => setIsAnimating(false), 300);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-4 overflow-hidden">
      {/* Header */}
      <div className="p-4 flex justify-between items-start">
        <div className="flex gap-3">
          <img 
            src={post.author.avatar} 
            alt={post.author.name} 
            className="w-10 h-10 rounded-full object-cover border border-gray-200"
          />
          <div>
            <h3 className="font-semibold text-gray-900 text-sm">{post.author.name}</h3>
            <p className="text-xs text-gray-500">{post.author.department} • {post.timestamp}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <span className="px-2 py-1 bg-red-50 text-red-600 text-[10px] font-medium rounded-full border border-red-100">
            {post.category}
          </span>
          <button className="text-gray-400 hover:text-gray-600">
            <MoreHorizontal size={20} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 pb-2">
        <p className="text-gray-800 whitespace-pre-line text-sm leading-relaxed">{post.content}</p>
      </div>

      {/* Image Attachment (if any) */}
      {post.image && (
        <div className="mt-2 w-full h-64 bg-gray-100 overflow-hidden text-center flex items-center justify-center">
          <img src={post.image} alt="Post content" className="max-w-full max-h-full object-contain" />
        </div>
      )}

      {/* Footer Stats */}
      <div className="px-4 py-3 flex items-center justify-between text-xs text-gray-500 border-b border-gray-50">
        <span>{post.likes} ถูกใจ</span>
        <span>{post.comments.length} ความคิดเห็น</span>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between p-2">
        <button 
          onClick={handleLike}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-colors duration-200 ${post.isLiked ? 'text-red-600 bg-red-50' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          <Heart 
            size={20} 
            className={`transition-transform duration-300 ${isAnimating ? 'scale-125' : 'scale-100'} ${post.isLiked ? 'fill-current' : ''}`} 
          />
          <span className="text-sm font-medium">ถูกใจ</span>
        </button>
        
        <button className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors">
          <MessageCircle size={20} />
          <span className="text-sm font-medium">คอมเมนต์</span>
        </button>

        <button 
          onClick={() => onShare && onShare(post.id)}
          className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
        >
          <Share2 size={20} />
          <span className="text-sm font-medium">แชร์</span>
        </button>
      </div>

      {/* Latest Comment Preview */}
      {post.comments.length > 0 && (
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
          <div className="text-sm">
            <span className="font-semibold text-gray-900">{post.comments[0].userName}</span>
            <span className="text-gray-600 ml-2">{post.comments[0].content}</span>
          </div>
        </div>
      )}
    </div>
  );
};
