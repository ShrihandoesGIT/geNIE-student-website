import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CreatorProfile } from "@/components/creators/CreatorProfile";
import { CREATORS } from "@/lib/creators";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return CREATORS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const creator = CREATORS.find((item) => item.slug === slug);
  return creator ? { title: `${creator.firstName} ${creator.lastName}` } : {};
}

export default async function CreatorPage({ params }: Props) {
  const { slug } = await params;
  const index = CREATORS.findIndex((item) => item.slug === slug);
  if (index === -1) notFound();
  return (
    <CreatorProfile
      creator={CREATORS[index]}
      index={index}
      other={CREATORS[(index + 1) % CREATORS.length]}
    />
  );
}
