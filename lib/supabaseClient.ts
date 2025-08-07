
import { createClient } from '@supabase/supabase-js';

export interface Database {
  public: {
    Tables: {
      products: {
        Row: {
          id: number
          created_at: string
          name: string
          price: number
          stock: number
          description: string | null
          image_url: string | null
          store_id: string
        }
        Insert: {
          id?: number
          created_at?: string
          name: string
          price: number
          stock: number
          description?: string | null
          image_url?: string | null
          store_id: string
        }
        Update: {
          id?: number
          created_at?: string
          name?: string
          price?: number
          stock?: number
          description?: string | null
          image_url?: string | null
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_store_id_fkey"
            columns: ["store_id"]
            referencedRelation: "stores"
            referencedColumns: ["id"]
          }
        ]
      }
      stores: {
        Row: {
          id: string
          created_at: string
          user_id: string
          store_name: string
          owner_name: string
          whatsapp: string
          city: string
          description: string | null
          category: string | null
          logo_image_url: string | null
          banner_image_url: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          user_id: string
          store_name: string
          owner_name: string
          whatsapp: string
          city: string
          description?: string | null
          category?: string | null
          logo_image_url?: string | null
          banner_image_url?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          user_id?: string
          store_name?: string
          owner_name?: string
          whatsapp?: string
          city?: string
          description?: string | null
          category?: string | null
          logo_image_url?: string | null
          banner_image_url?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delete_product: {
        Args: {
          product_id_to_delete: number
        }
        Returns: undefined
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


const supabaseUrl = 'https://yeryiafnwbogcjstklkz.supabase.co';
// This is an anonymous key and is safe to be exposed in the browser
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InllcnlpYWZud2JvZ2Nqc3RrbGt6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzNzE4MDcsImV4cCI6MjA2OTk0NzgwN30.cVL3EbW-2dviY-JdFtnP7jzsHrHPjGG6-rMDPZ5Tyyg';

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);