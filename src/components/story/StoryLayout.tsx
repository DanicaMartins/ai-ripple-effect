"use client";

import type { ReactNode } from "react";
import { StorySidebar } from "@/components/story/StorySidebar";

type StoryLayoutProps = {
  children: ReactNode;
};

export function StoryLayout({ children }: StoryLayoutProps) {
  return (
    <div className="story-explore-shell story-stack-cover relative bg-background">
      <StorySidebar />
      <main className="story-explore-main min-w-0">{children}</main>
    </div>
  );
}
