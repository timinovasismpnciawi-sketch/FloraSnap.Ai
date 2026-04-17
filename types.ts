
export enum PlantType {
  MONOCOT = 'Monokotil',
  DICOT = 'Dikotil',
  UNKNOWN = 'Tidak Diketahui'
}

export interface PlantInfo {
  name: string;
  scientificName: string;
  type: PlantType;
  confidence: number;
  explanation: {
    morphology: string;
    roots: string;
    leaves: string;
    seeds: string;
    funFact: string;
  };
  summary: string;
}

export interface AppState {
  isAnalyzing: boolean;
  result: PlantInfo | null;
  error: string | null;
  capturedImage: string | null;
}
