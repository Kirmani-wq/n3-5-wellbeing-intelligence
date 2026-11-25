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
      check_ins: {
        Row: {
          energy_level: number
          id: string
          logged_at: string
          mood_label: Database["public"]["Enums"]["mood_label"]
          mood_level: number
          note: string
          user_id: string
        }
        Insert: {
          energy_level: number
          id?: string
          logged_at?: string
          mood_label: Database["public"]["Enums"]["mood_label"]
          mood_level: number
          note?: string
          user_id: string
        }
        Update: {
          energy_level?: number
          id?: string
          logged_at?: string
          mood_label?: Database["public"]["Enums"]["mood_label"]
          mood_level?: number
          note?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "check_ins_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      companion_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          observation_tag: string | null
          role: Database["public"]["Enums"]["companion_role"]
          safety_flag: Database["public"]["Enums"]["safety_level"]
          saved_to_wellbeing: boolean
          thread_id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          observation_tag?: string | null
          role: Database["public"]["Enums"]["companion_role"]
          safety_flag?: Database["public"]["Enums"]["safety_level"]
          saved_to_wellbeing?: boolean
          thread_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          observation_tag?: string | null
          role?: Database["public"]["Enums"]["companion_role"]
          safety_flag?: Database["public"]["Enums"]["safety_level"]
          saved_to_wellbeing?: boolean
          thread_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "companion_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "companion_threads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "companion_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      companion_threads: {
        Row: {
          created_at: string
          id: string
          title: string
          topic_tag: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          title: string
          topic_tag?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string
          topic_tag?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "companion_threads_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      consents: {
        Row: {
          consent_type: Database["public"]["Enums"]["consent_type"]
          granted: boolean
          granted_at: string
          id: string
          reason: string | null
          revoked_at: string | null
          seq: number
          source: string
          user_id: string
          version: string
        }
        Insert: {
          consent_type: Database["public"]["Enums"]["consent_type"]
          granted: boolean
          granted_at?: string
          id?: string
          reason?: string | null
          revoked_at?: string | null
          seq?: never
          source?: string
          user_id: string
          version?: string
        }
        Update: {
          consent_type?: Database["public"]["Enums"]["consent_type"]
          granted?: boolean
          granted_at?: string
          id?: string
          reason?: string | null
          revoked_at?: string | null
          seq?: never
          source?: string
          user_id?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "consents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      data_requests: {
        Row: {
          completed_at: string | null
          file_path: string | null
          id: string
          requested_at: string
          status: Database["public"]["Enums"]["data_request_status"]
          type: Database["public"]["Enums"]["data_request_type"]
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          file_path?: string | null
          id?: string
          requested_at?: string
          status?: Database["public"]["Enums"]["data_request_status"]
          type: Database["public"]["Enums"]["data_request_type"]
          user_id: string
        }
        Update: {
          completed_at?: string | null
          file_path?: string | null
          id?: string
          requested_at?: string
          status?: Database["public"]["Enums"]["data_request_status"]
          type?: Database["public"]["Enums"]["data_request_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "data_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          created_at: string
          horizon: string
          id: string
          reflection: string
          status: Database["public"]["Enums"]["goal_status"]
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          horizon?: string
          id?: string
          reflection?: string
          status?: Database["public"]["Enums"]["goal_status"]
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          horizon?: string
          id?: string
          reflection?: string
          status?: Database["public"]["Enums"]["goal_status"]
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      habit_completions: {
        Row: {
          completed_on: string
          created_at: string
          habit_id: string
          id: string
          user_id: string
        }
        Insert: {
          completed_on?: string
          created_at?: string
          habit_id: string
          id?: string
          user_id: string
        }
        Update: {
          completed_on?: string
          created_at?: string
          habit_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "habit_completions_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "habit_completions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      habits: {
        Row: {
          archived: boolean
          category: Database["public"]["Enums"]["habit_category"]
          created_at: string
          cue: string
          duration: string
          id: string
          low_capacity_friendly: boolean
          period: Database["public"]["Enums"]["routine_period"]
          title: string
          user_id: string
        }
        Insert: {
          archived?: boolean
          category?: Database["public"]["Enums"]["habit_category"]
          created_at?: string
          cue?: string
          duration?: string
          id?: string
          low_capacity_friendly?: boolean
          period?: Database["public"]["Enums"]["routine_period"]
          title: string
          user_id: string
        }
        Update: {
          archived?: boolean
          category?: Database["public"]["Enums"]["habit_category"]
          created_at?: string
          cue?: string
          duration?: string
          id?: string
          low_capacity_friendly?: boolean
          period?: Database["public"]["Enums"]["routine_period"]
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "habits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      insight_evidence: {
        Row: {
          created_at: string
          id: string
          insight_id: string
          label: string
          source_id: string | null
          source_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          insight_id: string
          label: string
          source_id?: string | null
          source_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          insight_id?: string
          label?: string
          source_id?: string | null
          source_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "insight_evidence_insight_id_fkey"
            columns: ["insight_id"]
            isOneToOne: false
            referencedRelation: "insights"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "insight_evidence_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      insights: {
        Row: {
          confidence: Database["public"]["Enums"]["insight_confidence"]
          created_at: string
          dismiss_reason: string | null
          helpful_anchor: string
          id: string
          linked_response: string
          linked_trigger: string
          model_version: string
          non_causal_note: string
          observed_span: string
          provenance: Database["public"]["Enums"]["statement_provenance"]
          status: Database["public"]["Enums"]["insight_status"]
          summary: string
          theme: Database["public"]["Enums"]["insight_theme"]
          title: string
          updated_at: string
          user_id: string
          user_note: string | null
        }
        Insert: {
          confidence?: Database["public"]["Enums"]["insight_confidence"]
          created_at?: string
          dismiss_reason?: string | null
          helpful_anchor?: string
          id?: string
          linked_response?: string
          linked_trigger?: string
          model_version?: string
          non_causal_note?: string
          observed_span?: string
          provenance?: Database["public"]["Enums"]["statement_provenance"]
          status?: Database["public"]["Enums"]["insight_status"]
          summary: string
          theme?: Database["public"]["Enums"]["insight_theme"]
          title: string
          updated_at?: string
          user_id: string
          user_note?: string | null
        }
        Update: {
          confidence?: Database["public"]["Enums"]["insight_confidence"]
          created_at?: string
          dismiss_reason?: string | null
          helpful_anchor?: string
          id?: string
          linked_response?: string
          linked_trigger?: string
          model_version?: string
          non_causal_note?: string
          observed_span?: string
          provenance?: Database["public"]["Enums"]["statement_provenance"]
          status?: Database["public"]["Enums"]["insight_status"]
          summary?: string
          theme?: Database["public"]["Enums"]["insight_theme"]
          title?: string
          updated_at?: string
          user_id?: string
          user_note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "insights_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      intervention_reflections: {
        Row: {
          context: string
          helpfulness: Database["public"]["Enums"]["helpfulness_level"]
          id: string
          logged_at: string
          note: string
          practice: string
          user_id: string
        }
        Insert: {
          context?: string
          helpfulness?: Database["public"]["Enums"]["helpfulness_level"]
          id?: string
          logged_at?: string
          note?: string
          practice: string
          user_id: string
        }
        Update: {
          context?: string
          helpfulness?: Database["public"]["Enums"]["helpfulness_level"]
          id?: string
          logged_at?: string
          note?: string
          practice?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "intervention_reflections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      memory_items: {
        Row: {
          approved: boolean
          approved_at: string | null
          content: string
          created_at: string
          dimension_id: Database["public"]["Enums"]["dimension_id"] | null
          dismissed: boolean
          id: string
          origin: Database["public"]["Enums"]["memory_origin"]
          source_message_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          approved?: boolean
          approved_at?: string | null
          content: string
          created_at?: string
          dimension_id?: Database["public"]["Enums"]["dimension_id"] | null
          dismissed?: boolean
          id?: string
          origin?: Database["public"]["Enums"]["memory_origin"]
          source_message_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          approved?: boolean
          approved_at?: string | null
          content?: string
          created_at?: string
          dimension_id?: Database["public"]["Enums"]["dimension_id"] | null
          dismissed?: boolean
          id?: string
          origin?: Database["public"]["Enums"]["memory_origin"]
          source_message_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "memory_items_dimension_id_fkey"
            columns: ["dimension_id"]
            isOneToOne: false
            referencedRelation: "wellbeing_dimensions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memory_items_source_message_id_fkey"
            columns: ["source_message_id"]
            isOneToOne: false
            referencedRelation: "companion_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memory_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          id: string
          onboarding_state: string
          timezone: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_name?: string
          id: string
          onboarding_state?: string
          timezone?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          onboarding_state?: string
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      safety_events: {
        Row: {
          action_taken: string
          created_at: string
          id: string
          level: Database["public"]["Enums"]["safety_level"]
          message_id: string | null
          user_id: string
        }
        Insert: {
          action_taken: string
          created_at?: string
          id?: string
          level: Database["public"]["Enums"]["safety_level"]
          message_id?: string | null
          user_id: string
        }
        Update: {
          action_taken?: string
          created_at?: string
          id?: string
          level?: Database["public"]["Enums"]["safety_level"]
          message_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "safety_events_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "companion_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "safety_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      task_plans: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          title: string
          updated_at: string
          user_id: string
          why_heavy: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          title: string
          updated_at?: string
          user_id: string
          why_heavy?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          title?: string
          updated_at?: string
          user_id?: string
          why_heavy?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_plans_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      task_steps: {
        Row: {
          created_at: string
          done: boolean
          id: string
          minutes: number
          plan_id: string
          position: number
          text: string
          user_id: string
        }
        Insert: {
          created_at?: string
          done?: boolean
          id?: string
          minutes?: number
          plan_id: string
          position?: number
          text: string
          user_id: string
        }
        Update: {
          created_at?: string
          done?: boolean
          id?: string
          minutes?: number
          plan_id?: string
          position?: number
          text?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_steps_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "task_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_steps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_preferences: {
        Row: {
          allow_ai_hypotheses: boolean
          check_in_cadence: string
          companion_style: string
          default_pace: Database["public"]["Enums"]["energy_pace"]
          pause_learning: boolean
          remember_reflections: boolean
          safety_region: string | null
          sensitive_topic_guard: boolean
          updated_at: string
          user_id: string
          voice_opt_in: boolean
        }
        Insert: {
          allow_ai_hypotheses?: boolean
          check_in_cadence?: string
          companion_style?: string
          default_pace?: Database["public"]["Enums"]["energy_pace"]
          pause_learning?: boolean
          remember_reflections?: boolean
          safety_region?: string | null
          sensitive_topic_guard?: boolean
          updated_at?: string
          user_id: string
          voice_opt_in?: boolean
        }
        Update: {
          allow_ai_hypotheses?: boolean
          check_in_cadence?: string
          companion_style?: string
          default_pace?: Database["public"]["Enums"]["energy_pace"]
          pause_learning?: boolean
          remember_reflections?: boolean
          safety_region?: string | null
          sensitive_topic_guard?: boolean
          updated_at?: string
          user_id?: string
          voice_opt_in?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "user_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wellbeing_dimensions: {
        Row: {
          guiding_prompt: string
          id: Database["public"]["Enums"]["dimension_id"]
          short_title: string
          sort_order: number
          subtitle: string
          title: string
        }
        Insert: {
          guiding_prompt: string
          id: Database["public"]["Enums"]["dimension_id"]
          short_title: string
          sort_order: number
          subtitle: string
          title: string
        }
        Update: {
          guiding_prompt?: string
          id?: Database["public"]["Enums"]["dimension_id"]
          short_title?: string
          sort_order?: number
          subtitle?: string
          title?: string
        }
        Relationships: []
      }
      wellbeing_statements: {
        Row: {
          confirmed_at: string | null
          created_at: string
          dimension_id: Database["public"]["Enums"]["dimension_id"]
          id: string
          provenance: Database["public"]["Enums"]["statement_provenance"]
          provenance_label: string
          source_message_id: string | null
          status: Database["public"]["Enums"]["statement_status"]
          text: string
          updated_at: string
          user_id: string
        }
        Insert: {
          confirmed_at?: string | null
          created_at?: string
          dimension_id: Database["public"]["Enums"]["dimension_id"]
          id?: string
          provenance?: Database["public"]["Enums"]["statement_provenance"]
          provenance_label?: string
          source_message_id?: string | null
          status?: Database["public"]["Enums"]["statement_status"]
          text: string
          updated_at?: string
          user_id: string
        }
        Update: {
          confirmed_at?: string | null
          created_at?: string
          dimension_id?: Database["public"]["Enums"]["dimension_id"]
          id?: string
          provenance?: Database["public"]["Enums"]["statement_provenance"]
          provenance_label?: string
          source_message_id?: string | null
          status?: Database["public"]["Enums"]["statement_status"]
          text?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wellbeing_statements_dimension_id_fkey"
            columns: ["dimension_id"]
            isOneToOne: false
            referencedRelation: "wellbeing_dimensions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wellbeing_statements_source_message_id_fkey"
            columns: ["source_message_id"]
            isOneToOne: false
            referencedRelation: "companion_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wellbeing_statements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_valid_iana_timezone: { Args: { tz: string }; Returns: boolean }
    }
    Enums: {
      companion_role: "user" | "assistant" | "system_safety"
      consent_type: "memory" | "ai_processing" | "insights" | "research_none"
      data_request_status: "pending" | "completed" | "failed"
      data_request_type: "export" | "delete"
      dimension_id:
        | "experiences"
        | "functional-impact"
        | "context-triggers"
        | "behavioural-patterns"
        | "emotional-patterns"
        | "personal-strengths"
        | "intervention-response"
        | "goals-preferences"
      energy_pace: "full" | "steady" | "low"
      goal_status: "In rhythm" | "Adjusting" | "Milestone reached"
      habit_category: "Grounding" | "Focus" | "Regulation" | "Routine"
      helpfulness_level:
        | "Genuinely helpful"
        | "Context-dependent"
        | "Still testing"
      insight_confidence:
        | "Early observation"
        | "Moderate pattern"
        | "Consistent pattern"
      insight_status: "active" | "confirmed" | "dismissed"
      insight_theme:
        | "Energy & Pacing"
        | "Emotional Rhythm"
        | "Focus & Friction"
        | "Recovery"
      memory_origin: "user_saved" | "ai_suggested"
      mood_label: "Calm" | "Reflective" | "Steady" | "Stretched" | "Drained"
      routine_period: "morning" | "midday" | "evening"
      safety_level: "none" | "concern" | "crisis"
      statement_provenance: "user_confirmed" | "ai_hypothesis"
      statement_status: "active" | "dismissed"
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
      companion_role: ["user", "assistant", "system_safety"],
      consent_type: ["memory", "ai_processing", "insights", "research_none"],
      data_request_status: ["pending", "completed", "failed"],
      data_request_type: ["export", "delete"],
      dimension_id: [
        "experiences",
        "functional-impact",
        "context-triggers",
        "behavioural-patterns",
        "emotional-patterns",
        "personal-strengths",
        "intervention-response",
        "goals-preferences",
      ],
      energy_pace: ["full", "steady", "low"],
      goal_status: ["In rhythm", "Adjusting", "Milestone reached"],
      habit_category: ["Grounding", "Focus", "Regulation", "Routine"],
      helpfulness_level: [
        "Genuinely helpful",
        "Context-dependent",
        "Still testing",
      ],
      insight_confidence: [
        "Early observation",
        "Moderate pattern",
        "Consistent pattern",
      ],
      insight_status: ["active", "confirmed", "dismissed"],
      insight_theme: [
        "Energy & Pacing",
        "Emotional Rhythm",
        "Focus & Friction",
        "Recovery",
      ],
      memory_origin: ["user_saved", "ai_suggested"],
      mood_label: ["Calm", "Reflective", "Steady", "Stretched", "Drained"],
      routine_period: ["morning", "midday", "evening"],
      safety_level: ["none", "concern", "crisis"],
      statement_provenance: ["user_confirmed", "ai_hypothesis"],
      statement_status: ["active", "dismissed"],
    },
  },
} as const
