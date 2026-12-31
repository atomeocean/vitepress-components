export interface FAQItem {
  id?: string
  question: string
  answer?: string
  /** 按规格分列的答案，key 为规格 key；提供后不再显示 answer */
  answersBySpec?: Record<string, string>
  link?: { href: string; label: string }
}
