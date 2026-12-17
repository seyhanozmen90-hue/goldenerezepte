import Link from "next/link";
import Image from "next/image";

export type BlogCardData = {
  slug: string; title: string; excerpt: string; imageUrl: string | null; imageAlt: string | null;
  publishedAt: Date | null; category: { name: string } | null;
};

export default function BlogCard({ post }: { post: BlogCardData }) {
  return (
    <Link href={`/kuechenwissen/${post.slug}`} className="blog-card">
      <div className="blog-card-img">
        {post.imageUrl ? <Image src={post.imageUrl} alt={post.imageAlt || post.title} fill sizes="(max-width: 600px) 100vw, 320px" style={{ objectFit: "cover" }} loading="lazy" /> : "📖"}
      </div>
      <div className="blog-card-body">
        {post.category && <div className="recipe-card-category">{post.category.name}</div>}
        <div className="blog-card-title">{post.title}</div>
        <div className="blog-card-excerpt">{post.excerpt}</div>
        {post.publishedAt && <div className="blog-card-date">{post.publishedAt.toLocaleDateString("de-DE", { day: "2-digit", month: "long", year: "numeric", timeZone: "Europe/Berlin" })}</div>}
      </div>
    </Link>
  );
}
