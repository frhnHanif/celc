"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  Upload,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Bold,
  Italic,
  Heading2,
  List,
  Quote,
  Code,
  Send,
  Award,
  ExternalLink,
  ImagePlus,
} from "lucide-react";
import type { PostCategory, PostStatus } from "@prisma/client";
import {
  createPostAction,
  updatePostAction,
  togglePostStatusAction,
  deletePostAction,
  createPublicationAction,
  updatePublicationAction,
  deletePublicationAction,
} from "@/actions/admin-posts";
import { POST_CATEGORY_LABELS } from "@/lib/constants";
import {
  formatBytes,
  UPLOAD_HINT_TEXT,
  uploadImageFile,
} from "@/lib/image-optimize-client";
import { formatDate } from "@/lib/utils";
import { MarkdownContent } from "@/components/blog/markdown-content";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface PostRow {
  id: string;
  title: string;
  slug: string;
  category: PostCategory;
  thumbnailUrl: string | null;
  content: string;
  status: PostStatus;
  publishedAt: string | null;
  createdAt: string;
  author: { name: string };
}

interface PublicationRow {
  id: string;
  title: string;
  authors: string;
  journal: string;
  year: number;
  quartile: string | null;
  doi: string | null;
  externalUrl: string | null;
  abstract: string | null;
  topic: string;
  isFeatured: boolean;
  order: number;
}

