export interface DiaryMemory {
  place: string;
  description: string;
  photo?: string;
}

export interface DiaryEntry {
  id: number;
  trackId: number;
  dateHeard: string;
  rating: number;
  emotion: string;
  notes: string;
  memory?: DiaryMemory;
}