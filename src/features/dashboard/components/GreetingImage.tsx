"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";

type Props = {
  src: string;
  className?: string;
};

/** Ảnh banner trang trí theo buổi (tỉ lệ 3:1, alt rỗng); thiếu hoặc lỗi tải thì hiện nền pastel. */
export function GreetingImage({ src, className }: Props) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "GreetingImage relative aspect-[3/1] w-full shrink-0 overflow-hidden rounded-card border border-hairline bg-card-green md:w-60",
        className,
      )}
    >
      {!failed ? (
        <Image
          src={src}
          alt=""
          width={720}
          height={240}
          sizes="(max-width: 767px) 100vw, 240px"
          priority
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : null}
    </div>
  );
}
