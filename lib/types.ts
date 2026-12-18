export type RepoType = "widget" | "tool";

export type CatalogItem = {
  id: string;
  name: string;
  fullName: string;
  owner: string;
  profileUrl: string;
  avatarUrl: string | null;
  description: string;
  homepage: string | null;
  url: string;
  defaultBranch: string;
  topics: string[];
  stars: number;
  pushedAt: string;
  license: string | null;
  language: string | null;
  email: string | null;
  website: string | null;
  twitter: string | null;
  type: RepoType;
  listing: "tagged" | "featured" | "untagged";
  isOfficial: boolean;
};

export type CatalogFile = {
  generatedAt: string;
  items: CatalogItem[];
};
