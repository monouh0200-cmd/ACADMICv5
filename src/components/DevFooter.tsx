import { Linkedin } from 'lucide-react'

export default function DevFooter() {
  return (
    <div className="flex items-center justify-center gap-2 pt-4 border-t border-slate-800">
      <span className="text-xs text-slate-500">تطوير وتصميم</span>
      <span className="text-xs text-slate-400">•</span>
      <a 
        href="https://www.linkedin.com/in/mohamed-nouh" 
        target="_blank" 
        rel="noopener noreferrer"
        className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors font-bold"
      >
        <Linkedin className="w-3 h-3" />
        م. محمد أحمد نوح
      </a>
      <span className="text-xs text-slate-400">•</span>
      <span className="text-xs text-slate-500">© 2026</span>
    </div>
  )
}