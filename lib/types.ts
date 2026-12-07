export type RepoType = "widget" | "tool";

export type CatalogItem = {
  id: string;
  name: string;
  fullName: string;
  owner: string;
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
  type: RepoType;
  isOfficial: boolean;
};

export type CatalogFile = {
  generatedAt: string;
  items: CatalogItem[];
};
