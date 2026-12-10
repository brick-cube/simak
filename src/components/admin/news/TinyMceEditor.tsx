"use client";

import dynamic from "next/dynamic";

const Editor = dynamic(
  () => import("@tinymce/tinymce-react").then((module) => module.Editor),
  { ssr: false, loading: () => <div className="h-80 animate-pulse rounded-lg border border-border bg-surface-secondary" /> },
);

export default function TinyMceEditor({ value, onChange }: { value: string; onChange: (content: string) => void }) {
  const hasApiKey = Boolean(process.env.NEXT_PUBLIC_TINYMCE_API_KEY);
  return <div className="space-y-2">
    <Editor
      apiKey={process.env.NEXT_PUBLIC_TINYMCE_API_KEY || "no-api-key"}
      value={value}
      onEditorChange={onChange}
      init={{
        height: 440,
        menubar: false,
        plugins: "advlist autolink lists link charmap anchor searchreplace visualblocks code fullscreen insertdatetime media table preview help wordcount",
        toolbar: "undo redo | blocks | bold italic underline | alignleft aligncenter alignright | bullist numlist | link table | removeformat | code",
        content_style: "body { font-family: Arial, sans-serif; font-size: 14px; line-height: 1.65; } p { margin: 0 0 1em; }",
        link_default_target: "_blank",
        link_target_list: [{ title: "New window", value: "_blank" }, { title: "Same window", value: "_self" }],
      }}
    />
    {!hasApiKey && <p className="text-xs text-warning">Set NEXT_PUBLIC_TINYMCE_API_KEY for the Tiny Cloud account to remove its editor warning.</p>}
  </div>;
}
