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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          car_co2_kg_per_km: number
          id: string
          maximum_reasonable_speed_kmh: number
          minimum_commute_km: number
          points_per_commute: number
          points_per_km: number
        }
        Insert: {
          car_co2_kg_per_km: number
          id?: string
          maximum_reasonable_speed_kmh: number
          minimum_commute_km: number
          points_per_commute: number
          points_per_km: number
        }
        Update: {
          car_co2_kg_per_km?: number
          id?: string
          maximum_reasonable_speed_kmh?: number
          minimum_commute_km?: number
          points_per_commute?: number
          points_per_km?: number
        }
        Relationships: []
      }
      challenge_participants: {
        Row: {
          challenge_id: string
          id: string
          joined_at: string
          user_id: string
        }
        Insert: {
          challenge_id?: string
          id?: string
          joined_at?: string
          user_id?: string
        }
        Update: {
          challenge_id?: string
          id?: string
          joined_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenge_participants_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "participant_leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "challenge_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_types: {
        Row: {
          active: boolean
          code: string
          description: string | null
          id: string
          name: string
          sort_order: number
        }
        Insert: {
          active?: boolean
          code: string
          description?: string | null
          id?: string
          name: string
          sort_order?: number
        }
        Update: {
          active?: boolean
          code?: string
          description?: string | null
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      challenges: {
        Row: {
          active: boolean
          challenge_type: string
          description: string | null
          end_date: string
          id: string
          name: string
          start_date: string
          target_value: number
        }
        Insert: {
          active: boolean
          challenge_type: string
          description?: string | null
          end_date: string
          id?: string
          name: string
          start_date: string
          target_value: number
        }
        Update: {
          active?: boolean
          challenge_type?: string
          description?: string | null
          end_date?: string
          id?: string
          name?: string
          start_date?: string
          target_value?: number
        }
        Relationships: [
          {
            foreignKeyName: "challenges_challenge_type_fkey"
            columns: ["challenge_type"]
            isOneToOne: false
            referencedRelation: "challenge_types"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          active: boolean | null
          created_at: string
          employee_count: number | null
          id: string
          logo_url: string | null
          municipality: string | null
          name: string | null
        }
        Insert: {
          active?: boolean | null
          created_at?: string
          employee_count?: number | null
          id?: string
          logo_url?: string | null
          municipality?: string | null
          name?: string | null
        }
        Update: {
          active?: boolean | null
          created_at?: string
          employee_count?: number | null
          id?: string
          logo_url?: string | null
          municipality?: string | null
          name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "companies_municipality_fkey"
            columns: ["municipality"]
            isOneToOne: false
            referencedRelation: "municipalities"
            referencedColumns: ["id"]
          },
        ]
      }
      company_invitation_codes: {
        Row: {
          active: boolean
          code_hash: string
          company_id: string
          created_at: string
          expires_at: string | null
          id: string
          max_uses: number | null
          uses_count: number
        }
        Insert: {
          active?: boolean
          code_hash: string
          company_id: string
          created_at?: string
          expires_at?: string | null
          id?: string
          max_uses?: number | null
          uses_count?: number
        }
        Update: {
          active?: boolean
          code_hash?: string
          company_id?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          max_uses?: number | null
          uses_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "company_invitation_codes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_invitation_codes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company_stats"
            referencedColumns: ["company_id"]
          },
        ]
      }
      municipalities: {
        Row: {
          active: boolean
          code: string
          country: string
          created_at: string
          department: string
          id: string
          name: string
        }
        Insert: {
          active?: boolean
          code: string
          country?: string
          created_at?: string
          department: string
          id?: string
          name: string
        }
        Update: {
          active?: boolean
          code?: string
          country?: string
          created_at?: string
          department?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          company_id: string | null
          created_at: string
          email: string | null
          first_name: string
          id: string
          last_name: string
          role: string | null
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          email?: string | null
          first_name: string
          id?: string
          last_name: string
          role?: string | null
        }
        Update: {
          company_id?: string | null
          created_at?: string
          email?: string | null
          first_name?: string
          id?: string
          last_name?: string
          role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company_stats"
            referencedColumns: ["company_id"]
          },
        ]
      }
      rewards: {
        Row: {
          award_type: string | null
          challenge_id: string | null
          description: string | null
          id: string
          name: string | null
          quantity: number | null
        }
        Insert: {
          award_type?: string | null
          challenge_id?: string | null
          description?: string | null
          id?: string
          name?: string | null
          quantity?: number | null
        }
        Update: {
          award_type?: string | null
          challenge_id?: string | null
          description?: string | null
          id?: string
          name?: string | null
          quantity?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "rewards_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      ride_statuses: {
        Row: {
          active: boolean
          code: string
          created_at: string
          description: string | null
          id: string
          name: string
          sort_order: number
        }
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
          sort_order?: number
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      ride_types: {
        Row: {
          active: boolean
          code: string
          created_at: string
          description: string | null
          id: string
          name: string
          sort_order: number
        }
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
          sort_order?: number
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      rides: {
        Row: {
          alternative_transport_mode: string | null
          co2_avoided_kg: number
          created_at: string
          distance_km: number
          duration_seconds: number
          ended_at: string
          id: string
          points: number
          ride_type: string
          started_at: string
          status: string
          user_id: string
        }
        Insert: {
          alternative_transport_mode?: string | null
          co2_avoided_kg: number
          created_at?: string
          distance_km: number
          duration_seconds: number
          ended_at: string
          id?: string
          points: number
          ride_type: string
          started_at: string
          status?: string
          user_id?: string
        }
        Update: {
          alternative_transport_mode?: string | null
          co2_avoided_kg?: number
          created_at?: string
          distance_km?: number
          duration_seconds?: number
          ended_at?: string
          id?: string
          points?: number
          ride_type?: string
          started_at?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rides_alternative_transport_mode_fkey"
            columns: ["alternative_transport_mode"]
            isOneToOne: false
            referencedRelation: "transport_modes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rides_ride_type_fkey"
            columns: ["ride_type"]
            isOneToOne: false
            referencedRelation: "ride_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rides_status_fkey"
            columns: ["status"]
            isOneToOne: false
            referencedRelation: "ride_statuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rides_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "participant_leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "rides_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      transport_modes: {
        Row: {
          active: boolean
          code: string
          created_at: string
          description: string | null
          emissions_kg_per_passenger_km: number | null
          id: string
          name: string
          sort_order: number
        }
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          description?: string | null
          emissions_kg_per_passenger_km?: number | null
          id?: string
          name: string
          sort_order?: number
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          description?: string | null
          emissions_kg_per_passenger_km?: number | null
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
    }
    Views: {
      company_stats: {
        Row: {
          company_id: string | null
          company_name: string | null
          completed_rides: number | null
          participant_count: number | null
          total_co2_avoided_kg: number | null
          total_distance_km: number | null
          total_duration_seconds: number | null
          total_points: number | null
        }
        Relationships: []
      }
      participant_leaderboard: {
        Row: {
          completed_rides: number | null
          first_name: string | null
          last_name: string | null
          total_co2_avoided_kg: number | null
          total_distance_km: number | null
          total_points: number | null
          user_id: string | null
        }
        Relationships: []
      }
      participant_stats: {
        Row: {
          completed_rides: number | null
          total_co2_avoided_kg: number | null
          total_distance_km: number | null
          total_duration_seconds: number | null
          total_points: number | null
          user_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "rides_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "participant_leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "rides_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      get_completed_ride_status_id: { Args: never; Returns: string }
      join_company_with_code: {
        Args: { invitation_code: string }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
