export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      bulletin_selections: {
        Row: {
          bulletin_id: string
          created_at: string
          id: string
          market: string
          prediction_id: string
          probability: number
          status: string
        }
        ComputedFields: never
        Insert: {
          bulletin_id: string
          created_at?: string
          id?: string
          market: string
          prediction_id: string
          probability: number
          status?: string
        }
        Update: {
          bulletin_id?: string
          created_at?: string
          id?: string
          market?: string
          prediction_id?: string
          probability?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "bulletin_selections_bulletin_id_fkey"
            columns: ["bulletin_id"]
            isOneToOne: false
            referencedRelation: "bulletins"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bulletin_selections_prediction_id_fkey"
            columns: ["prediction_id"]
            isOneToOne: false
            referencedRelation: "predictions"
            referencedColumns: ["id"]
          },
        ]
      }
      bulletins: {
        Row: {
          created_at: string
          id: string
          name: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bulletins_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      data_sources: {
        Row: {
          coverage: NonNullable<Json>
          created_at: string
          enabled: boolean
          id: string
          last_sync_at: string | null
          name: string
          status: string
        }
        ComputedFields: never
        Insert: {
          coverage?: NonNullable<Json>
          created_at?: string
          enabled?: boolean
          id: string
          last_sync_at?: string | null
          name: string
          status?: string
        }
        Update: {
          coverage?: NonNullable<Json>
          created_at?: string
          enabled?: boolean
          id?: string
          last_sync_at?: string | null
          name?: string
          status?: string
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          match_id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          match_id: number
          user_id: string
        }
        Update: {
          created_at?: string
          match_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      matches: {
        Row: {
          away_score: number | null
          away_team: string
          away_team_id: number | null
          competition: string
          competition_code: string | null
          country: string | null
          home_score: number | null
          home_team: string
          home_team_id: number | null
          id: number
          kickoff: string
          provider_updated_at: string | null
          source_id: string
          status: string
          updated_at: string
          venue: string | null
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          away_score?: number | null
          away_team: string
          away_team_id?: number | null
          competition: string
          competition_code?: string | null
          country?: string | null
          home_score?: number | null
          home_team: string
          home_team_id?: number | null
          id: number
          kickoff: string
          provider_updated_at?: string | null
          source_id: string
          status: string
          updated_at?: string
          venue?: string | null
          verified_at?: string
        }
        Update: {
          away_score?: number | null
          away_team?: string
          away_team_id?: number | null
          competition?: string
          competition_code?: string | null
          country?: string | null
          home_score?: number | null
          home_team?: string
          home_team_id?: number | null
          id?: number
          kickoff?: string
          provider_updated_at?: string | null
          source_id?: string
          status?: string
          updated_at?: string
          venue?: string | null
          verified_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "matches_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "data_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      predictions: {
        Row: {
          confidence: string
          created_at: string
          explanation: string
          id: string
          inputs: NonNullable<Json>
          match_id: number
          model_version: string
          probabilities: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          confidence: string
          created_at?: string
          explanation: string
          id?: string
          inputs: NonNullable<Json>
          match_id: number
          model_version: string
          probabilities: NonNullable<Json>
        }
        Update: {
          confidence?: string
          created_at?: string
          explanation?: string
          id?: string
          inputs?: NonNullable<Json>
          match_id?: number
          model_version?: string
          probabilities?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "predictions_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          id: string
          preferences: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string
          id: string
          preferences?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          preferences?: NonNullable<Json>
        }
        Relationships: []
      }
      sync_logs: {
        Row: {
          created_at: string
          error: string | null
          found: number
          id: string
          source_id: string
          status: string
          updated: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          found?: number
          id?: string
          source_id: string
          status: string
          updated?: number
        }
        Update: {
          created_at?: string
          error?: string | null
          found?: number
          id?: string
          source_id?: string
          status?: string
          updated?: number
        }
        Relationships: [
          {
            foreignKeyName: "sync_logs_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "data_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      user_picks: {
        Row: { id: string; user_id: string; match_id: number; market: string; selection: string; status: string; created_at: string; settled_at: string | null }
        Insert: { id?: string; user_id: string; match_id: number; market: string; selection: string; status?: string; created_at?: string; settled_at?: string | null }
        Update: { id?: string; user_id?: string; match_id?: number; market?: string; selection?: string; status?: string; created_at?: string; settled_at?: string | null }
        Relationships: [
          { foreignKeyName: "user_picks_match_id_fkey"; columns: ["match_id"]; isOneToOne: false; referencedRelation: "matches"; referencedColumns: ["id"] }
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
