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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      admin_audit_log: {
        Row: {
          action: string
          admin_handle: string | null
          admin_user_id: string
          created_at: string | null
          id: string
          new_value: Json | null
          previous_value: Json | null
          record_id: string | null
          table_name: string
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_handle?: string | null
          admin_user_id: string
          created_at?: string | null
          id?: string
          new_value?: Json | null
          previous_value?: Json | null
          record_id?: string | null
          table_name: string
        }
        Update: {
          action?: string
          admin_handle?: string | null
          admin_user_id?: string
          created_at?: string | null
          id?: string
          new_value?: Json | null
          previous_value?: Json | null
          record_id?: string | null
          table_name?: string
        }
        Relationships: []
      }
      block_clock_config: {
        Row: {
          created_at: string
          id: number
          is_unlocked: boolean
          signup_window_minutes: number
          start_block: number
          start_timestamp: string
          target_blocks: number
          unlocked_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          is_unlocked?: boolean
          signup_window_minutes?: number
          start_block?: number
          start_timestamp?: string
          target_blocks?: number
          unlocked_at?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: number
          is_unlocked?: boolean
          signup_window_minutes?: number
          start_block?: number
          start_timestamp?: string
          target_blocks?: number
          unlocked_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      block_clock_reminders: {
        Row: {
          created_at: string
          email: string
          id: string
          notified: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          notified?: boolean
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          notified?: boolean
        }
        Relationships: []
      }
      block_clock_status: {
        Row: {
          blocks_remaining: number
          created_at: string
          current_block: number
          id: number
          progress_percent: number
          seconds_remaining: number
          signup_minutes_remaining: number
          signup_open: boolean
          signup_window_minutes: number
          state: string
          target_block: number
          time_remaining_human: string
          unlocked_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          blocks_remaining?: number
          created_at?: string
          current_block?: number
          id?: number
          progress_percent?: number
          seconds_remaining?: number
          signup_minutes_remaining?: number
          signup_open?: boolean
          signup_window_minutes?: number
          state?: string
          target_block?: number
          time_remaining_human?: string
          unlocked_at?: string | null
          updated_at?: string
        }
        Update: {
          blocks_remaining?: number
          created_at?: string
          current_block?: number
          id?: number
          progress_percent?: number
          seconds_remaining?: number
          signup_minutes_remaining?: number
          signup_open?: boolean
          signup_window_minutes?: number
          state?: string
          target_block?: number
          time_remaining_human?: string
          unlocked_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      careers_applications: {
        Row: {
          created_at: string
          cv_path: string | null
          cv_url: string | null
          id: string
          job_id: string
          job_title: string
          telegram: string | null
          twitter: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cv_path?: string | null
          cv_url?: string | null
          id?: string
          job_id: string
          job_title: string
          telegram?: string | null
          twitter?: string | null
        }
        Update: {
          created_at?: string
          cv_path?: string | null
          cv_url?: string | null
          id?: string
          job_id?: string
          job_title?: string
          telegram?: string | null
          twitter?: string | null
        }
        Relationships: []
      }
      chat_conversations: {
        Row: {
          created_at: string | null
          id: string
          updated_at: string | null
          user_type: string | null
          wallet_address: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          updated_at?: string | null
          user_type?: string | null
          wallet_address: string
        }
        Update: {
          created_at?: string | null
          id?: string
          updated_at?: string | null
          user_type?: string | null
          wallet_address?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string | null
          id: string
          metadata: Json | null
          role: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string | null
          id?: string
          metadata?: Json | null
          role: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string | null
          id?: string
          metadata?: Json | null
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chat_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      club_member_showcase: {
        Row: {
          created_at: string | null
          cv_score: number | null
          id: string
          job_title: string | null
          membership_type: string
          profile_image_url: string | null
          top_activities: Json | null
          twitter_handle: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          cv_score?: number | null
          id?: string
          job_title?: string | null
          membership_type?: string
          profile_image_url?: string | null
          top_activities?: Json | null
          twitter_handle: string
        }
        Update: {
          created_at?: string | null
          cv_score?: number | null
          id?: string
          job_title?: string | null
          membership_type?: string
          profile_image_url?: string | null
          top_activities?: Json | null
          twitter_handle?: string
        }
        Relationships: []
      }
      club_verifications: {
        Row: {
          bluechip_verified: boolean | null
          created_at: string | null
          cv_score: number | null
          display_name: string | null
          id: string
          updated_at: string | null
          user_id: string | null
          verified: boolean | null
          wallet_address: string
        }
        ComputedFields: never
        Insert: {
          bluechip_verified?: boolean | null
          created_at?: string | null
          cv_score?: number | null
          display_name?: string | null
          id?: string
          updated_at?: string | null
          user_id?: string | null
          verified?: boolean | null
          wallet_address: string
        }
        Update: {
          bluechip_verified?: boolean | null
          created_at?: string | null
          cv_score?: number | null
          display_name?: string | null
          id?: string
          updated_at?: string | null
          user_id?: string | null
          verified?: boolean | null
          wallet_address?: string
        }
        Relationships: []
      }
      community_submissions: {
        Row: {
          compensation: string | null
          created_at: string | null
          description: string
          duplicate_of: string | null
          id: string
          link: string
          og_image: string | null
          points_awarded: number | null
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          role_tags: string[] | null
          status: string | null
          submission_type: string
          submitter_wallet: string
          submitter_x_user_id: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          compensation?: string | null
          created_at?: string | null
          description: string
          duplicate_of?: string | null
          id?: string
          link: string
          og_image?: string | null
          points_awarded?: number | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          role_tags?: string[] | null
          status?: string | null
          submission_type: string
          submitter_wallet: string
          submitter_x_user_id?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          compensation?: string | null
          created_at?: string | null
          description?: string
          duplicate_of?: string | null
          id?: string
          link?: string
          og_image?: string | null
          points_awarded?: number | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          role_tags?: string[] | null
          status?: string | null
          submission_type?: string
          submitter_wallet?: string
          submitter_x_user_id?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      cv_analyses: {
        Row: {
          bluechip_details: Json | null
          bluechip_score: number | null
          bluechip_verified: boolean | null
          content_score: number
          created_at: string
          experience_score: number
          feedback: string
          file_name: string
          file_path: string
          formatting_score: number
          id: string
          keywords_score: number
          overall_score: number
          scoring_details: Json | null
          structure_score: number
          user_id: string
          wallet_address: string | null
        }
        ComputedFields: never
        Insert: {
          bluechip_details?: Json | null
          bluechip_score?: number | null
          bluechip_verified?: boolean | null
          content_score: number
          created_at?: string
          experience_score: number
          feedback: string
          file_name: string
          file_path: string
          formatting_score: number
          id?: string
          keywords_score: number
          overall_score: number
          scoring_details?: Json | null
          structure_score: number
          user_id: string
          wallet_address?: string | null
        }
        Update: {
          bluechip_details?: Json | null
          bluechip_score?: number | null
          bluechip_verified?: boolean | null
          content_score?: number
          created_at?: string
          experience_score?: number
          feedback?: string
          file_name?: string
          file_path?: string
          formatting_score?: number
          id?: string
          keywords_score?: number
          overall_score?: number
          scoring_details?: Json | null
          structure_score?: number
          user_id?: string
          wallet_address?: string | null
        }
        Relationships: []
      }
      cv_portfolio_images: {
        Row: {
          analysis_id: string
          created_at: string
          display_order: number
          id: string
          image_path: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          analysis_id: string
          created_at?: string
          display_order?: number
          id?: string
          image_path: string
          user_id: string
        }
        Update: {
          analysis_id?: string
          created_at?: string
          display_order?: number
          id?: string
          image_path?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cv_portfolio_images_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "cv_analyses"
            referencedColumns: ["id"]
          },
        ]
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
      guest_list_checks: {
        Row: {
          checked_at: string
          followed_by: string | null
          id: string
          result_found: boolean
          twitter_handle: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string
          followed_by?: string | null
          id?: string
          result_found?: boolean
          twitter_handle: string
        }
        Update: {
          checked_at?: string
          followed_by?: string | null
          id?: string
          result_found?: boolean
          twitter_handle?: string
        }
        Relationships: []
      }
      job_drafts: {
        Row: {
          company_name: string | null
          compensation: string | null
          created_at: string | null
          deadline: string | null
          description: string | null
          id: string
          link: string | null
          og_image: string | null
          requirements: string | null
          role_tags: string[] | null
          status: string | null
          title: string | null
          updated_at: string | null
          wallet_address: string
        }
        ComputedFields: never
        Insert: {
          company_name?: string | null
          compensation?: string | null
          created_at?: string | null
          deadline?: string | null
          description?: string | null
          id?: string
          link?: string | null
          og_image?: string | null
          requirements?: string | null
          role_tags?: string[] | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
          wallet_address: string
        }
        Update: {
          company_name?: string | null
          compensation?: string | null
          created_at?: string | null
          deadline?: string | null
          description?: string | null
          id?: string
          link?: string | null
          og_image?: string | null
          requirements?: string | null
          role_tags?: string[] | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
          wallet_address?: string
        }
        Relationships: []
      }
      job_sources: {
        Row: {
          config: NonNullable<Json>
          created_at: string | null
          created_by: string | null
          id: string
          is_active: boolean | null
          last_synced_at: string | null
          name: string
          type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          last_synced_at?: string | null
          name: string
          type: string
          updated_at?: string | null
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          last_synced_at?: string | null
          name?: string
          type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      jobs: {
        Row: {
          apply_url: string | null
          company_name: string | null
          compensation: string | null
          created_at: string | null
          deadline: string | null
          description: string
          employer_wallet: string
          expires_at: string | null
          external_id: string | null
          id: string
          link: string | null
          og_image: string | null
          opportunity_type: string | null
          payment_tx_signature: string
          requirements: string | null
          role_tags: string[] | null
          skill_category_ids: string[] | null
          solana_pay_reference: string | null
          source: string | null
          status: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          apply_url?: string | null
          company_name?: string | null
          compensation?: string | null
          created_at?: string | null
          deadline?: string | null
          description: string
          employer_wallet: string
          expires_at?: string | null
          external_id?: string | null
          id?: string
          link?: string | null
          og_image?: string | null
          opportunity_type?: string | null
          payment_tx_signature: string
          requirements?: string | null
          role_tags?: string[] | null
          skill_category_ids?: string[] | null
          solana_pay_reference?: string | null
          source?: string | null
          status?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          apply_url?: string | null
          company_name?: string | null
          compensation?: string | null
          created_at?: string | null
          deadline?: string | null
          description?: string
          employer_wallet?: string
          expires_at?: string | null
          external_id?: string | null
          id?: string
          link?: string | null
          og_image?: string | null
          opportunity_type?: string | null
          payment_tx_signature?: string
          requirements?: string | null
          role_tags?: string[] | null
          skill_category_ids?: string[] | null
          solana_pay_reference?: string | null
          source?: string | null
          status?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      ns_quiz_attempts: {
        Row: {
          answers: NonNullable<Json>
          created_at: string
          device_fingerprint: string
          id: string
          passed: boolean
          profile_image_url: string | null
          score: number
          solana_wallet: string | null
          twitter_handle: string | null
          x_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          created_at?: string
          device_fingerprint: string
          id?: string
          passed?: boolean
          profile_image_url?: string | null
          score?: number
          solana_wallet?: string | null
          twitter_handle?: string | null
          x_user_id?: string | null
        }
        Update: {
          answers?: NonNullable<Json>
          created_at?: string
          device_fingerprint?: string
          id?: string
          passed?: boolean
          profile_image_url?: string | null
          score?: number
          solana_wallet?: string | null
          twitter_handle?: string | null
          x_user_id?: string | null
        }
        Relationships: []
      }
      oracle_processed_tweets: {
        Row: {
          author_handle: string | null
          author_id: string | null
          daily_count: number | null
          id: string
          intent: string | null
          processed_at: string
          replied_at: string | null
          reply_tweet_id: string | null
          request_date: string | null
          tweet_id: string
          tweet_text: string | null
        }
        ComputedFields: never
        Insert: {
          author_handle?: string | null
          author_id?: string | null
          daily_count?: number | null
          id?: string
          intent?: string | null
          processed_at?: string
          replied_at?: string | null
          reply_tweet_id?: string | null
          request_date?: string | null
          tweet_id: string
          tweet_text?: string | null
        }
        Update: {
          author_handle?: string | null
          author_id?: string | null
          daily_count?: number | null
          id?: string
          intent?: string | null
          processed_at?: string
          replied_at?: string | null
          reply_tweet_id?: string | null
          request_date?: string | null
          tweet_id?: string
          tweet_text?: string | null
        }
        Relationships: []
      }
      payment_references: {
        Row: {
          amount: number
          created_at: string
          id: string
          memo: string | null
          payer: string
          payment_type: string
          reference: string
          status: string
          tx_signature: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          memo?: string | null
          payer: string
          payment_type?: string
          reference: string
          status?: string
          tx_signature?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          memo?: string | null
          payer?: string
          payment_type?: string
          reference?: string
          status?: string
          tx_signature?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      points_transactions: {
        Row: {
          created_at: string | null
          id: string
          payment_token_amount: number | null
          payment_token_mint: string | null
          points: number
          sol_amount: number | null
          solana_pay_reference: string | null
          submission_id: string | null
          transaction_type: string
          tx_signature: string | null
          wallet_address: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          payment_token_amount?: number | null
          payment_token_mint?: string | null
          points: number
          sol_amount?: number | null
          solana_pay_reference?: string | null
          submission_id?: string | null
          transaction_type: string
          tx_signature?: string | null
          wallet_address: string
        }
        Update: {
          created_at?: string | null
          id?: string
          payment_token_amount?: number | null
          payment_token_mint?: string | null
          points?: number
          sol_amount?: number | null
          solana_pay_reference?: string | null
          submission_id?: string | null
          transaction_type?: string
          tx_signature?: string | null
          wallet_address?: string
        }
        Relationships: [
          {
            foreignKeyName: "points_transactions_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "community_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_clicks: {
        Row: {
          click_date: string
          clicked_at: string
          id: string
          ip_hash: string
          points_awarded: boolean
          referral_code: string
          session_id: string
          source_url: string | null
          target_path: string | null
          user_agent_hash: string | null
        }
        ComputedFields: never
        Insert: {
          click_date?: string
          clicked_at?: string
          id?: string
          ip_hash: string
          points_awarded?: boolean
          referral_code: string
          session_id: string
          source_url?: string | null
          target_path?: string | null
          user_agent_hash?: string | null
        }
        Update: {
          click_date?: string
          clicked_at?: string
          id?: string
          ip_hash?: string
          points_awarded?: boolean
          referral_code?: string
          session_id?: string
          source_url?: string | null
          target_path?: string | null
          user_agent_hash?: string | null
        }
        Relationships: []
      }
      referral_codes: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          referral_code: string
          wallet_address: string
          x_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          referral_code: string
          wallet_address: string
          x_user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          referral_code?: string
          wallet_address?: string
          x_user_id?: string | null
        }
        Relationships: []
      }
      referral_conversions: {
        Row: {
          click_id: string | null
          conversion_type: string
          converted_wallet: string
          created_at: string
          id: string
          payment_amount: number | null
          points_awarded: number
          referral_code: string
        }
        ComputedFields: never
        Insert: {
          click_id?: string | null
          conversion_type: string
          converted_wallet: string
          created_at?: string
          id?: string
          payment_amount?: number | null
          points_awarded: number
          referral_code: string
        }
        Update: {
          click_id?: string | null
          conversion_type?: string
          converted_wallet?: string
          created_at?: string
          id?: string
          payment_amount?: number | null
          points_awarded?: number
          referral_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_conversions_click_id_fkey"
            columns: ["click_id"]
            isOneToOne: false
            referencedRelation: "referral_clicks"
            referencedColumns: ["id"]
          },
        ]
      }
      rei_registry: {
        Row: {
          analysis_summary: string | null
          bio: string | null
          consent: boolean
          created_at: string
          display_name: string | null
          file_path: string
          handle: string | null
          id: string
          nft_mint_address: string | null
          nft_minted: boolean | null
          portfolio_links: string | null
          portfolio_url: string | null
          profile_analysis: Json | null
          profile_image_url: string | null
          profile_score: number | null
          role_tags: Database["public"]["Enums"]["contributor_role"][] | null
          skill_category_ids: string[] | null
          skills: Json | null
          updated_at: string
          verified: boolean | null
          wallet_address: string
          work_experience: Json | null
          x_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          analysis_summary?: string | null
          bio?: string | null
          consent?: boolean
          created_at?: string
          display_name?: string | null
          file_path: string
          handle?: string | null
          id?: string
          nft_mint_address?: string | null
          nft_minted?: boolean | null
          portfolio_links?: string | null
          portfolio_url?: string | null
          profile_analysis?: Json | null
          profile_image_url?: string | null
          profile_score?: number | null
          role_tags?: Database["public"]["Enums"]["contributor_role"][] | null
          skill_category_ids?: string[] | null
          skills?: Json | null
          updated_at?: string
          verified?: boolean | null
          wallet_address: string
          work_experience?: Json | null
          x_user_id?: string | null
        }
        Update: {
          analysis_summary?: string | null
          bio?: string | null
          consent?: boolean
          created_at?: string
          display_name?: string | null
          file_path?: string
          handle?: string | null
          id?: string
          nft_mint_address?: string | null
          nft_minted?: boolean | null
          portfolio_links?: string | null
          portfolio_url?: string | null
          profile_analysis?: Json | null
          profile_image_url?: string | null
          profile_score?: number | null
          role_tags?: Database["public"]["Enums"]["contributor_role"][] | null
          skill_category_ids?: string[] | null
          skills?: Json | null
          updated_at?: string
          verified?: boolean | null
          wallet_address?: string
          work_experience?: Json | null
          x_user_id?: string | null
        }
        Relationships: []
      }
      rei_treasury_wallet: {
        Row: {
          balance_sol: number | null
          id: string
          last_updated_at: string | null
          total_distributed: number | null
          wallet_address: string
        }
        ComputedFields: never
        Insert: {
          balance_sol?: number | null
          id?: string
          last_updated_at?: string | null
          total_distributed?: number | null
          wallet_address: string
        }
        Update: {
          balance_sol?: number | null
          id?: string
          last_updated_at?: string | null
          total_distributed?: number | null
          wallet_address?: string
        }
        Relationships: []
      }
      skill_categories: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          job_count: number | null
          keywords: string[] | null
          name: string
          parent_category_id: string | null
          talent_count: number | null
          task_count: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          job_count?: number | null
          keywords?: string[] | null
          name: string
          parent_category_id?: string | null
          talent_count?: number | null
          task_count?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          job_count?: number | null
          keywords?: string[] | null
          name?: string
          parent_category_id?: string | null
          talent_count?: number | null
          task_count?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "skill_categories_parent_category_id_fkey"
            columns: ["parent_category_id"]
            isOneToOne: false
            referencedRelation: "skill_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      supperclub_interests: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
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
      talent_views: {
        Row: {
          employer_wallet: string
          id: string
          payment_tx_signature: string
          talent_x_user_id: string
          viewed_at: string | null
        }
        ComputedFields: never
        Insert: {
          employer_wallet: string
          id?: string
          payment_tx_signature: string
          talent_x_user_id: string
          viewed_at?: string | null
        }
        Update: {
          employer_wallet?: string
          id?: string
          payment_tx_signature?: string
          talent_x_user_id?: string
          viewed_at?: string | null
        }
        Relationships: []
      }
      task_drafts: {
        Row: {
          company_name: string | null
          compensation: string | null
          created_at: string | null
          description: string | null
          end_date: string | null
          id: string
          link: string | null
          og_image: string | null
          role_tags: string[] | null
          status: string | null
          title: string | null
          updated_at: string | null
          wallet_address: string
        }
        ComputedFields: never
        Insert: {
          company_name?: string | null
          compensation?: string | null
          created_at?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          link?: string | null
          og_image?: string | null
          role_tags?: string[] | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
          wallet_address: string
        }
        Update: {
          company_name?: string | null
          compensation?: string | null
          created_at?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          link?: string | null
          og_image?: string | null
          role_tags?: string[] | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
          wallet_address?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          company_name: string | null
          compensation: string | null
          created_at: string | null
          description: string
          employer_wallet: string
          end_date: string | null
          external_id: string | null
          id: string
          link: string
          og_image: string | null
          opportunity_type: string | null
          payment_tx_signature: string
          role_tags: string[] | null
          skill_category_ids: string[] | null
          solana_pay_reference: string | null
          source: string | null
          status: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          company_name?: string | null
          compensation?: string | null
          created_at?: string | null
          description: string
          employer_wallet: string
          end_date?: string | null
          external_id?: string | null
          id?: string
          link: string
          og_image?: string | null
          opportunity_type?: string | null
          payment_tx_signature: string
          role_tags?: string[] | null
          skill_category_ids?: string[] | null
          solana_pay_reference?: string | null
          source?: string | null
          status?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          company_name?: string | null
          compensation?: string | null
          created_at?: string | null
          description?: string
          employer_wallet?: string
          end_date?: string | null
          external_id?: string | null
          id?: string
          link?: string
          og_image?: string | null
          opportunity_type?: string | null
          payment_tx_signature?: string
          role_tags?: string[] | null
          skill_category_ids?: string[] | null
          solana_pay_reference?: string | null
          source?: string | null
          status?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      twitter_cache: {
        Row: {
          cache_key: string
          created_at: string
          expires_at: string
          fetched_at: string
          followers: number
          handle: string
          latest_tweet: Json | null
          source: string | null
          tweet_count: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          created_at?: string
          expires_at: string
          fetched_at?: string
          followers?: number
          handle: string
          latest_tweet?: Json | null
          source?: string | null
          tweet_count?: number
          updated_at?: string
        }
        Update: {
          cache_key?: string
          created_at?: string
          expires_at?: string
          fetched_at?: string
          followers?: number
          handle?: string
          latest_tweet?: Json | null
          source?: string | null
          tweet_count?: number
          updated_at?: string
        }
        Relationships: []
      }
      twitter_whitelist: {
        Row: {
          created_at: string | null
          id: string
          notes: string | null
          twitter_handle: string
          twitter_user_id: string | null
          updated_at: string | null
          verification_type: Database["public"]["Enums"]["verification_type"]
          verified_by: string | null
          welcome_dm_sent: boolean | null
          welcome_dm_sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          notes?: string | null
          twitter_handle: string
          twitter_user_id?: string | null
          updated_at?: string | null
          verification_type: Database["public"]["Enums"]["verification_type"]
          verified_by?: string | null
          welcome_dm_sent?: boolean | null
          welcome_dm_sent_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          notes?: string | null
          twitter_handle?: string
          twitter_user_id?: string | null
          updated_at?: string | null
          verification_type?: Database["public"]["Enums"]["verification_type"]
          verified_by?: string | null
          welcome_dm_sent?: boolean | null
          welcome_dm_sent_at?: string | null
        }
        Relationships: []
      }
      twitter_whitelist_submissions: {
        Row: {
          contact_email: string | null
          display_name: string | null
          dm_sent: boolean | null
          dm_sent_at: string | null
          id: string
          notes: string | null
          profile_image_url: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          submitted_at: string
          twitter_handle: string
          x_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          contact_email?: string | null
          display_name?: string | null
          dm_sent?: boolean | null
          dm_sent_at?: string | null
          id?: string
          notes?: string | null
          profile_image_url?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
          twitter_handle: string
          x_user_id?: string | null
        }
        Update: {
          contact_email?: string | null
          display_name?: string | null
          dm_sent?: boolean | null
          dm_sent_at?: string | null
          id?: string
          notes?: string | null
          profile_image_url?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
          twitter_handle?: string
          x_user_id?: string | null
        }
        Relationships: []
      }
      user_points: {
        Row: {
          created_at: string | null
          id: string
          lifetime_earnings_sol: number | null
          points_pending: number | null
          total_points: number | null
          updated_at: string | null
          wallet_address: string
          x_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          lifetime_earnings_sol?: number | null
          points_pending?: number | null
          total_points?: number | null
          updated_at?: string | null
          wallet_address: string
          x_user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          lifetime_earnings_sol?: number | null
          points_pending?: number | null
          total_points?: number | null
          updated_at?: string | null
          wallet_address?: string
          x_user_id?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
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
      careers_application_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          application_count: number
          job_id: string
        }[]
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
      guest_list_lookup: {
        Args: { p_handle: string }
        Returns: {
          twitter_handle: string
          verification_type: Database["public"]["Enums"]["verification_type"]
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_user_points:
        | {
            Args: { p_points: number; p_wallet_address: string }
            Returns: undefined
          }
        | {
            Args: {
              p_points: number
              p_wallet_address: string
              p_x_user_id?: string
            }
            Returns: undefined
          }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      ns_quiz_has_attempt: { Args: { p_fingerprint: string }; Returns: boolean }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      contributor_role:
        | "dev"
        | "product"
        | "research"
        | "community"
        | "design"
        | "ops"
      verification_type:
        | "followed_by_web3_project"
        | "kol"
        | "thought_leader"
        | "web3_founder"
        | "manual"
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
      app_role: ["admin", "moderator", "user"],
      contributor_role: [
        "dev",
        "product",
        "research",
        "community",
        "design",
        "ops",
      ],
      verification_type: [
        "followed_by_web3_project",
        "kol",
        "thought_leader",
        "web3_founder",
        "manual",
      ],
    },
  },
} as const
