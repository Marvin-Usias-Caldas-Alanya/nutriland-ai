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
      ai_assistant_tools: {
        Row: {
          assistant_id: string
          tool_name: string
        }
        Insert: {
          assistant_id: string
          tool_name: string
        }
        Update: {
          assistant_id?: string
          tool_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_assistant_tools_assistant_id_fkey"
            columns: ["assistant_id"]
            isOneToOne: false
            referencedRelation: "ai_assistants"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_assistants: {
        Row: {
          code: string
          created_at: string
          display_name: string
          id: string
          purpose: string
        }
        Insert: {
          code: string
          created_at?: string
          display_name: string
          id?: string
          purpose: string
        }
        Update: {
          code?: string
          created_at?: string
          display_name?: string
          id?: string
          purpose?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity_id: string | null
          entity_name: string
          id: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_name: string
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_name?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      brands: {
        Row: {
          created_at: string
          id: string
          name: string
          publication_status: string
          slug: string
          source_consulted_at: string | null
          source_url: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          publication_status?: string
          slug: string
          source_consulted_at?: string | null
          source_url?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          publication_status?: string
          slug?: string
          source_consulted_at?: string | null
          source_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      campaigns: {
        Row: {
          created_at: string
          created_by: string | null
          ends_on: string | null
          id: string
          name: string
          objective: string | null
          starts_on: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          ends_on?: string | null
          id?: string
          name: string
          objective?: string | null
          starts_on?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          ends_on?: string | null
          id?: string
          name?: string
          objective?: string | null
          starts_on?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cart_items: {
        Row: {
          cart_id: string
          created_at: string
          id: string
          quantity: number
          updated_at: string
          variant_id: string
        }
        Insert: {
          cart_id: string
          created_at?: string
          id?: string
          quantity: number
          updated_at?: string
          variant_id: string
        }
        Update: {
          cart_id?: string
          created_at?: string
          id?: string
          quantity?: number
          updated_at?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_cart_id_fkey"
            columns: ["cart_id"]
            isOneToOne: false
            referencedRelation: "carts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cart_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      carts: {
        Row: {
          created_at: string
          customer_id: string
          id: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          customer_id: string
          id?: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "carts_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      catalog_import_issues: {
        Row: {
          created_at: string
          external_id: string | null
          id: string
          message: string
          run_id: string
          severity: string
        }
        Insert: {
          created_at?: string
          external_id?: string | null
          id?: string
          message: string
          run_id: string
          severity: string
        }
        Update: {
          created_at?: string
          external_id?: string | null
          id?: string
          message?: string
          run_id?: string
          severity?: string
        }
        Relationships: [
          {
            foreignKeyName: "catalog_import_issues_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "catalog_import_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      catalog_import_runs: {
        Row: {
          finished_at: string | null
          id: string
          mode: string
          source_kind: string
          started_at: string
          started_by: string | null
          status: string
        }
        Insert: {
          finished_at?: string | null
          id?: string
          mode: string
          source_kind: string
          started_at?: string
          started_by?: string | null
          status?: string
        }
        Update: {
          finished_at?: string | null
          id?: string
          mode?: string
          source_kind?: string
          started_at?: string
          started_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "catalog_import_runs_started_by_fkey"
            columns: ["started_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          id: string
          name: string
          publication_status: string
          slug: string
          source_consulted_at: string | null
          source_url: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          publication_status?: string
          slug: string
          source_consulted_at?: string | null
          source_url?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          publication_status?: string
          slug?: string
          source_consulted_at?: string | null
          source_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      company_settings: {
        Row: {
          address_line: string | null
          city: string | null
          contact_email: string | null
          contact_phone: string | null
          country_code: string
          created_at: string
          currency_code: string
          id: string
          legal_name: string
          presentation_time_zone: string
          singleton: boolean
          slogan: string | null
          source_consulted_at: string | null
          source_url: string | null
          trade_name: string
          updated_at: string
        }
        Insert: {
          address_line?: string | null
          city?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          country_code?: string
          created_at?: string
          currency_code?: string
          id?: string
          legal_name: string
          presentation_time_zone?: string
          singleton?: boolean
          slogan?: string | null
          source_consulted_at?: string | null
          source_url?: string | null
          trade_name: string
          updated_at?: string
        }
        Update: {
          address_line?: string | null
          city?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          country_code?: string
          created_at?: string
          currency_code?: string
          id?: string
          legal_name?: string
          presentation_time_zone?: string
          singleton?: boolean
          slogan?: string | null
          source_consulted_at?: string | null
          source_url?: string | null
          trade_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      content_approvals: {
        Row: {
          decided_at: string
          decision: string
          id: string
          notes: string | null
          reviewer_id: string
          version_id: string
        }
        Insert: {
          decided_at?: string
          decision: string
          id?: string
          notes?: string | null
          reviewer_id: string
          version_id: string
        }
        Update: {
          decided_at?: string
          decision?: string
          id?: string
          notes?: string | null
          reviewer_id?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_approvals_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_approvals_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "content_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      content_items: {
        Row: {
          campaign_id: string | null
          channel_id: string | null
          created_at: string
          created_by: string | null
          id: string
          scheduled_for: string | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          campaign_id?: string | null
          channel_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          scheduled_for?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          campaign_id?: string | null
          channel_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          scheduled_for?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_items_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_items_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "social_channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_items_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      content_versions: {
        Row: {
          body: string
          content_item_id: string
          created_at: string
          created_by: string | null
          id: string
          origin: string
          version_number: number
        }
        Insert: {
          body: string
          content_item_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          origin: string
          version_number: number
        }
        Update: {
          body?: string
          content_item_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          origin?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "content_versions_content_item_id_fkey"
            columns: ["content_item_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_versions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_assignments: {
        Row: {
          accepted_at: string | null
          assigned_at: string
          assignee_id: string
          conversation_id: string
          first_human_response_at: string | null
          handoff_request_id: string | null
          id: string
          released_at: string | null
          resolved_at: string | null
        }
        Insert: {
          accepted_at?: string | null
          assigned_at?: string
          assignee_id: string
          conversation_id: string
          first_human_response_at?: string | null
          handoff_request_id?: string | null
          id?: string
          released_at?: string | null
          resolved_at?: string | null
        }
        Update: {
          accepted_at?: string | null
          assigned_at?: string
          assignee_id?: string
          conversation_id?: string
          first_human_response_at?: string | null
          handoff_request_id?: string | null
          id?: string
          released_at?: string | null
          resolved_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversation_assignments_assignee_id_fkey"
            columns: ["assignee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_assignments_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_assignments_handoff_request_id_fkey"
            columns: ["handoff_request_id"]
            isOneToOne: false
            referencedRelation: "handoff_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_participants: {
        Row: {
          conversation_id: string
          joined_at: string
          participant_role: string
          profile_id: string
        }
        Insert: {
          conversation_id: string
          joined_at?: string
          participant_role: string
          profile_id: string
        }
        Update: {
          conversation_id?: string
          joined_at?: string
          participant_role?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_participants_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_participants_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_summaries: {
        Row: {
          conversation_id: string
          created_at: string
          created_by_kind: string
          id: string
          summary: string
        }
        Insert: {
          conversation_id: string
          created_at?: string
          created_by_kind: string
          id?: string
          summary: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          created_by_kind?: string
          id?: string
          summary?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_summaries_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          assistant_id: string | null
          created_at: string
          customer_id: string
          id: string
          status: string
          updated_at: string
        }
        Insert: {
          assistant_id?: string | null
          created_at?: string
          customer_id: string
          id?: string
          status?: string
          updated_at?: string
        }
        Update: {
          assistant_id?: string | null
          created_at?: string
          customer_id?: string
          id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_assistant_id_fkey"
            columns: ["assistant_id"]
            isOneToOne: false
            referencedRelation: "ai_assistants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      copilot_suggestions: {
        Row: {
          assignment_id: string | null
          conversation_id: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision: string
          id: string
          suggestion: string
        }
        Insert: {
          assignment_id?: string | null
          conversation_id: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision?: string
          id?: string
          suggestion: string
        }
        Update: {
          assignment_id?: string | null
          conversation_id?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision?: string
          id?: string
          suggestion?: string
        }
        Relationships: [
          {
            foreignKeyName: "copilot_suggestions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "conversation_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "copilot_suggestions_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "copilot_suggestions_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_inquiries: {
        Row: {
          body: string
          created_at: string
          customer_id: string
          id: string
          subject: string
        }
        Insert: {
          body: string
          created_at?: string
          customer_id: string
          id?: string
          subject: string
        }
        Update: {
          body?: string
          created_at?: string
          customer_id?: string
          id?: string
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_inquiries_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_preferences: {
        Row: {
          created_at: string
          customer_id: string
          id: string
          preference_key: string
          preference_value: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          customer_id: string
          id?: string
          preference_key: string
          preference_value: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          id?: string
          preference_key?: string
          preference_value?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_preferences_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          created_at: string
          id: string
          profile_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          profile_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          profile_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customers_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      faqs: {
        Row: {
          answer: string
          created_at: string
          id: string
          publication_status: string
          question: string
          source_id: string | null
          updated_at: string
        }
        Insert: {
          answer: string
          created_at?: string
          id?: string
          publication_status?: string
          question: string
          source_id?: string | null
          updated_at?: string
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          publication_status?: string
          question?: string
          source_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "faqs_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "knowledge_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      handoff_requests: {
        Row: {
          category: string
          conversation_id: string
          detected_intent: string | null
          id: string
          priority: string
          reason: string
          requested_at: string
        }
        Insert: {
          category: string
          conversation_id: string
          detected_intent?: string | null
          id?: string
          priority?: string
          reason: string
          requested_at?: string
        }
        Update: {
          category?: string
          conversation_id?: string
          detected_intent?: string | null
          id?: string
          priority?: string
          reason?: string
          requested_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "handoff_requests_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_balances: {
        Row: {
          id: string
          lot_id: string | null
          quantity_on_hand: number
          reorder_level: number | null
          updated_at: string
          variant_id: string
        }
        Insert: {
          id?: string
          lot_id?: string | null
          quantity_on_hand?: number
          reorder_level?: number | null
          updated_at?: string
          variant_id: string
        }
        Update: {
          id?: string
          lot_id?: string | null
          quantity_on_hand?: number
          reorder_level?: number | null
          updated_at?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_balances_lot_id_fkey"
            columns: ["lot_id"]
            isOneToOne: false
            referencedRelation: "inventory_lots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_balances_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_lots: {
        Row: {
          created_at: string
          expires_on: string | null
          id: string
          lot_code: string
          variant_id: string
        }
        Insert: {
          created_at?: string
          expires_on?: string | null
          id?: string
          lot_code: string
          variant_id: string
        }
        Update: {
          created_at?: string
          expires_on?: string | null
          id?: string
          lot_code?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_lots_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_movements: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          lot_id: string | null
          movement_type: string
          quantity: number
          reason: string
          variant_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          lot_id?: string | null
          movement_type: string
          quantity: number
          reason: string
          variant_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          lot_id?: string | null
          movement_type?: string
          quantity?: number
          reason?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_movements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_lot_id_fkey"
            columns: ["lot_id"]
            isOneToOne: false
            referencedRelation: "inventory_lots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_chunks: {
        Row: {
          chunk_index: number
          content: string
          created_at: string
          document_id: string
          embedding: string | null
          id: string
        }
        Insert: {
          chunk_index: number
          content: string
          created_at?: string
          document_id: string
          embedding?: string | null
          id?: string
        }
        Update: {
          chunk_index?: number
          content?: string
          created_at?: string
          document_id?: string
          embedding?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "knowledge_chunks_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "knowledge_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_documents: {
        Row: {
          body: string
          created_at: string
          document_kind: string
          id: string
          publication_status: string
          source_id: string | null
          title: string
          updated_at: string
          version_number: number
        }
        Insert: {
          body: string
          created_at?: string
          document_kind: string
          id?: string
          publication_status?: string
          source_id?: string | null
          title: string
          updated_at?: string
          version_number?: number
        }
        Update: {
          body?: string
          created_at?: string
          document_kind?: string
          id?: string
          publication_status?: string
          source_id?: string | null
          title?: string
          updated_at?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "knowledge_documents_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "knowledge_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_sources: {
        Row: {
          created_at: string
          id: string
          source_consulted_at: string | null
          source_url: string | null
          title: string
          validation_status: string
        }
        Insert: {
          created_at?: string
          id?: string
          source_consulted_at?: string | null
          source_url?: string | null
          title: string
          validation_status?: string
        }
        Update: {
          created_at?: string
          id?: string
          source_consulted_at?: string | null
          source_url?: string | null
          title?: string
          validation_status?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          contact_email: string | null
          contact_name: string | null
          created_at: string
          customer_id: string | null
          id: string
          notes: string | null
          source: string
          status: string
          updated_at: string
        }
        Insert: {
          contact_email?: string | null
          contact_name?: string | null
          created_at?: string
          customer_id?: string | null
          id?: string
          notes?: string | null
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          contact_email?: string | null
          contact_name?: string | null
          created_at?: string
          customer_id?: string | null
          id?: string
          notes?: string | null
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "leads_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      measurement_events: {
        Row: {
          actor_id: string | null
          content_item_id: string | null
          conversation_id: string | null
          created_at: string
          data_origin: string
          event_type: string
          handoff_request_id: string | null
          id: string
          occurred_at: string
          order_id: string | null
          sale_id: string | null
        }
        Insert: {
          actor_id?: string | null
          content_item_id?: string | null
          conversation_id?: string | null
          created_at?: string
          data_origin: string
          event_type: string
          handoff_request_id?: string | null
          id?: string
          occurred_at?: string
          order_id?: string | null
          sale_id?: string | null
        }
        Update: {
          actor_id?: string | null
          content_item_id?: string | null
          conversation_id?: string | null
          created_at?: string
          data_origin?: string
          event_type?: string
          handoff_request_id?: string | null
          id?: string
          occurred_at?: string
          order_id?: string | null
          sale_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "measurement_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "measurement_events_content_item_id_fkey"
            columns: ["content_item_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "measurement_events_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "measurement_events_handoff_request_id_fkey"
            columns: ["handoff_request_id"]
            isOneToOne: false
            referencedRelation: "handoff_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "measurement_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "measurement_events_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          author_id: string | null
          author_kind: string
          body: string
          conversation_id: string
          created_at: string
          id: string
          visibility: string
        }
        Insert: {
          author_id?: string | null
          author_kind: string
          body: string
          conversation_id: string
          created_at?: string
          id?: string
          visibility?: string
        }
        Update: {
          author_id?: string | null
          author_kind?: string
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          read_at: string | null
          recipient_id: string
          title: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          read_at?: string | null
          recipient_id: string
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          read_at?: string | null
          recipient_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      nutritional_facts: {
        Row: {
          carbohydrate_g: number | null
          created_at: string
          energy_kcal: number | null
          fat_g: number | null
          id: string
          notes: string | null
          product_id: string
          protein_g: number | null
          serving_size: string | null
          source_consulted_at: string | null
          source_url: string | null
          updated_at: string
        }
        Insert: {
          carbohydrate_g?: number | null
          created_at?: string
          energy_kcal?: number | null
          fat_g?: number | null
          id?: string
          notes?: string | null
          product_id: string
          protein_g?: number | null
          serving_size?: string | null
          source_consulted_at?: string | null
          source_url?: string | null
          updated_at?: string
        }
        Update: {
          carbohydrate_g?: number | null
          created_at?: string
          energy_kcal?: number | null
          fat_g?: number | null
          id?: string
          notes?: string | null
          product_id?: string
          protein_g?: number | null
          serving_size?: string | null
          source_consulted_at?: string | null
          source_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "nutritional_facts_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      opportunities: {
        Row: {
          created_at: string
          customer_id: string | null
          id: string
          lead_id: string | null
          owner_id: string | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          customer_id?: string | null
          id?: string
          lead_id?: string | null
          owner_id?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_id?: string | null
          id?: string
          lead_id?: string | null
          owner_id?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "opportunities_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "opportunities_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "opportunities_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_events: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          note: string | null
          order_id: string
          status: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          order_id: string
          status: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          order_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string
          discount_pen: number
          id: string
          order_id: string
          quantity: number
          unit_price_pen: number
          variant_id: string
        }
        Insert: {
          created_at?: string
          discount_pen?: number
          id?: string
          order_id: string
          quantity: number
          unit_price_pen: number
          variant_id: string
        }
        Update: {
          created_at?: string
          discount_pen?: number
          id?: string
          order_id?: string
          quantity?: number
          unit_price_pen?: number
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string
          currency_code: string
          customer_id: string
          id: string
          notes: string | null
          placed_at: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          currency_code?: string
          customer_id: string
          id?: string
          notes?: string | null
          placed_at?: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency_code?: string
          customer_id?: string
          id?: string
          notes?: string | null
          placed_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_records: {
        Row: {
          amount_pen: number
          created_at: string
          currency_code: string
          id: string
          method: string
          order_id: string | null
          reference_note: string | null
          sale_id: string | null
          status: string
          updated_at: string
        }
        Insert: {
          amount_pen: number
          created_at?: string
          currency_code?: string
          id?: string
          method: string
          order_id?: string | null
          reference_note?: string | null
          sale_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount_pen?: number
          created_at?: string
          currency_code?: string
          id?: string
          method?: string
          order_id?: string | null
          reference_note?: string | null
          sale_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_records_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_records_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
        ]
      }
      permissions: {
        Row: {
          code: string
          created_at: string
          description: string
          id: string
        }
        Insert: {
          code: string
          created_at?: string
          description: string
          id?: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string
          id?: string
        }
        Relationships: []
      }
      product_images: {
        Row: {
          alt_text: string | null
          created_at: string
          id: string
          product_id: string
          public_url: string
          sort_order: number
          source_url: string | null
        }
        Insert: {
          alt_text?: string | null
          created_at?: string
          id?: string
          product_id: string
          public_url: string
          sort_order?: number
          source_url?: string | null
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          id?: string
          product_id?: string
          public_url?: string
          sort_order?: number
          source_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          availability_status: string
          created_at: string
          currency_code: string
          external_id: string | null
          flavor: string | null
          id: string
          manual_lock: boolean
          net_weight_grams: number | null
          presentation: string | null
          product_id: string
          promotional_price_pen: number | null
          regular_price_pen: number | null
          serving_count: number | null
          sku: string | null
          source_consulted_at: string | null
          source_url: string | null
          updated_at: string
        }
        Insert: {
          availability_status?: string
          created_at?: string
          currency_code?: string
          external_id?: string | null
          flavor?: string | null
          id?: string
          manual_lock?: boolean
          net_weight_grams?: number | null
          presentation?: string | null
          product_id: string
          promotional_price_pen?: number | null
          regular_price_pen?: number | null
          serving_count?: number | null
          sku?: string | null
          source_consulted_at?: string | null
          source_url?: string | null
          updated_at?: string
        }
        Update: {
          availability_status?: string
          created_at?: string
          currency_code?: string
          external_id?: string | null
          flavor?: string | null
          id?: string
          manual_lock?: boolean
          net_weight_grams?: number | null
          presentation?: string | null
          product_id?: string
          promotional_price_pen?: number | null
          regular_price_pen?: number | null
          serving_count?: number | null
          sku?: string | null
          source_consulted_at?: string | null
          source_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand_id: string | null
          category_id: string | null
          created_at: string
          description: string | null
          external_id: string | null
          id: string
          last_synced_at: string | null
          manual_lock: boolean
          name: string
          publication_status: string
          slug: string
          source_consulted_at: string | null
          source_url: string | null
          updated_at: string
        }
        Insert: {
          brand_id?: string | null
          category_id?: string | null
          created_at?: string
          description?: string | null
          external_id?: string | null
          id?: string
          last_synced_at?: string | null
          manual_lock?: boolean
          name: string
          publication_status?: string
          slug: string
          source_consulted_at?: string | null
          source_url?: string | null
          updated_at?: string
        }
        Update: {
          brand_id?: string | null
          category_id?: string | null
          created_at?: string
          description?: string | null
          external_id?: string | null
          id?: string
          last_synced_at?: string | null
          manual_lock?: boolean
          name?: string
          publication_status?: string
          slug?: string
          source_consulted_at?: string | null
          source_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          full_name?: string
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      promotion_targets: {
        Row: {
          product_id: string
          promotion_id: string
        }
        Insert: {
          product_id: string
          promotion_id: string
        }
        Update: {
          product_id?: string
          promotion_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "promotion_targets_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotion_targets_promotion_id_fkey"
            columns: ["promotion_id"]
            isOneToOne: false
            referencedRelation: "promotions"
            referencedColumns: ["id"]
          },
        ]
      }
      promotions: {
        Row: {
          code: string | null
          created_at: string
          description: string | null
          ends_at: string | null
          id: string
          name: string
          percentage_off: number | null
          publication_status: string
          source_consulted_at: string | null
          source_url: string | null
          starts_at: string | null
          updated_at: string
        }
        Insert: {
          code?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          name: string
          percentage_off?: number | null
          publication_status?: string
          source_consulted_at?: string | null
          source_url?: string | null
          starts_at?: string | null
          updated_at?: string
        }
        Update: {
          code?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          name?: string
          percentage_off?: number | null
          publication_status?: string
          source_consulted_at?: string | null
          source_url?: string | null
          starts_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      publication_records: {
        Row: {
          channel_id: string
          content_item_id: string
          external_reference: string | null
          id: string
          recorded_at: string
          recorded_by: string | null
        }
        Insert: {
          channel_id: string
          content_item_id: string
          external_reference?: string | null
          id?: string
          recorded_at?: string
          recorded_by?: string | null
        }
        Update: {
          channel_id?: string
          content_item_id?: string
          external_reference?: string | null
          id?: string
          recorded_at?: string
          recorded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "publication_records_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "social_channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "publication_records_content_item_id_fkey"
            columns: ["content_item_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "publication_records_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          created_at: string
          permission_id: string
          role_id: string
        }
        Insert: {
          created_at?: string
          permission_id: string
          role_id: string
        }
        Update: {
          created_at?: string
          permission_id?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          code: string
          created_at: string
          id: string
          name: string
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      sale_items: {
        Row: {
          discount_pen: number
          id: string
          quantity: number
          sale_id: string
          unit_price_pen: number
          variant_id: string
        }
        Insert: {
          discount_pen?: number
          id?: string
          quantity: number
          sale_id: string
          unit_price_pen: number
          variant_id: string
        }
        Update: {
          discount_pen?: number
          id?: string
          quantity?: number
          sale_id?: string
          unit_price_pen?: number
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sale_items_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      sales: {
        Row: {
          created_at: string
          currency_code: string
          customer_id: string | null
          id: string
          order_id: string | null
          recorded_at: string
          recorded_by: string | null
          total_pen: number
        }
        Insert: {
          created_at?: string
          currency_code?: string
          customer_id?: string | null
          id?: string
          order_id?: string | null
          recorded_at?: string
          recorded_by?: string | null
          total_pen: number
        }
        Update: {
          created_at?: string
          currency_code?: string
          customer_id?: string | null
          id?: string
          order_id?: string | null
          recorded_at?: string
          recorded_by?: string | null
          total_pen?: number
        }
        Relationships: [
          {
            foreignKeyName: "sales_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      social_channels: {
        Row: {
          code: string
          created_at: string
          display_name: string
          external_publish_enabled: boolean
          id: string
        }
        Insert: {
          code: string
          created_at?: string
          display_name: string
          external_publish_enabled?: boolean
          id?: string
        }
        Update: {
          code?: string
          created_at?: string
          display_name?: string
          external_publish_enabled?: boolean
          id?: string
        }
        Relationships: []
      }
      tool_executions: {
        Row: {
          assistant_id: string | null
          conversation_id: string
          created_at: string
          error_code: string | null
          id: string
          status: string
          tool_name: string
        }
        Insert: {
          assistant_id?: string | null
          conversation_id: string
          created_at?: string
          error_code?: string | null
          id?: string
          status: string
          tool_name: string
        }
        Update: {
          assistant_id?: string | null
          conversation_id?: string
          created_at?: string
          error_code?: string | null
          id?: string
          status?: string
          tool_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "tool_executions_assistant_id_fkey"
            columns: ["assistant_id"]
            isOneToOne: false
            referencedRelation: "ai_assistants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tool_executions_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          granted_at: string
          id: string
          revoked_at: string | null
          role_id: string
          user_id: string
        }
        Insert: {
          granted_at?: string
          id?: string
          revoked_at?: string | null
          role_id: string
          user_id: string
        }
        Update: {
          granted_at?: string
          id?: string
          revoked_at?: string | null
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_user_id_fkey"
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
