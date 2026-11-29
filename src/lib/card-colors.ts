/** 6 màu thẻ theo token card-* của DESIGN.md: khóa lưu trong DB và class nền tương ứng. */
export const CARD_COLORS = {
  blue: "bg-card-blue",
  green: "bg-card-green",
  purple: "bg-card-purple",
  pink: "bg-card-pink",
  orange: "bg-card-orange",
  yellow: "bg-card-yellow",
} as const;

export type CardColor = keyof typeof CARD_COLORS;
