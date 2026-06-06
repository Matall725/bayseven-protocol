import React, { type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className="w-full rounded-sm border border-teal-900 bg-neutral-900 px-3 py-2 text-sm text-teal-100 font-mono focus:border-teal-500 focus:outline-none" />;
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className="min-h-24 w-full rounded-sm border border-teal-900 bg-neutral-900 px-3 py-2 text-sm text-teal-100 font-mono focus:border-teal-500 focus:outline-none" />;
}

export function SelectInput(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className="w-full rounded-sm border border-teal-900 bg-neutral-900 px-3 py-2 text-sm text-teal-100 font-mono focus:border-teal-500 focus:outline-none" />;
}

export function SubmitButton({ children }: { children: ReactNode }) {
  return (
    <button type="submit" className="rounded-sm bg-teal-950 border border-teal-500 text-teal-400 hover:bg-teal-900 hover:shadow-[0_0_10px_rgba(45,212,191,0.5)] transition-all px-4 py-2 text-sm font-semibold font-mono">
      {children}
    </button>
  );
}
