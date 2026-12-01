export interface FaqItem {
  num: string;
  question: string;
  answer: string;
}

export const STORY_FAQS: FaqItem[] = [
  {
    num: "1",
    question: "Where do you deliver?",
    answer: "We deliver across the United Arab Emirates.",
  },
  {
    num: "2",
    question: "How much is delivery?",
    answer:
      "Standard UAE delivery is AED 17, and delivery is free on orders above AED 199. Certain remote locations may be subject to additional delivery charges. If your address falls within a remote area, any applicable charges will be communicated before shipment.",
  },
  {
    num: "3",
    question: "How long does delivery take?",
    answer:
      "Most orders are delivered within 2 to 4 business days, depending on your location.",
  },
  {
    num: "4",
    question: "Can I change my order after placing it?",
    answer:
      "You can update your order within a short window after checkout by contacting our support team.",
  },
  {
    num: "5",
    question: "Can I return a product?",
    answer: "Unopened products can be returned within 14 days of delivery.",
  },
  {
    num: "6",
    question: "What if my order arrives damaged or incorrect?",
    answer:
      "Reach out within 48 hours with a photo and we will arrange a replacement.",
  },
  {
    num: "7",
    question: "When will I receive my refund?",
    answer:
      "Approved refunds are processed within 5 to 7 business days to your original payment method.",
  },
];
