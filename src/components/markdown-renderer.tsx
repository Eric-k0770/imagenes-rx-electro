import React from 'react';

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  if (!content) return null;

  const renderLine = (line: string) => {
    // Regex for **bold text**
    const boldParts = line.split(/(\*\*.*?\*\*)/g);

    return boldParts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className="font-semibold">{part.slice(2, -2)}</strong>;
      }
      
      // Regex for *Title:*
      const titleParts = part.split(/(\*.*?\:)/g);
      return titleParts.map((titlePart, titleIndex) => {
        if (titlePart.startsWith('*') && titlePart.endsWith(':')) {
            return <strong key={`${index}-${titleIndex}`} className="font-semibold">{titlePart.slice(1, -1)}:</strong>;
        }
        return titlePart;
      });
    });
  };
  
  const lines = content.split('\n');
  const filteredLines = [];
  let skipNextLine = false;

  for (const line of lines) {
    if (skipNextLine) {
      skipNextLine = false;
      continue;
    }
    const trimmedLine = line.trim();
    if (trimmedLine.includes('Conexiones con historial:')) {
       // Also skip the content line that follows it
      skipNextLine = true;
      continue;
    }
    filteredLines.push(line);
  }


  return (
    <div className="text-sm leading-relaxed space-y-1">
      {filteredLines.map((line, i) => {
        const trimmedLine = line.trim();

        // Titles like "1. Hallazgos" or "2. Interpretación"
        if (/^\d+\.\s/.test(trimmedLine)) {
            return <h3 key={i} className="text-base font-semibold text-primary mt-3 mb-1">{renderLine(trimmedLine)}</h3>
        }
        
        // Bullet points with "*" or "•"
        if (trimmedLine.startsWith('* ') || trimmedLine.startsWith('• ')) {
            return (
                <div key={i} className="flex items-start">
                    <span className="mr-2 mt-1 text-primary">•</span>
                    <div className="flex-1">{renderLine(trimmedLine.substring(1).trim())}</div>
                </div>
            )
        }

        if(trimmedLine.length === 0) {
            return null; // Don't render empty lines to avoid extra space
        }
        
        return <p key={i}>{renderLine(line)}</p>
      })}
    </div>
  );
};
