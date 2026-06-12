export interface Vocabulary {
  id: string;
  userId: string;
  word: string;
  translation: string;
  status: "learning" | "mastered";
  exampleSentence?: string;
  exampleTranslation?: string;
  createdAt: any; // Firestore Timestamp
}

export interface TestSubmission {
  id: string;
  userId: string;
  userEmail: string;
  content: string;
  submittedAt: any; // Firestore Timestamp
}

export type ViewType = "library" | "add" | "assistant" | "test";
