
import React from 'react';
import { useStore } from '../../store/useStore';

const MarkdownTab: React.FC = () => {
  const { markdown, setMarkdown, user } = useStore();
  
  return (
    <textarea 
      value={markdown} 
      onChange={e => setMarkdown(e.target.value)} 
      maxLength={user.tier.charLimit}
      id="editor-textarea"
      className="w-full h-full p-8 font-mono text-sm leading-relaxed resize-none focus:outline-none bg-white selection:bg-blue-100" 
      placeholder="# Start writing..." 
    />
  );
};

export default MarkdownTab;
