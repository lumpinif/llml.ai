export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      chat_attachments: {
        Row: {
          bucket_name: string | null
          chat_id: string | null
          created_at: string
          file_name: string
          file_size: number
          file_type: string
          file_url: string
          id: string
          updated_at: string
          user_id: string
          version: number | null
          visibility: Database["public"]["Enums"]["visibility_type"]
        }
        Insert: {
          bucket_name?: string | null
          chat_id?: string | null
          created_at?: string
          file_name: string
          file_size: number
          file_type: string
          file_url: string
          id?: string
          updated_at?: string
          user_id: string
          version?: number | null
          visibility?: Database["public"]["Enums"]["visibility_type"]
        }
        Update: {
          bucket_name?: string | null
          chat_id?: string | null
          created_at?: string
          file_name?: string
          file_size?: number
          file_type?: string
          file_url?: string
          id?: string
          updated_at?: string
          user_id?: string
          version?: number | null
          visibility?: Database["public"]["Enums"]["visibility_type"]
        }
        Relationships: [
          {
            foreignKeyName: "chat_attachments_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "chats"
            referencedColumns: ["id"]
          },
        ]
      }
      chats: {
        Row: {
          created_at: string
          description: string | null
          id: string
          last_message_at: string | null
          model: string
          temperature: number | null
          title: string
          updated_at: string
          user_id: string
          visibility: Database["public"]["Enums"]["visibility_type"]
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          last_message_at?: string | null
          model?: string
          temperature?: number | null
          title: string
          updated_at?: string
          user_id: string
          visibility?: Database["public"]["Enums"]["visibility_type"]
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          last_message_at?: string | null
          model?: string
          temperature?: number | null
          title?: string
          updated_at?: string
          user_id?: string
          visibility?: Database["public"]["Enums"]["visibility_type"]
        }
        Relationships: [
          {
            foreignKeyName: "chat_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          billing_address: Json | null
          stripe_customer_id: string | null
          user_id: string
        }
        Insert: {
          billing_address?: Json | null
          stripe_customer_id?: string | null
          user_id: string
        }
        Update: {
          billing_address?: Json | null
          stripe_customer_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "customers_user_id_fkey1"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          content: string | null
          created_at: string
          id: string
          kind: Database["public"]["Enums"]["block_kind"]
          title: string
          user_id: string
        }
        Insert: {
          content?: string | null
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["block_kind"]
          title: string
          user_id: string
        }
        Update: {
          content?: string | null
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["block_kind"]
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      feedbacks: {
        Row: {
          created_at: string
          guest_id: string | null
          id: number
          message: string
          type: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          guest_id?: string | null
          id?: number
          message: string
          type?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          guest_id?: string | null
          id?: number
          message?: string
          type?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feedbacks_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedbacks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      guests: {
        Row: {
          created_at: string | null
          daily_message_count: number | null
          daily_message_reset: string | null
          daily_pro_model_message_count: number | null
          daily_pro_model_reset: string | null
          id: string
          ip_address: unknown | null
          last_active_at: string | null
          metadata: Json | null
          monthly_llml_links_count: number | null
          monthly_llml_read_count: number | null
          monthly_llml_reset: string | null
          total_links_count: number | null
          total_message_count: number | null
          total_pro_model_message_count: number | null
          total_read_count: number | null
          user_agent: string | null
        }
        Insert: {
          created_at?: string | null
          daily_message_count?: number | null
          daily_message_reset?: string | null
          daily_pro_model_message_count?: number | null
          daily_pro_model_reset?: string | null
          id?: string
          ip_address?: unknown | null
          last_active_at?: string | null
          metadata?: Json | null
          monthly_llml_links_count?: number | null
          monthly_llml_read_count?: number | null
          monthly_llml_reset?: string | null
          total_links_count?: number | null
          total_message_count?: number | null
          total_pro_model_message_count?: number | null
          total_read_count?: number | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string | null
          daily_message_count?: number | null
          daily_message_reset?: string | null
          daily_pro_model_message_count?: number | null
          daily_pro_model_reset?: string | null
          id?: string
          ip_address?: unknown | null
          last_active_at?: string | null
          metadata?: Json | null
          monthly_llml_links_count?: number | null
          monthly_llml_read_count?: number | null
          monthly_llml_reset?: string | null
          total_links_count?: number | null
          total_message_count?: number | null
          total_pro_model_message_count?: number | null
          total_read_count?: number | null
          user_agent?: string | null
        }
        Relationships: []
      }
      links_trees: {
        Row: {
          children: Json | null
          created_at: string | null
          error: string | null
          executionTime: string | null
          extractedLinks: Json | null
          id: string
          lastUpdated: string
          lastVisited: string | null
          links_holistic: boolean | null
          metadata: Json | null
          name: string | null
          rootUrl: string | null
          skippedUrls: Json | null
          totalUrls: number | null
          url: string
          user_id: string
        }
        Insert: {
          children?: Json | null
          created_at?: string | null
          error?: string | null
          executionTime?: string | null
          extractedLinks?: Json | null
          id?: string
          lastUpdated: string
          lastVisited?: string | null
          links_holistic?: boolean | null
          metadata?: Json | null
          name?: string | null
          rootUrl?: string | null
          skippedUrls?: Json | null
          totalUrls?: number | null
          url: string
          user_id: string
        }
        Update: {
          children?: Json | null
          created_at?: string | null
          error?: string | null
          executionTime?: string | null
          extractedLinks?: Json | null
          id?: string
          lastUpdated?: string
          lastVisited?: string | null
          links_holistic?: boolean | null
          metadata?: Json | null
          name?: string | null
          rootUrl?: string | null
          skippedUrls?: Json | null
          totalUrls?: number | null
          url?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "links_trees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          attachments: Json[] | null
          chat_id: string
          content: string | null
          created_at: string
          finish_reason: string | null
          id: string
          parts: Json | null
          role: Database["public"]["Enums"]["message_role"]
          updated_at: string
          usage: Json | null
          user_id: string | null
        }
        Insert: {
          attachments?: Json[] | null
          chat_id: string
          content?: string | null
          created_at?: string
          finish_reason?: string | null
          id?: string
          parts?: Json | null
          role: Database["public"]["Enums"]["message_role"]
          updated_at?: string
          usage?: Json | null
          user_id?: string | null
        }
        Update: {
          attachments?: Json[] | null
          chat_id?: string
          content?: string | null
          created_at?: string
          finish_reason?: string | null
          id?: string
          parts?: Json | null
          role?: Database["public"]["Enums"]["message_role"]
          updated_at?: string
          usage?: Json | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "chats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      prices: {
        Row: {
          active: boolean | null
          currency: string | null
          description: string | null
          id: string
          interval: Database["public"]["Enums"]["pricing_plan_interval"] | null
          interval_count: number | null
          metadata: Json | null
          product_id: string | null
          trial_period_days: number | null
          type: Database["public"]["Enums"]["pricing_type"] | null
          unit_amount: number | null
        }
        Insert: {
          active?: boolean | null
          currency?: string | null
          description?: string | null
          id: string
          interval?: Database["public"]["Enums"]["pricing_plan_interval"] | null
          interval_count?: number | null
          metadata?: Json | null
          product_id?: string | null
          trial_period_days?: number | null
          type?: Database["public"]["Enums"]["pricing_type"] | null
          unit_amount?: number | null
        }
        Update: {
          active?: boolean | null
          currency?: string | null
          description?: string | null
          id?: string
          interval?: Database["public"]["Enums"]["pricing_plan_interval"] | null
          interval_count?: number | null
          metadata?: Json | null
          product_id?: string | null
          trial_period_days?: number | null
          type?: Database["public"]["Enums"]["pricing_type"] | null
          unit_amount?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "prices_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          active: boolean | null
          description: string | null
          id: string
          image: string | null
          metadata: Json | null
          name: string | null
        }
        Insert: {
          active?: boolean | null
          description?: string | null
          id: string
          image?: string | null
          metadata?: Json | null
          name?: string | null
        }
        Update: {
          active?: boolean | null
          description?: string | null
          id?: string
          image?: string | null
          metadata?: Json | null
          name?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          daily_message_count: number | null
          daily_message_reset: string | null
          daily_pro_model_message_count: number | null
          daily_pro_model_reset: string | null
          email: string
          full_name: string | null
          id: string
          last_active_at: string
          monthly_llml_links_count: number | null
          monthly_llml_read_count: number | null
          monthly_llml_reset: string | null
          plan: Database["public"]["Enums"]["plan_type"]
          preferred_model: string | null
          total_links_count: number | null
          total_message_count: number | null
          total_pro_model_message_count: number | null
          total_read_count: number | null
          updated_at: string
          username: string | null
          website: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          daily_message_count?: number | null
          daily_message_reset?: string | null
          daily_pro_model_message_count?: number | null
          daily_pro_model_reset?: string | null
          email: string
          full_name?: string | null
          id: string
          last_active_at?: string
          monthly_llml_links_count?: number | null
          monthly_llml_read_count?: number | null
          monthly_llml_reset?: string | null
          plan?: Database["public"]["Enums"]["plan_type"]
          preferred_model?: string | null
          total_links_count?: number | null
          total_message_count?: number | null
          total_pro_model_message_count?: number | null
          total_read_count?: number | null
          updated_at?: string
          username?: string | null
          website?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          daily_message_count?: number | null
          daily_message_reset?: string | null
          daily_pro_model_message_count?: number | null
          daily_pro_model_reset?: string | null
          email?: string
          full_name?: string | null
          id?: string
          last_active_at?: string
          monthly_llml_links_count?: number | null
          monthly_llml_read_count?: number | null
          monthly_llml_reset?: string | null
          plan?: Database["public"]["Enums"]["plan_type"]
          preferred_model?: string | null
          total_links_count?: number | null
          total_message_count?: number | null
          total_pro_model_message_count?: number | null
          total_read_count?: number | null
          updated_at?: string
          username?: string | null
          website?: string | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          cancel_at: string | null
          cancel_at_period_end: boolean | null
          canceled_at: string | null
          created: string
          current_period_end: string
          current_period_start: string
          ended_at: string | null
          id: string
          metadata: Json | null
          payment_method: Json | null
          price_id: string | null
          quantity: number | null
          status: Database["public"]["Enums"]["subscription_status"] | null
          trial_end: string | null
          trial_start: string | null
          user_id: string
        }
        Insert: {
          cancel_at?: string | null
          cancel_at_period_end?: boolean | null
          canceled_at?: string | null
          created?: string
          current_period_end?: string
          current_period_start?: string
          ended_at?: string | null
          id: string
          metadata?: Json | null
          payment_method?: Json | null
          price_id?: string | null
          quantity?: number | null
          status?: Database["public"]["Enums"]["subscription_status"] | null
          trial_end?: string | null
          trial_start?: string | null
          user_id: string
        }
        Update: {
          cancel_at?: string | null
          cancel_at_period_end?: boolean | null
          canceled_at?: string | null
          created?: string
          current_period_end?: string
          current_period_start?: string
          ended_at?: string | null
          id?: string
          metadata?: Json | null
          payment_method?: Json | null
          price_id?: string | null
          quantity?: number | null
          status?: Database["public"]["Enums"]["subscription_status"] | null
          trial_end?: string | null
          trial_start?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_price_id_fkey"
            columns: ["price_id"]
            isOneToOne: false
            referencedRelation: "prices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_user_id_fkey1"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      suggestions: {
        Row: {
          created_at: string
          description: string | null
          document_created_at: string
          document_id: string
          id: string
          is_resolved: boolean
          original_text: string
          suggested_text: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          document_created_at: string
          document_id: string
          id?: string
          is_resolved?: boolean
          original_text: string
          suggested_text: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          document_created_at?: string
          document_id?: string
          id?: string
          is_resolved?: boolean
          original_text?: string
          suggested_text?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "suggestions_document_id_document_created_at_fkey"
            columns: ["document_id", "document_created_at"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id", "created_at"]
          },
          {
            foreignKeyName: "suggestions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_favorite_chats: {
        Row: {
          chat_id: string
          created_at: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          chat_id: string
          created_at?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          chat_id?: string
          created_at?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_favorite_chats_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "chats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_favorite_chats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_links_trees: {
        Row: {
          chat_id: string
          created_at: string | null
          id: string
          updated_at: string | null
          url: string
          user_id: string
        }
        Insert: {
          chat_id: string
          created_at?: string | null
          id?: string
          updated_at?: string | null
          url: string
          user_id?: string
        }
        Update: {
          chat_id?: string
          created_at?: string | null
          id?: string
          updated_at?: string | null
          url?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_links_trees_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "chats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_links_trees_url_user_id_fkey"
            columns: ["url", "user_id"]
            isOneToOne: false
            referencedRelation: "links_trees"
            referencedColumns: ["url", "user_id"]
          },
          {
            foreignKeyName: "user_links_trees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      votes: {
        Row: {
          chat_id: string
          is_upvoted: boolean
          message_id: string
        }
        Insert: {
          chat_id: string
          is_upvoted: boolean
          message_id: string
        }
        Update: {
          chat_id?: string
          is_upvoted?: boolean
          message_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "votes_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "chats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "votes_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_api_key: {
        Args: { id_of_user: string; key_description: string }
        Returns: undefined
      }
      get_api_key: {
        Args: { id_of_user: string; secret_id: string }
        Returns: string
      }
      get_next_attachment_version: {
        Args: { p_bucket_name: string; p_storage_path: string }
        Returns: number
      }
      get_user_by_api_key: {
        Args: { user_api_key: string }
        Returns: {
          avatar_url: string | null
          created_at: string
          daily_message_count: number | null
          daily_message_reset: string | null
          daily_pro_model_message_count: number | null
          daily_pro_model_reset: string | null
          email: string
          full_name: string | null
          id: string
          last_active_at: string
          monthly_llml_links_count: number | null
          monthly_llml_read_count: number | null
          monthly_llml_reset: string | null
          plan: Database["public"]["Enums"]["plan_type"]
          preferred_model: string | null
          total_links_count: number | null
          total_message_count: number | null
          total_pro_model_message_count: number | null
          total_read_count: number | null
          updated_at: string
          username: string | null
          website: string | null
        }[]
      }
      is_recent_message: {
        Args: { msg_time: string }
        Returns: boolean
      }
      load_api_keys: {
        Args: { id_of_user: string }
        Returns: string[]
      }
      revoke_api_key: {
        Args: { id_of_user: string; secret_id: string }
        Returns: undefined
      }
    }
    Enums: {
      block_kind: "text" | "image" | "code"
      links_trees_view: "preview" | "markdown" | "metadata" | "raw"
      message_role: "system" | "user" | "assistant" | "data" | "tool"
      plan_type: "free" | "hobby" | "pro" | "guest"
      pricing_plan_interval: "day" | "week" | "month" | "year"
      pricing_type: "one_time" | "recurring"
      subscription_status:
        | "trialing"
        | "active"
        | "canceled"
        | "incomplete"
        | "incomplete_expired"
        | "past_due"
        | "unpaid"
        | "paused"
      visibility_type: "private" | "public" | "team" | "shared" | "unlisted"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      block_kind: ["text", "image", "code"],
      links_trees_view: ["preview", "markdown", "metadata", "raw"],
      message_role: ["system", "user", "assistant", "data", "tool"],
      plan_type: ["free", "hobby", "pro", "guest"],
      pricing_plan_interval: ["day", "week", "month", "year"],
      pricing_type: ["one_time", "recurring"],
      subscription_status: [
        "trialing",
        "active",
        "canceled",
        "incomplete",
        "incomplete_expired",
        "past_due",
        "unpaid",
        "paused",
      ],
      visibility_type: ["private", "public", "team", "shared", "unlisted"],
    },
  },
} as const