export function PostsManager({
  posts,
  publications,
}: {
  posts: PostRow[];
  publications: PublicationRow[];
}) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMeta, setUploadMeta] = useState<string | null>(null);
  const [uploadingInline, setUploadingInline] = useState(false);
  const [inlineUploadMeta, setInlineUploadMeta] = useState<string | null>(null);
  const [dragOverEditor, setDragOverEditor] = useState(false);

  // Post state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PostRow | null>(null);
  const [content, setContent] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [status, setStatus] = useState<PostStatus>("draft");
  const [category, setCategory] = useState<PostCategory>("chemical_engineering");

  // Publication state
  const [pubOpen, setPubOpen] = useState(false);
  const [editingPub, setEditingPub] = useState<PublicationRow | null>(null);
  const [pubFeatured, setPubFeatured] = useState(true);

  function openCreatePost() {
    setEditing(null);
    setContent("");
    setThumbnailUrl("");
    setUploadMeta(null);
    setInlineUploadMeta(null);
    setStatus("draft");
    setCategory("chemical_engineering");
    setFeedback(null);
    setDialogError(null);
    setDialogOpen(true);
  }

  function openEditPost(post: PostRow) {
    setEditing(post);
    setContent(post.content);
    setThumbnailUrl(post.thumbnailUrl ?? "");
    setUploadMeta(null);
    setInlineUploadMeta(null);
    setStatus(post.status);
    setCategory(post.category);
    setFeedback(null);
    setDialogError(null);
    setDialogOpen(true);
  }

  function openCreatePub() {
    setEditingPub(null);
    setPubFeatured(true);
    setFeedback(null);
    setDialogError(null);
    setPubOpen(true);
  }

  function openEditPub(pub: PublicationRow) {
    setEditingPub(pub);
    setPubFeatured(pub.isFeatured);
    setFeedback(null);
    setDialogError(null);
    setPubOpen(true);
  }

  function insertMarkdown(before: string, after = "") {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end) || "teks";
    const next = content.slice(0, start) + before + selected + after + content.slice(end);
    setContent(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    }, 0);
  }

  async function handleThumbnailUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    setUploading(true);
    setDialogError(null);
    setUploadMeta(null);
    try {
      const data = await uploadImageFile(file, "articles");
      setThumbnailUrl(data.url);
      if (data.sizeBytes && data.width && data.height) {
        setUploadMeta(`Terkompresi: ${formatBytes(data.sizeBytes)} · ${data.width}×${data.height}px WebP`);
      }
    } catch (error) {
      setDialogError(error instanceof Error ? error.message : "Gagal mengunggah thumbnail.");
    } finally {
      setUploading(false);
      inputEl.value = "";
    }
  }

  async function insertInlineImages(rawFiles: File[]) {
    const imageFiles = rawFiles.filter(
      (f) => f.type.startsWith("image/") && f.type !== "image/svg+xml"
    );
    if (imageFiles.length === 0) {
      setDialogError("Pilih file gambar JPG, PNG, atau WebP.");
      return;
    }

    const el = textareaRef.current;
    const start = el?.selectionStart ?? content.length;
    const end = el?.selectionEnd ?? content.length;

    setUploadingInline(true);
    setDialogError(null);
    setInlineUploadMeta(null);

    try {
      const snippets: string[] = [];
      let totalBytes = 0;

      for (const file of imageFiles) {
        const data = await uploadImageFile(file, "articles");
        const cleanCaption =
          file.name
            .replace(/\.[^.]+$/, "")
            .replace(/[-_]+/g, " ")
            .replace(/[\[\]]/g, "")
            .trim() || "Gambar ilustrasi";
        snippets.push(`![${cleanCaption}](${data.url})`);
        totalBytes += data.sizeBytes ?? 0;
      }

      const insertion = `\n\n${snippets.join("\n\n")}\n\n`;
      setContent((prev) => {
        const safeStart = Math.min(start, prev.length);
        const safeEnd = Math.min(Math.max(end, safeStart), prev.length);
        return prev.slice(0, safeStart) + insertion + prev.slice(safeEnd);
      });

      const sizeText = totalBytes > 0 ? ` (${formatBytes(totalBytes)} WebP)` : "";
      setInlineUploadMeta(
        `${snippets.length} gambar disisipkan${sizeText}. Edit teks di dalam [...] untuk mengganti caption.`
      );

      setTimeout(() => {
        el?.focus();
      }, 0);
    } catch (error) {
      setDialogError(error instanceof Error ? error.message : "Gagal mengunggah gambar artikel.");
    } finally {
      setUploadingInline(false);
    }
  }

  async function handleInlineImageInput(e: React.ChangeEvent<HTMLInputElement>) {
    const inputEl = e.target;
    const files = Array.from(inputEl.files ?? []);
    if (files.length === 0) return;
    await insertInlineImages(files);
    inputEl.value = "";
  }

  function handleEditorPaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    const items = Array.from(e.clipboardData.items ?? []);
    const pastedImages = items
      .filter((item) => item.kind === "file" && item.type.startsWith("image/"))
      .map((item) => item.getAsFile())
      .filter((f): f is File => Boolean(f));

    if (pastedImages.length > 0) {
      e.preventDefault();
      void insertInlineImages(pastedImages);
    }
  }

  function handleEditorDrop(e: React.DragEvent<HTMLTextAreaElement>) {
    const droppedImages = Array.from(e.dataTransfer.files ?? []).filter((f) =>
      f.type.startsWith("image/")
    );
    setDragOverEditor(false);
    if (droppedImages.length > 0) {
      e.preventDefault();
      void insertInlineImages(droppedImages);
    }
  }

  async function handleSubmitPost(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setDialogError(null);
    const formData = new FormData(e.currentTarget);
    formData.set("content", content);
    formData.set("thumbnailUrl", thumbnailUrl);
    formData.set("status", status);
    formData.set("category", category);

    const res = editing
      ? await updatePostAction(editing.id, formData)
      : await createPostAction(formData);

    setSaving(false);
    if (res.error) {
      setDialogError(res.error);
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Artikel disimpan." });
    setDialogOpen(false);
    router.refresh();
  }

  async function handleToggle(id: string) {
    setFeedback(null);
    const res = await togglePostStatusAction(id);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Status diperbarui." });
    router.refresh();
  }

  async function handleDeletePost(id: string, title: string) {
    if (!confirm(`Hapus artikel "${title}"?`)) return;
    setFeedback(null);
    const res = await deletePostAction(id);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Artikel dihapus." });
    router.refresh();
  }

  async function handleSubmitPub(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setDialogError(null);
    const formData = new FormData(e.currentTarget);
    formData.set("isFeatured", String(pubFeatured));

    const res = editingPub
      ? await updatePublicationAction(editingPub.id, formData)
      : await createPublicationAction(formData);

    setSaving(false);
    if (res.error) {
      setDialogError(res.error);
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Publikasi disimpan." });
    setPubOpen(false);
    router.refresh();
  }

  async function handleDeletePub(id: string, title: string) {
    if (!confirm(`Hapus publikasi "${title}"?`)) return;
    setFeedback(null);
    const res = await deletePublicationAction(id);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Publikasi dihapus." });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-celc-primary">
          Scientific Knowledge Hub
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
          Artikel Blog & Publikasi Scopus
        </h1>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border-red-200 bg-celc-primary-light text-celc-primary"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <Tabs defaultValue="articles">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="articles">Artikel Blog ({posts.length})</TabsTrigger>
            <TabsTrigger value="scopus">
              <Award className="h-3.5 w-3.5 mr-1" />
              Publikasi Scopus ({publications.length})
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Articles Tab */}
        <TabsContent value="articles" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={openCreatePost}>
              <Plus className="h-4 w-4" />
              Tulis Artikel Baru
            </Button>
          </div>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-celc-border bg-zinc-50 text-xs uppercase tracking-wider text-celc-muted">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Judul Artikel</th>
                    <th className="px-5 py-3.5 font-semibold">Kategori</th>
                    <th className="px-5 py-3.5 font-semibold">Status QC</th>
                    <th className="px-5 py-3.5 font-semibold">Tanggal</th>
                    <th className="px-5 py-3.5 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-celc-border">
                  {posts.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-celc-muted">
                        Belum ada artikel.
                      </td>
                    </tr>
                  ) : (
                    posts.map((post) => (
                      <tr key={post.id} className="hover:bg-zinc-50/70">
                        <td className="px-5 py-4">
                          <p className="font-bold text-celc-dark line-clamp-1">{post.title}</p>
                          <p className="text-xs text-celc-muted font-mono">
                            /{post.slug} · {post.author.name}
                          </p>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <Badge variant="offline" className="text-[10px]">
                            {POST_CATEGORY_LABELS[post.category] ?? post.category}
                          </Badge>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <Badge variant={post.status === "published" ? "success" : "warning"}>
                            {post.status === "published" ? "Published" : "Draft QC"}
                          </Badge>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap text-xs text-celc-muted">
                          {formatDate(post.publishedAt ?? post.createdAt)}
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <Button variant="outline" size="sm" onClick={() => handleToggle(post.id)}>
                              <Send className="h-3.5 w-3.5" />
                              {post.status === "published" ? "Unpublish" : "Publish"}
                            </Button>
                            {post.status === "published" && (
                              <Button variant="ghost" size="icon" asChild>
                                <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer">
                                  <Eye className="h-4 w-4 text-zinc-600" />
                                </a>
                              </Button>
                            )}
                            <Button variant="ghost" size="icon" onClick={() => openEditPost(post)}>
                              <Pencil className="h-4 w-4 text-zinc-600" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeletePost(post.id, post.title)}
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        {/* Scopus Publications Tab */}
        <TabsContent value="scopus" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={openCreatePub}>
              <Plus className="h-4 w-4" />
              Tambah Publikasi Scopus
            </Button>
          </div>

          <div className="space-y-4">
            {publications.length === 0 ? (
              <Card className="p-10 text-center border-dashed text-sm text-celc-muted">
                Belum ada publikasi Scopus.
              </Card>
            ) : (
              publications.map((pub) => (
                <Card key={pub.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap gap-2">
                      {pub.quartile && <Badge variant="dark">Scopus {pub.quartile}</Badge>}
                      <Badge variant="offline">{pub.topic}</Badge>
                      <Badge variant="neutral">{pub.year}</Badge>
                    </div>
                    <h3 className="font-bold text-celc-dark">{pub.title}</h3>
                    <p className="text-xs text-celc-muted">
                      {pub.authors} · <em className="text-celc-primary">{pub.journal}</em>
                      {pub.doi ? ` · DOI: ${pub.doi}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {pub.externalUrl && (
                      <Button variant="ghost" size="icon" asChild>
                        <a href={pub.externalUrl} target="_blank" rel="noreferrer">
                          <ExternalLink className="h-4 w-4 text-zinc-600" />
                        </a>
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => openEditPub(pub)}>
                      <Pencil className="h-4 w-4 text-zinc-600" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeletePub(pub.id, pub.title)}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Create / Edit Post Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Artikel Keilmuan" : "Tulis Artikel Baru"}</DialogTitle>
            <DialogDescription>
              Pilih kategori dan status publikasi (Draft QC / Published).
            </DialogDescription>
          </DialogHeader>

          <form key={editing?.id ?? "new-post"} onSubmit={handleSubmitPost} className="space-y-4">
            {dialogError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-celc-primary-light px-3.5 py-2.5 text-sm text-celc-primary">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{dialogError}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="post-title">Judul Artikel</Label>
              <Input id="post-title" name="title" defaultValue={editing?.title ?? ""} required />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="post-cat">Kategori</Label>
                <select
                  id="post-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PostCategory)}
                  className="flex h-10 w-full rounded-xl border border-celc-border bg-white px-3 text-sm text-celc-dark"
                >
                  {Object.entries(POST_CATEGORY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="post-status">Status Publikasi</Label>
                <select
                  id="post-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PostStatus)}
                  className="flex h-10 w-full rounded-xl border border-celc-border bg-white px-3 text-sm text-celc-dark"
                >
                  <option value="draft">Draft (Internal QC)</option>
                  <option value="published">Published (Tampil Publik)</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="post-slug">Slug (opsional)</Label>
                <Input id="post-slug" name="slug" defaultValue={editing?.slug ?? ""} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="post-thumb">Thumbnail Artikel (opsional)</Label>
              <div className="flex flex-wrap gap-2">
                <Input
                  id="post-thumb"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  placeholder="/api/media/... atau https://..."
                  className="flex-1 min-w-[200px]"
                />
                <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-celc-border bg-zinc-50 px-3.5 text-sm font-semibold text-celc-dark hover:bg-zinc-100">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  Upload
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleThumbnailUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <p className="text-[11px] text-celc-muted">{UPLOAD_HINT_TEXT}</p>
              {uploadMeta && (
                <p className="text-[11px] font-semibold text-emerald-700">{uploadMeta}</p>
              )}
            </div>

            <Tabs defaultValue="write">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <TabsList>
                  <TabsTrigger value="write">Editor</TabsTrigger>
                  <TabsTrigger value="preview">Preview</TabsTrigger>
                </TabsList>
                <div className="flex items-center gap-1">
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => insertMarkdown("## ", "")}>
                    <Heading2 className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => insertMarkdown("**", "**")}>
                    <Bold className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => insertMarkdown("*", "*")}>
                    <Italic className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => insertMarkdown("- ", "")}>
                    <List className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => insertMarkdown("> ", "")}>
                    <Quote className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => insertMarkdown("```\n", "\n```")}>
                    <Code className="h-4 w-4" />
                  </Button>
                  <label className="ml-1 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-celc-border bg-white px-2.5 text-xs font-semibold text-celc-dark shadow-xs hover:bg-zinc-50">
                    {uploadingInline ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-celc-primary" />
                    ) : (
                      <ImagePlus className="h-3.5 w-3.5 text-celc-primary" />
                    )}
                    <span>{uploadingInline ? "Mengunggah..." : "Sisipkan Gambar"}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      multiple
                      disabled={uploadingInline}
                      onChange={handleInlineImageInput}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <TabsContent value="write" className="mt-0 space-y-1.5">
                <Textarea
                  ref={textareaRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  onPaste={handleEditorPaste}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (!dragOverEditor) setDragOverEditor(true);
                  }}
                  onDragLeave={() => setDragOverEditor(false)}
                  onDrop={handleEditorDrop}
                  rows={10}
                  className={`font-mono text-sm leading-relaxed transition-all ${
                    dragOverEditor ? "border-celc-primary ring-2 ring-celc-primary/40" : ""
                  }`}
                  required
                />
                <p className="text-[11px] text-celc-muted">
                  Tips: Klik <strong>Sisipkan Gambar</strong>, paste (Ctrl+V), atau drag &amp; drop gambar ke editor. Teks di dalam <code>[caption]</code> akan tampil sebagai keterangan gambar.
                </p>
                {inlineUploadMeta && (
                  <p className="text-[11px] font-semibold text-emerald-700">{inlineUploadMeta}</p>
                )}
              </TabsContent>
              <TabsContent value="preview" className="mt-0">
                <div className="min-h-[240px] rounded-xl border border-celc-border bg-zinc-50/50 p-5">
                  {content.trim() ? (
                    <MarkdownContent content={content} />
                  ) : (
                    <p className="text-sm text-celc-muted">Belum ada konten.</p>
                  )}
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editing ? "Simpan Perubahan" : "Simpan Artikel"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Create / Edit Scopus Publication Dialog */}
      <Dialog open={pubOpen} onOpenChange={setPubOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {editingPub ? "Edit Publikasi Scopus" : "Tambah Publikasi Scopus"}
            </DialogTitle>
            <DialogDescription>
              Ditampilkan pada halaman /blog?tab=scopus dan halaman Profil Founder (/founder).
            </DialogDescription>
          </DialogHeader>
          <form key={editingPub?.id ?? "new-pub"} onSubmit={handleSubmitPub} className="space-y-4">
            {dialogError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-celc-primary-light px-3.5 py-2.5 text-sm text-celc-primary">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{dialogError}</span>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="pub-title">Judul Paper / Artikel Jurnal</Label>
              <Input id="pub-title" name="title" defaultValue={editingPub?.title ?? ""} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pub-authors">Penulis</Label>
              <Input id="pub-authors" name="authors" defaultValue={editingPub?.authors ?? ""} required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="pub-journal">Nama Jurnal</Label>
                <Input id="pub-journal" name="journal" defaultValue={editingPub?.journal ?? ""} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pub-year">Tahun</Label>
                <Input
                  id="pub-year"
                  name="year"
                  type="number"
                  defaultValue={editingPub?.year ?? new Date().getFullYear()}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="pub-quartile">Quartile</Label>
                <Input id="pub-quartile" name="quartile" defaultValue={editingPub?.quartile ?? "Q1"} placeholder="Q1 / Q2" />
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="pub-topic">Topik Riset</Label>
                <Input id="pub-topic" name="topic" defaultValue={editingPub?.topic ?? "Teknologi Membran"} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="pub-doi">DOI (opsional)</Label>
                <Input id="pub-doi" name="doi" defaultValue={editingPub?.doi ?? ""} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pub-url">Link Jurnal (opsional)</Label>
                <Input id="pub-url" name="externalUrl" type="url" defaultValue={editingPub?.externalUrl ?? ""} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pub-abstract">Abstrak Ringkas (opsional)</Label>
              <Textarea id="pub-abstract" name="abstract" rows={3} defaultValue={editingPub?.abstract ?? ""} />
            </div>
            <div className="grid grid-cols-2 gap-4 items-center">
              <div className="space-y-1.5">
                <Label htmlFor="pub-order">Urutan</Label>
                <Input id="pub-order" name="order" type="number" min={0} defaultValue={editingPub?.order ?? 1} />
              </div>
              <label className="flex items-center gap-2 text-sm font-semibold text-celc-dark pt-5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pubFeatured}
                  onChange={(e) => setPubFeatured(e.target.checked)}
                  className="h-4 w-4 accent-celc-primary"
                />
                Featured
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setPubOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Simpan Publikasi
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
