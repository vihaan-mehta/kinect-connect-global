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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      chat_channels: {
        Row: {
          created_at: string
          id: string
          name: string
          pair_key: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          pair_key?: string | null
          type: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          pair_key?: string | null
          type?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          attachment_name: string | null
          attachment_type: string | null
          attachment_url: string | null
          channel_id: string
          content: string | null
          created_at: string
          id: string
          reminder_sent_at: string | null
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_name?: string | null
          attachment_type?: string | null
          attachment_url?: string | null
          channel_id: string
          content?: string | null
          created_at?: string
          id?: string
          reminder_sent_at?: string | null
          sender_id: string
        }
        Update: {
          attachment_name?: string | null
          attachment_type?: string | null
          attachment_url?: string | null
          channel_id?: string
          content?: string | null
          created_at?: string
          id?: string
          reminder_sent_at?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "chat_channels"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_participants: {
        Row: {
          channel_id: string
          display_name: string | null
          id: string
          joined_at: string
          last_read_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          channel_id: string
          display_name?: string | null
          id?: string
          joined_at?: string
          last_read_at?: string
          user_id: string
        }
        Update: {
          channel_id?: string
          display_name?: string | null
          id?: string
          joined_at?: string
          last_read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_participants_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "chat_channels"
            referencedColumns: ["id"]
          },
        ]
      }
      email_campaign_contacts: {
        Row: {
          created_at: string
          email: string
          token: string
          unsubscribed: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          token?: string
          unsubscribed?: boolean
        }
        Update: {
          created_at?: string
          email?: string
          token?: string
          unsubscribed?: boolean
        }
        Relationships: []
      }
      email_campaigns: {
        Row: {
          body: string
          completed_at: string | null
          created_at: string
          error_message: string | null
          filter_type: string
          filter_values: string[]
          id: string
          lease_token: string | null
          lease_until: string | null
          recipient_count: number
          recipients: NonNullable<Json>
          sent_by: string
          sent_count: number
          status: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          body: string
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          filter_type: string
          filter_values?: string[]
          id?: string
          lease_token?: string | null
          lease_until?: string | null
          recipient_count?: number
          recipients?: NonNullable<Json>
          sent_by: string
          sent_count?: number
          status?: string
          subject: string
        }
        Update: {
          body?: string
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          filter_type?: string
          filter_values?: string[]
          id?: string
          lease_token?: string | null
          lease_until?: string | null
          recipient_count?: number
          recipients?: NonNullable<Json>
          sent_by?: string
          sent_count?: number
          status?: string
          subject?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      event_registrations: {
        Row: {
          contact_name: string
          created_at: string
          email: string
          event_id: string
          id: string
          notes: string | null
          team_name: string
          team_number: string
        }
        ComputedFields: never
        Insert: {
          contact_name: string
          created_at?: string
          email: string
          event_id: string
          id?: string
          notes?: string | null
          team_name: string
          team_number: string
        }
        Update: {
          contact_name?: string
          created_at?: string
          email?: string
          event_id?: string
          id?: string
          notes?: string | null
          team_name?: string
          team_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          admin_feedback: string | null
          capacity: number | null
          created_at: string
          description: string | null
          end_date: string | null
          event_date: string
          event_time: string | null
          event_type: string
          host_team_id: string | null
          host_team_name: string | null
          host_team_number: string | null
          id: string
          location: string | null
          registration_link: string | null
          registration_open: boolean
          status: string
          timezone: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_feedback?: string | null
          capacity?: number | null
          created_at?: string
          description?: string | null
          end_date?: string | null
          event_date: string
          event_time?: string | null
          event_type?: string
          host_team_id?: string | null
          host_team_name?: string | null
          host_team_number?: string | null
          id?: string
          location?: string | null
          registration_link?: string | null
          registration_open?: boolean
          status?: string
          timezone?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          admin_feedback?: string | null
          capacity?: number | null
          created_at?: string
          description?: string | null
          end_date?: string | null
          event_date?: string
          event_time?: string | null
          event_type?: string
          host_team_id?: string | null
          host_team_name?: string | null
          host_team_number?: string | null
          id?: string
          location?: string | null
          registration_link?: string | null
          registration_open?: boolean
          status?: string
          timezone?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_host_team_id_fkey"
            columns: ["host_team_id"]
            isOneToOne: false
            referencedRelation: "kinect_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_host_team_id_fkey"
            columns: ["host_team_id"]
            isOneToOne: false
            referencedRelation: "public_network_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      kinect_applications: {
        Row: {
          available_to_mentor: boolean
          bio: string | null
          city: string | null
          contact_name: string | null
          country: string
          created_at: string
          discord: string | null
          email: string
          expertise: string[]
          ftc_region: string | null
          id: string
          interested_mentorship: boolean
          interested_workshops: boolean
          interests: string[]
          latitude: number | null
          longitude: number | null
          organization: string | null
          seeking_help: string[]
          show_contact_publicly: boolean
          status: string
          team_name: string
          team_number: string
          team_size: number | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          available_to_mentor?: boolean
          bio?: string | null
          city?: string | null
          contact_name?: string | null
          country: string
          created_at?: string
          discord?: string | null
          email: string
          expertise?: string[]
          ftc_region?: string | null
          id?: string
          interested_mentorship?: boolean
          interested_workshops?: boolean
          interests?: string[]
          latitude?: number | null
          longitude?: number | null
          organization?: string | null
          seeking_help?: string[]
          show_contact_publicly?: boolean
          status?: string
          team_name: string
          team_number: string
          team_size?: number | null
          website?: string | null
        }
        Update: {
          available_to_mentor?: boolean
          bio?: string | null
          city?: string | null
          contact_name?: string | null
          country?: string
          created_at?: string
          discord?: string | null
          email?: string
          expertise?: string[]
          ftc_region?: string | null
          id?: string
          interested_mentorship?: boolean
          interested_workshops?: boolean
          interests?: string[]
          latitude?: number | null
          longitude?: number | null
          organization?: string | null
          seeking_help?: string[]
          show_contact_publicly?: boolean
          status?: string
          team_name?: string
          team_number?: string
          team_size?: number | null
          website?: string | null
        }
        Relationships: []
      }
      mentorship_requests: {
        Row: {
          claimed_at: string | null
          created_at: string
          email: string
          fulfilled_at: string | null
          fulfilled_by_team_id: string | null
          fulfilled_by_team_name: string | null
          fulfilled_by_team_number: string | null
          hours_spent: number | null
          id: string
          message: string | null
          reminder_sent_at: string | null
          requested_team_id: string | null
          status: string
          team_name: string | null
          team_number: string | null
          topics: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string | null
          created_at?: string
          email: string
          fulfilled_at?: string | null
          fulfilled_by_team_id?: string | null
          fulfilled_by_team_name?: string | null
          fulfilled_by_team_number?: string | null
          hours_spent?: number | null
          id?: string
          message?: string | null
          reminder_sent_at?: string | null
          requested_team_id?: string | null
          status?: string
          team_name?: string | null
          team_number?: string | null
          topics?: string[]
          updated_at?: string
        }
        Update: {
          claimed_at?: string | null
          created_at?: string
          email?: string
          fulfilled_at?: string | null
          fulfilled_by_team_id?: string | null
          fulfilled_by_team_name?: string | null
          fulfilled_by_team_number?: string | null
          hours_spent?: number | null
          id?: string
          message?: string | null
          reminder_sent_at?: string | null
          requested_team_id?: string | null
          status?: string
          team_name?: string | null
          team_number?: string | null
          topics?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mentorship_requests_requested_team_id_fkey"
            columns: ["requested_team_id"]
            isOneToOne: false
            referencedRelation: "kinect_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mentorship_requests_requested_team_id_fkey"
            columns: ["requested_team_id"]
            isOneToOne: false
            referencedRelation: "public_network_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      site_stats: {
        Row: {
          countries_connected: number
          id: number
          students_impacted: number
          teams_connected: number
          updated_at: string
          workshops_hosted: number
        }
        ComputedFields: never
        Insert: {
          countries_connected?: number
          id?: number
          students_impacted?: number
          teams_connected?: number
          updated_at?: string
          workshops_hosted?: number
        }
        Update: {
          countries_connected?: number
          id?: number
          students_impacted?: number
          teams_connected?: number
          updated_at?: string
          workshops_hosted?: number
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      team_initiatives: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          documents: string[]
          goals: string | null
          id: string
          is_public: boolean
          name: string
          photos: string[]
          progress_updates: NonNullable<Json>
          start_date: string | null
          status: string
          team_id: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          documents?: string[]
          goals?: string | null
          id?: string
          is_public?: boolean
          name: string
          photos?: string[]
          progress_updates?: NonNullable<Json>
          start_date?: string | null
          status?: string
          team_id: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          documents?: string[]
          goals?: string | null
          id?: string
          is_public?: boolean
          name?: string
          photos?: string[]
          progress_updates?: NonNullable<Json>
          start_date?: string | null
          status?: string
          team_id?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "team_initiatives_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "kinect_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_initiatives_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "public_network_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          kind: string
          link: string | null
          mentorship_request_id: string | null
          read: boolean
          team_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          kind: string
          link?: string | null
          mentorship_request_id?: string | null
          read?: boolean
          team_id: string
          title: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          kind?: string
          link?: string | null
          mentorship_request_id?: string | null
          read?: boolean
          team_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_notifications_mentorship_request_id_fkey"
            columns: ["mentorship_request_id"]
            isOneToOne: false
            referencedRelation: "mentorship_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_notifications_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "kinect_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_notifications_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "public_network_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_outreach: {
        Row: {
          created_at: string
          description: string | null
          hours: number | null
          id: string
          is_public: boolean
          links: string[]
          location: string | null
          outreach_date: string
          outreach_type: string
          participants: number | null
          people_reached: number | null
          photos: string[]
          team_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          hours?: number | null
          id?: string
          is_public?: boolean
          links?: string[]
          location?: string | null
          outreach_date: string
          outreach_type: string
          participants?: number | null
          people_reached?: number | null
          photos?: string[]
          team_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          hours?: number | null
          id?: string
          is_public?: boolean
          links?: string[]
          location?: string | null
          outreach_date?: string
          outreach_type?: string
          participants?: number | null
          people_reached?: number | null
          photos?: string[]
          team_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_outreach_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "kinect_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_outreach_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "public_network_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      public_network_teams: {
        Row: {
          available_to_mentor: boolean | null
          bio: string | null
          city: string | null
          country: string | null
          created_at: string | null
          expertise: string[] | null
          ftc_region: string | null
          id: string | null
          interested_mentorship: boolean | null
          interested_workshops: boolean | null
          interests: string[] | null
          latitude: number | null
          longitude: number | null
          organization: string | null
          seeking_help: string[] | null
          status: string | null
          team_name: string | null
          team_number: string | null
          team_size: number | null
        }
        ComputedFields: never
        Insert: {
          available_to_mentor?: boolean | null
          bio?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          expertise?: string[] | null
          ftc_region?: string | null
          id?: string | null
          interested_mentorship?: boolean | null
          interested_workshops?: boolean | null
          interests?: string[] | null
          latitude?: number | null
          longitude?: number | null
          organization?: string | null
          seeking_help?: string[] | null
          status?: string | null
          team_name?: string | null
          team_number?: string | null
          team_size?: number | null
        }
        Update: {
          available_to_mentor?: boolean | null
          bio?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          expertise?: string[] | null
          ftc_region?: string | null
          id?: string | null
          interested_mentorship?: boolean | null
          interested_workshops?: boolean | null
          interests?: string[] | null
          latitude?: number | null
          longitude?: number | null
          organization?: string | null
          seeking_help?: string[] | null
          status?: string | null
          team_name?: string | null
          team_number?: string | null
          team_size?: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      chat_reply_reminders_due: {
        Args: { p_limit?: number }
        Returns: {
          channel_id: string
          message_id: string
          recipient_email: string
          recipient_team_name: string
          recipient_team_number: string
          sender_team_name: string
          sender_team_number: string
          sent_at: string
        }[]
      }
      claim_chat_reply_reminders: {
        Args: { p_limit?: number }
        Returns: {
          channel_id: string
          message_id: string
          recipient_email: string
          recipient_team_name: string
          recipient_team_number: string
          sender_team_name: string
          sender_team_number: string
          sent_at: string
        }[]
      }
      claim_email_campaign: {
        Args: { p_id: string; p_token: string }
        Returns: {
          body: string
          completed_at: string | null
          created_at: string
          error_message: string | null
          filter_type: string
          filter_values: string[]
          id: string
          lease_token: string | null
          lease_until: string | null
          recipient_count: number
          recipients: NonNullable<Json>
          sent_by: string
          sent_count: number
          status: string
          subject: string
        }[]
        SetofOptions: {
          from: "*"
          to: "email_campaigns"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      ensure_my_chat_channels: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_team_profile_by_email: {
        Args: { p_email: string }
        Returns: {
          available_to_mentor: boolean
          bio: string | null
          city: string | null
          contact_name: string | null
          country: string
          created_at: string
          discord: string | null
          email: string
          expertise: string[]
          ftc_region: string | null
          id: string
          interested_mentorship: boolean
          interested_workshops: boolean
          interests: string[]
          latitude: number | null
          longitude: number | null
          organization: string | null
          seeking_help: string[]
          show_contact_publicly: boolean
          status: string
          team_name: string
          team_number: string
          team_size: number | null
          website: string | null
        }
        SetofOptions: {
          from: "*"
          to: "kinect_applications"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_chat_participant: { Args: { _channel: string }; Returns: boolean }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      open_mentorship_offer_chat: {
        Args: { p_notification_id: string }
        Returns: string
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      send_mentorship_stale_reminders: {
        Args: Record<PropertyKey, never>
        Returns: number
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
