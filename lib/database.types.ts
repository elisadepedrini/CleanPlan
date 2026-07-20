export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      appartamenti: {
        Row: {
          id: string;
          nome: string;
          inverno: boolean;
          estate: boolean;
          indirizzo: string | null;
          colore: string | null;
          tariffa_oraria: number | null;
          prezzo_a_pulizia: number | null;
          note: string | null;
          attivo: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          nome: string;
          inverno?: boolean;
          estate?: boolean;
          indirizzo?: string | null;
          colore?: string | null;
          tariffa_oraria?: number | null;
          prezzo_a_pulizia?: number | null;
          note?: string | null;
          attivo?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          nome?: string;
          inverno?: boolean;
          estate?: boolean;
          indirizzo?: string | null;
          colore?: string | null;
          tariffa_oraria?: number | null;
          prezzo_a_pulizia?: number | null;
          note?: string | null;
          attivo?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      soggiorni: {
        Row: {
          id: string;
          appartamento_id: string;
          check_in: string | null;
          check_out: string;
          ospiti: number | null;
          note: string | null;
          fonte: "manuale" | "ical";
          id_esterno: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          appartamento_id: string;
          check_in?: string | null;
          check_out: string;
          ospiti?: number | null;
          note?: string | null;
          fonte?: "manuale" | "ical";
          id_esterno?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          appartamento_id?: string;
          check_in?: string | null;
          check_out?: string;
          ospiti?: number | null;
          note?: string | null;
          fonte?: "manuale" | "ical";
          id_esterno?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "soggiorni_appartamento_id_fkey";
            columns: ["appartamento_id"];
            isOneToOne: false;
            referencedRelation: "appartamenti";
            referencedColumns: ["id"];
          },
        ];
      };
      pulizie: {
        Row: {
          id: string;
          appartamento_id: string;
          soggiorno_id: string | null;
          data: string;
          tipo: "checkout" | "intermedia" | "extra";
          ore: number | null;
          fatto: boolean;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          appartamento_id: string;
          soggiorno_id?: string | null;
          data: string;
          tipo: "checkout" | "intermedia" | "extra";
          ore?: number | null;
          fatto?: boolean;
          note?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          appartamento_id?: string;
          soggiorno_id?: string | null;
          data?: string;
          tipo?: "checkout" | "intermedia" | "extra";
          ore?: number | null;
          fatto?: boolean;
          note?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "pulizie_appartamento_id_fkey";
            columns: ["appartamento_id"];
            isOneToOne: false;
            referencedRelation: "appartamenti";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "pulizie_soggiorno_id_fkey";
            columns: ["soggiorno_id"];
            isOneToOne: false;
            referencedRelation: "soggiorni";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];
