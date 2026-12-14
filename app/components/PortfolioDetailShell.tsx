"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { PORTFOLIO_DETAIL_STYLES } from "./portfolio-detail-styles";

interface PortfolioDetailShellProps {
  backHref: string;
  backLabel: string;
  children: ReactNode;
}

export default function PortfolioDetailShell({
  backHref,
  backLabel,
  children,
}: PortfolioDetailShellProps) {
  return (
    <div className="pd-root">
      <style>{PORTFOLIO_DETAIL_STYLES}</style>
      <div className="pd-wrap">
        <Link href={backHref} className="pd-back pd-rise">
          <span className="material-icons-round">arrow_back</span>
          {backLabel}
        </Link>
        {children}
      </div>
    </div>
  );
}
