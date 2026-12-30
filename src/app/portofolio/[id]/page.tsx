import React from "react";
import { PortfolioModel } from "@/lib/db/models/Portfolio";
import Link from "next/link";
import PortfolioDetailClient from "./PortfolioDetailClient";

export const revalidate = 3600;

export default async function PortfolioDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const unwrappedParams = await params;
  const portfolioId = parseInt(unwrappedParams.id, 10);

  if (isNaN(portfolioId)) {
    return (
      <div className="min-h-screen bg-transparent flex flex-col items-center justify-center px-4">
        <div className="glass-panel rounded-3xl p-10 text-center max-w-md w-full flex flex-col items-center gap-5">
          <p className="text-[var(--text-primary)] text-2xl font-semibold">
            Invalid Portfolio ID.
          </p>
          <Link
            href="/portofolio"
            className="px-6 py-3 glass-button-primary rounded-full font-medium"
          >
            Back to Portfolio
          </Link>
        </div>
      </div>
    );
  }

  let portfolio = null;
  try {
    portfolio = await PortfolioModel.findById(portfolioId);
  } catch (error) {
    console.error("Failed to fetch portfolio detail:", error);
  }

  if (!portfolio) {
    return (
      <div className="min-h-screen bg-transparent flex flex-col items-center justify-center px-4">
        <div className="glass-panel rounded-3xl p-10 text-center max-w-md w-full flex flex-col items-center gap-5">
          <p className="text-[var(--text-primary)] text-2xl font-semibold">
            Portfolio not found.
          </p>
          <Link
            href="/portofolio"
            className="px-6 py-3 glass-button-primary rounded-full font-medium"
          >
            Back to Portfolio
          </Link>
        </div>
      </div>
    );
  }

  return <PortfolioDetailClient portfolio={portfolio} />;
}
