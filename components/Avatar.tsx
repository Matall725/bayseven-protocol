import React from 'react';

export function Avatar({ svgData, size = 32 }: { svgData?: string; size?: number }) {
  if (!svgData) {
    return (
      <div 
        style={{ width: size, height: size }} 
        className="rounded-sm bg-slate-800 flex items-center justify-center text-slate-500 font-bold"
      >?</div>
    );
  }

  // dangerouslySetInnerHTML is safe strictly because we procedurally generate our own static SVGs internally
  return (
    <div 
      className="inline-block rounded-sm overflow-hidden flex-shrink-0"
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: svgData }}
    />
  );
}