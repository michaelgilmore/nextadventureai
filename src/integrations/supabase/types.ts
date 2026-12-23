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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      chat_threads: {
        Row: {
          created_at: string
          id: string
          messages: NonNullable<Json>
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          messages?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          messages?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      companies: {
        Row: {
          company_size: string
          created_at: string
          description: string
          id: string
          name: string
          office_location: string
          rating: number
          updated_at: string
          user_id: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          company_size?: string
          created_at?: string
          description?: string
          id?: string
          name: string
          office_location?: string
          rating?: number
          updated_at?: string
          user_id: string
          website_url?: string | null
        }
        Update: {
          company_size?: string
          created_at?: string
          description?: string
          id?: string
          name?: string
          office_location?: string
          rating?: number
          updated_at?: string
          user_id?: string
          website_url?: string | null
        }
        Relationships: []
      }
      job_contacts: {
        Row: {
          created_at: string
          id: string
          job_id: string
          name: string
          role_label: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          job_id: string
          name: string
          role_label: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          job_id?: string
          name?: string
          role_label?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_contacts_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          applied_on: string | null
          canonical_url: string
          company: string | null
          created_at: string
          description: string | null
          employment_type: string | null
          external_job_id: string | null
          gaps: string[]
          id: string
          is_active: boolean
          is_flagged: boolean
          linkedin_job_id: string | null
          location: string | null
          match_score: number | null
          match_summary: string | null
          notes: string | null
          posted_at: string | null
          requirements: string[]
          salary: string | null
          scored_resume_id: string | null
          seniority: string | null
          skills: string[]
          source: string
          status: string
          status_changed_on: string | null
          strengths: string[]
          title: string | null
          updated_at: string
          url: string
          user_id: string
          workplace_type: string | null
        }
        ComputedFields: never
        Insert: {
          applied_on?: string | null
          canonical_url: string
          company?: string | null
          created_at?: string
          description?: string | null
          employment_type?: string | null
          external_job_id?: string | null
          gaps?: string[]
          id?: string
          is_active?: boolean
          is_flagged?: boolean
          linkedin_job_id?: string | null
          location?: string | null
          match_score?: number | null
          match_summary?: string | null
          notes?: string | null
          posted_at?: string | null
          requirements?: string[]
          salary?: string | null
          scored_resume_id?: string | null
          seniority?: string | null
          skills?: string[]
          source?: string
          status?: string
          status_changed_on?: string | null
          strengths?: string[]
          title?: string | null
          updated_at?: string
          url: string
          user_id: string
          workplace_type?: string | null
        }
        Update: {
          applied_on?: string | null
          canonical_url?: string
          company?: string | null
          created_at?: string
          description?: string | null
          employment_type?: string | null
          external_job_id?: string | null
          gaps?: string[]
          id?: string
          is_active?: boolean
          is_flagged?: boolean
          linkedin_job_id?: string | null
          location?: string | null
          match_score?: number | null
          match_summary?: string | null
          notes?: string | null
          posted_at?: string | null
          requirements?: string[]
          salary?: string | null
          scored_resume_id?: string | null
          seniority?: string | null
          skills?: string[]
          source?: string
          status?: string
          status_changed_on?: string | null
          strengths?: string[]
          title?: string | null
          updated_at?: string
          url?: string
          user_id?: string
          workplace_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "jobs_scored_resume_id_fkey"
            columns: ["scored_resume_id"]
            isOneToOne: false
            referencedRelation: "resumes"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          cover_letter_seed: string
          created_at: string
          goals: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cover_letter_seed?: string
          created_at?: string
          goals?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cover_letter_seed?: string
          created_at?: string
          goals?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      resumes: {
        Row: {
          content_text: string
          created_at: string
          file_name: string | null
          file_path: string | null
          id: string
          is_primary: boolean
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content_text: string
          created_at?: string
          file_name?: string | null
          file_path?: string | null
          id?: string
          is_primary?: boolean
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content_text?: string
          created_at?: string
          file_name?: string | null
          file_path?: string | null
          id?: string
          is_primary?: boolean
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      sent_documents: {
        Row: {
          content_text: string
          created_at: string
          file_name: string | null
          id: string
          include_in_future: boolean
          job_id: string
          kind: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content_text: string
          created_at?: string
          file_name?: string | null
          id?: string
          include_in_future?: boolean
          job_id: string
          kind: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content_text?: string
          created_at?: string
          file_name?: string | null
          id?: string
          include_in_future?: boolean
          job_id?: string
          kind?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sent_documents_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      skill_level_history: {
        Row: {
          id: string
          level: number
          recorded_at: string
          skill_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          level: number
          recorded_at?: string
          skill_id: string
          user_id: string
        }
        Update: {
          id?: string
          level?: number
          recorded_at?: string
          skill_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "skill_level_history_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "user_skills"
            referencedColumns: ["id"]
          },
        ]
      }
      user_skills: {
        Row: {
          created_at: string
          id: string
          improvement_plan: string
          label: string
          level: number
          skill_key: string
          target_level: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          improvement_plan?: string
          label: string
          level?: number
          skill_key: string
          target_level?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          improvement_plan?: string
          label?: string
          level?: number
          skill_key?: string
          target_level?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      work_experience: {
        Row: {
          additional_details: string
          company_name: string
          created_at: string
          id: string
          role_title: string
          software_tools: string
          team_structure: string
          technologies: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          additional_details?: string
          company_name: string
          created_at?: string
          id?: string
          role_title?: string
          software_tools?: string
          team_structure?: string
          technologies?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          additional_details?: string
          company_name?: string
          created_at?: string
          id?: string
          role_title?: string
          software_tools?: string
          team_structure?: string
          technologies?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
